const $ = id => document.getElementById(id);
let zoom = 1, url;

function size() {
  $('img').style.width = 300 * zoom + 'px';
  $('pct').textContent = Math.round(zoom * 100) + '%';
}

function render() {
  const doc = new DOMParser().parseFromString($('code').value, 'image/svg+xml');
  const root = doc.documentElement;
  if (doc.querySelector('parsererror') || root.localName !== 'svg') {
    $('msg').textContent = 'Kode SVG tidak valid.';
    $('img').hidden = true;
    return;
  }
  $('msg').textContent = '';
  $('img').hidden = false;
  if (!root.getAttribute('xmlns')) root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  URL.revokeObjectURL(url);
  // Ditampilkan lewat <img> agar script di dalam SVG tidak dijalankan
  url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(root)], { type: 'image/svg+xml' }));
  $('img').src = url;
}

$('code').oninput = render;
$('file').onchange = async e => {
  const f = e.target.files[0];
  if (!f) return;
  $('code').value = await f.text();
  render();
  e.target.value = '';
};
$('in').onclick = () => { zoom = Math.min(zoom * 1.25, 8); size(); };
$('out').onclick = () => { zoom = Math.max(zoom / 1.25, 0.1); size(); };
$('bg').onclick = () => {
  const list = ['grid', '', 'dark'];
  $('view').className = list[(list.indexOf($('view').className) + 1) % list.length];
};
$('save').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([$('code').value], { type: 'image/svg+xml' }));
  a.download = 'gambar.svg';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
size();
render();
