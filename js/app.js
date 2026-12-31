import {VERSION,applications,getApplication,searchApplications} from './registry.js';
import {getRoute} from './router.js';
import {storage} from './services/storage.js';
const $=(s,el=document)=>el.querySelector(s), icon=n=>`<i data-lucide="${n}"></i>`, icons=()=>window.lucide?.createIcons();
function recentRows(items){return `<div class="list">${items.map(h=>{const a=getApplication(h.id);return a?`<a class="card row" href="#/app/${a.id}"><span class="ico">${icon(a.icon)}</span><span><b>${a.name}</b><small>${new Date(h.time).toLocaleString('id-ID')}</small></span></a>`:''}).join('')}</div>`}
    function homeCards(list) {
      return list.length
        ? `<div class="home-grid">${list.map((a) => `
            <a class="home-tile" href="#/app/${a.id}">
              <span class="home-tile-ico" data-cat="${a.category}">${icon(a.icon)}</span>
              <span class="home-tile-title">${a.name}</span>
              <span class="home-tile-desc">${a.description}</span>
            </a>`).join('')}</div>`
        : '<div class="empty"><h3>Belum ada hasil</h3><p>Tidak ada alat yang cocok.</p></div>';
    }

    function home(v) {
      v.innerHTML = `
        <div class="home-dash">
          <div class="chips home-cats" role="group" aria-label="Filter kategori aplikasi">
            <button class="chip" type="button" data-cat="Semua Alat" aria-pressed="true">Semua Menu</button>
            <button class="chip" type="button" data-cat="Alat SVG" aria-pressed="false">SVG Tools</button>
            <button class="chip" type="button" data-cat="Konverter" aria-pressed="false">Converter</button>
          </div>
          <div id="results">${homeCards(applications)}</div>
        </div>
      `;

      let cat = 'Semua Alat';
      const update = () => {
        $('#results').innerHTML = homeCards(searchApplications('', cat));
        icons();
      };

      v.querySelectorAll('.home-cats [data-cat]').forEach((b) => {
        b.onclick = () => {
          cat = b.dataset.cat;
          v.querySelectorAll('.home-cats [data-cat]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
          update();
        };
      });
    }
function applyTheme(){let t=storage.get('theme')||'dark';if(t==='system')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t;$('#themeBtn').innerHTML=icon(t==='dark'?'sun':'moon');icons()}
function render(){const v=$('#view');let r=getRoute();if(r==='/applications'){history.replaceState(null,'','#/home');r='/home'}document.documentElement.dataset.home=String(r==='/home');if(r==='/home'){home(v)}else if(r==='/recent'){const h=storage.history();v.innerHTML=`<div class="narrow"><h1>Terbaru</h1>${h.length?recentRows(h):'<div class="empty"><p>Belum ada aktivitas terbaru.</p></div>'}<button class="btn" id="clear">Hapus Riwayat</button></div>`;$('#clear')?.addEventListener('click',()=>{storage.remove('recent');render()})}else if(r==='/about'){v.innerHTML=`<div class="narrow"><h1>Tentang VecLab</h1><p class="lead">Ruang kerja untuk melihat dan mengolah berkas vektor serta melakukan konversi.</p><div class="card"><h3>Buat. Konversi. Jelajahi.</h3><p>Versi ${VERSION}</p></div><section><h2>Media Sosial</h2><div class="grid"><a class="card" href="https://www.tiktok.com/@wtxx06" target="_blank" rel="noopener noreferrer"><span class="ico">${icon('music-2')}</span><h3>TikTok</h3><p>@wtxx06</p><span class="open">Kunjungi TikTok ↗</span></a><a class="card" href="https://t.me/Hfydd08" target="_blank" rel="noopener noreferrer"><span class="ico">${icon('send')}</span><h3>Telegram</h3><p>@Hfydd08</p><span class="open">Kunjungi Telegram ↗</span></a></div></section></div>`}else if(r.startsWith('/app/')){const id=r.split('/')[2],a=getApplication(id);if(a){storage.visit(id);v.innerHTML=`<p><a class="open" href="#/home">← Kembali ke Beranda</a></p><section class="app-page"><h1 class="tool-title">${a.name}</h1><p class="lead tool-description">${a.description}</p><div class="tool-frame-wrap"><iframe class="tool-frame" src="${a.route}index.html" title="${a.name}" allow="clipboard-read; clipboard-write"></iframe></div></section>`}else notFound(v)}else notFound(v);document.title='VecLab';const active=r.startsWith('/app/')?'#/home':'#'+r;document.querySelectorAll('#nav a').forEach(a=>a.getAttribute('href')===active?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));icons()}
function notFound(v){v.innerHTML='<div class="empty"><h3>Halaman tidak ditemukan</h3><p>Alamat ini tidak tersedia di VecLab.</p><a class="btn primary" href="#/home">Kembali ke Beranda</a></div>'}
function closeMenu(){$('#nav').classList.remove('open-menu');$('#menu').setAttribute('aria-expanded','false')}
$('#menu').onclick=()=>{$('#menu').setAttribute('aria-expanded',$('#nav').classList.toggle('open-menu'))};$('#nav').onclick=closeMenu;
$('#themeBtn').onclick=()=>{storage.set('theme',document.documentElement.dataset.theme==='dark'?'light':'dark');applyTheme()};
    // Ketuk kartu di Beranda: tampilkan detail dulu
    const detail = $('#detail');
    $('#view').addEventListener('click', (e) => {
      const tile = e.target.closest('.home-tile');
      if (!tile) return;
      e.preventDefault();
      const a = getApplication(tile.getAttribute('href').split('/').pop());
      $('#detailIco').dataset.cat = a.category;
      $('#detailIco').innerHTML = icon(a.icon);
      $('#detailName').textContent = a.name;
      $('#detailDesc').textContent = a.description;
      $('#detailCat').textContent = a.category;
      $('#detailOpen').href = '#/app/' + a.id;
      icons();
      detail.showModal();
    });
    $('#detailClose').onclick = () => detail.close();
    $('#detailOpen').onclick = () => detail.close();
    detail.onclick = (e) => {
      // klik di area gelap (di luar kotak) menutup pop-up
      const r = detail.getBoundingClientRect();
      if (e.target === detail && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) detail.close();
    };

matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(storage.get('theme')==='system')applyTheme()});
addEventListener('hashchange',()=>{$('#detail').close();render();scrollTo(0,0);$('#view').focus({preventScroll:true});if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('#view').animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'})});
$('#year').textContent=new Date().getFullYear();applyTheme();render();
