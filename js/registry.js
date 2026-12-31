export const VERSION='1.0';
export const applications=[
{id:'svg-viewer',name:'SVG Viewer',description:'Buka, lihat, dan periksa berkas SVG.',category:'Alat SVG',icon:'eye',route:'/apps/svg-viewer/'},
{id:'base64-converter',name:'Konverter Base64',description:'Konversi file ke Base64 dan Base64 kembali menjadi gambar.',category:'Konverter',icon:'file-code',route:'/apps/base64-converter/'},
{id:'xml-to-svg',name:'XML to SVG',description:'Ubah file XML dari Alight Motion menjadi SVG berbasis vektor.',category:'Konverter',icon:'refresh-cw',route:'/apps/xml-to-svg/'},
{id:'tiktok-downloader',name:'TikTok Downloader',description:'Ambil pratinjau dan unduh video atau audio dari tautan TikTok yang diizinkan.',category:'Media',icon:'video',route:'/apps/tiktok-downloader/'}
];
export const getApplication=id=>applications.find(app=>app.id===id);
export function searchApplications(query='',category='Semua Alat'){
 const q=query.trim().toLocaleLowerCase('id');
 return applications.filter(a=>(!q||`${a.name} ${a.description}`.toLocaleLowerCase('id').includes(q))&&(category==='Semua Alat'||a.category===category));
}
