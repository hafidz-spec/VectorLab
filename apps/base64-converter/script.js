/* ========= Utils ========= */
const toast = document.getElementById('toast');
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2200);
}
function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}
function sanitize(name) {
  return name.replace(/[\\/:*?"<>|]/g, '_');
}

/* ========= Tab switching ========= */
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(tab.dataset.tab).classList.add('active');
  });
});

/* =====================================================
   TAB 1 : File → Base64
   ===================================================== */
const dropZone      = document.getElementById('dropZone');
const fileInput     = document.getElementById('fileInput');
const cameraInput   = document.getElementById('cameraInput');
const pickFileBtn   = document.getElementById('pickFileBtn');
const pickCameraBtn = document.getElementById('pickCameraBtn');
const info          = document.getElementById('info');
const fileInfo      = document.getElementById('fileInfo');
const output        = document.getElementById('output');
const copyBtn       = document.getElementById('copyBtn');
const downloadBtn   = document.getElementById('downloadBtn');
const resetBtn      = document.getElementById('resetBtn');
const filenameInput = document.getElementById('filenameInput');
const extLabel      = document.getElementById('extLabel');

function handleFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const fullBase64 = e.target.result;
    const pureBase64 = fullBase64.split(',')[1];

    fileInfo.innerHTML = `
      <strong>Nama asli:</strong> ${file.name}<br>
      <strong>Ukuran:</strong> ${formatBytes(file.size)}<br>
      <strong>Tipe:</strong> ${file.type || 'unknown'}<br>
      <strong>Panjang Base64:</strong> ${pureBase64.length.toLocaleString()} karakter
    `;
    output.value = fullBase64;

    // Nama default: dari nama file asli (untuk kamera biasanya jadi "image.jpg" → "image")
    const baseName = file.name.replace(/\.[^/.]+$/, '');
    filenameInput.value = baseName || 'foto_' + Date.now();

    info.classList.add('show');
    showToast('✅ File berhasil dikonversi!');
  };
  reader.onerror = () => showToast('❌ Gagal membaca file');
  reader.readAsDataURL(file);
}

/* Tombol Pilih File (galeri/file manager) */
pickFileBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  fileInput.click();
});

/* Tombol Ambil Foto (kamera) */
pickCameraBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  cameraInput.click();
});

/* Klik area drop zone (desktop/tablet) → buka file picker */
dropZone.addEventListener('click', (e) => {
  if (e.target.closest('.pick-btn')) return; // jangan bentrok dengan tombol
  fileInput.click();
});

/* Input file biasa */
fileInput.addEventListener('change', (e) => {
  if (e.target.files[0]) handleFile(e.target.files[0]);
});

/* Input kamera */
cameraInput.addEventListener('change', (e) => {
  if (e.target.files[0]) handleFile(e.target.files[0]);
});

/* Drag & drop (desktop) */
['dragenter','dragover'].forEach(ev =>
  dropZone.addEventListener(ev, e => { e.preventDefault(); dropZone.classList.add('dragover'); })
);
['dragleave','drop'].forEach(ev =>
  dropZone.addEventListener(ev, e => { e.preventDefault(); dropZone.classList.remove('dragover'); })
);
dropZone.addEventListener('drop', (e) => {
  const file = e.dataTransfer.files[0];
  if (file) handleFile(file);
});

/* Copy */
copyBtn.addEventListener('click', async () => {
  if (!output.value) return;
  try {
    await navigator.clipboard.writeText(output.value);
    showToast('📋 Berhasil di-copy!');
  } catch {
    output.select();
    document.execCommand('copy');
    showToast('📋 Berhasil di-copy!');
  }
});

/* Download */
downloadBtn.addEventListener('click', () => {
  if (!output.value) return;
  let name = filenameInput.value.trim();
  if (!name) name = 'base64_' + Date.now();
  name = sanitize(name);
  const finalName = name + extLabel.textContent.trim();

  const blob = new Blob([output.value], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = finalName;
  a.click();
  URL.revokeObjectURL(url);
  showToast('💾 Di-download sebagai ' + finalName);
});

/* Reset */
resetBtn.addEventListener('click', () => {
  output.value = '';
  fileInput.value = '';
  cameraInput.value = '';
  filenameInput.value = '';
  info.classList.remove('show');
  showToast('🔄 Direset');
});

/* =====================================================
   TAB 2 : Base64 → Gambar
   ===================================================== */
const b64Input         = document.getElementById('b64Input');
const convertImgBtn    = document.getElementById('convertImgBtn');
const clearImgBtn      = document.getElementById('clearImgBtn');
const imgError         = document.getElementById('imgError');
const previewBox       = document.getElementById('previewBox');
const previewImg       = document.getElementById('previewImg');
const previewInfo      = document.getElementById('previewInfo');
const imgFilenameInput = document.getElementById('imgFilenameInput');
const imgExtLabel      = document.getElementById('imgExtLabel');
const downloadImgBtn   = document.getElementById('downloadImgBtn');
const loadImgBtn       = document.getElementById('loadImgBtn');
const imgFileInput     = document.getElementById('imgFileInput');

let currentImageDataURL = '';
let currentImageMime    = 'image/png';

function showImgError(msg) {
  imgError.textContent = msg;
  imgError.classList.add('show');
  previewBox.classList.remove('show');
}
function clearImgError() {
  imgError.classList.remove('show');
  imgError.textContent = '';
}

function detectMimeFromBase64(b64) {
  try {
    const head = atob(b64.substring(0, 32));
    const bytes = Array.from(head).map(c => c.charCodeAt(0));
    if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) return 'image/png';
    if (bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF) return 'image/jpeg';
    if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) return 'image/gif';
    if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
        bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return 'image/webp';
    if (bytes[0] === 0x42 && bytes[1] === 0x4D) return 'image/bmp';
    const asText = head.toLowerCase();
    if (asText.includes('<svg') || asText.includes('<?xml')) return 'image/svg+xml';
  } catch { /* not valid base64 */ }
  return 'image/png';
}

function extFromMime(mime) {
  const map = {
    'image/png':  '.png',
    'image/jpeg': '.jpg',
    'image/gif':  '.gif',
    'image/webp': '.webp',
    'image/bmp':  '.bmp',
    'image/svg+xml': '.svg'
  };
  return map[mime] || '.png';
}

function processBase64(rawInput) {
  clearImgError();

  let raw = (rawInput || '').trim();
  if (!raw) {
    showImgError('⚠️ Kolom Base64 masih kosong. Tempel string Base64 dulu, atau muat gambar dari HP.');
    return;
  }

  raw = raw.replace(/\s+/g, '');

  let dataURL = '';
  let mime = 'image/png';

  if (raw.startsWith('data:')) {
    dataURL = raw;
    const match = raw.match(/^data:([^;]+);base64,/);
    if (match) mime = match[1];
  } else {
    mime = detectMimeFromBase64(raw);
    dataURL = `data:${mime};base64,${raw}`;
  }

  const testImg = new Image();
  testImg.onload = () => {
    currentImageDataURL = dataURL;
    currentImageMime = mime;

    previewImg.src = dataURL;
    previewBox.classList.add('show');

    const base64Len = dataURL.split(',')[1]?.length || 0;
    const byteSize = Math.floor(base64Len * 3 / 4);
    previewInfo.innerHTML = `
      <strong>✓ Gambar valid</strong><br>
      <strong>Tipe:</strong> ${mime}<br>
      <strong>Dimensi:</strong> ${testImg.naturalWidth} × ${testImg.naturalHeight} px<br>
      <strong>Ukuran (perkiraan):</strong> ${formatBytes(byteSize)}
    `;

    if (!imgFilenameInput.value.trim()) {
      imgFilenameInput.value = 'gambar_' + Date.now();
    }
    imgExtLabel.textContent = extFromMime(mime);

    showToast('🖼️ Gambar berhasil dimuat!');
  };
  testImg.onerror = () => {
    showImgError('❌ Base64 tidak valid atau bukan gambar. Pastikan string benar.');
  };
  testImg.src = dataURL;
}

/* Tombol Konversi */
convertImgBtn.addEventListener('click', () => {
  processBase64(b64Input.value);
});

/* BONUS: Muat gambar dari HP → auto-fill Base64 + preview */
loadImgBtn.addEventListener('click', () => imgFileInput.click());
imgFileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const fullBase64 = ev.target.result;
    b64Input.value = fullBase64;
    // Isi nama default dari nama file
    const baseName = file.name.replace(/\.[^/.]+$/, '');
    imgFilenameInput.value = baseName || 'gambar_' + Date.now();
    // Langsung proses
    processBase64(fullBase64);
  };
  reader.onerror = () => showImgError('❌ Gagal membaca gambar');
  reader.readAsDataURL(file);
});

/* Clear */
clearImgBtn.addEventListener('click', () => {
  b64Input.value = '';
  imgFilenameInput.value = '';
  imgFileInput.value = '';
  previewImg.src = '';
  previewBox.classList.remove('show');
  clearImgError();
  currentImageDataURL = '';
  showToast('🧹 Direset');
});

/* Download gambar */
downloadImgBtn.addEventListener('click', () => {
  if (!currentImageDataURL) {
    showToast('⚠️ Belum ada gambar');
    return;
  }

  let name = imgFilenameInput.value.trim();
  if (!name) name = 'gambar_' + Date.now();
  name = sanitize(name);
  const finalName = name + imgExtLabel.textContent.trim();

  try {
    const [meta, b64] = currentImageDataURL.split(',');
    const mimeMatch = meta.match(/data:([^;]+);base64/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/png';
    const byteChars = atob(b64);
    const byteNums = new Array(byteChars.length);
    for (let i = 0; i < byteChars.length; i++) byteNums[i] = byteChars.charCodeAt(i);
    const blob = new Blob([new Uint8Array(byteNums)], { type: mime });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = finalName;
    a.click();
    URL.revokeObjectURL(url);
    showToast('💾 Di-download sebagai ' + finalName);
  } catch {
    showToast('❌ Gagal download — Base64 tidak valid');
  }
});
