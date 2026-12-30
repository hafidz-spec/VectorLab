function extra(t,p,a){
 const xy=k=>p[k].split(',').map(Number),R=+p.radius,PI=Math.PI;
 const at=(r,g)=>[r*Math.cos(g),r*Math.sin(g)],f=q=>q.map(n=>+n.toFixed(2)).join(',');
 const poly=q=>`<polygon points="${q.map(f).join(' ')}" ${a}/>`,path=d=>`<path d="${d}" ${a}/>`;
 if(t==='.triangle')return poly([xy('p1'),xy('p2'),xy('p3')]);
 if(t==='.quad')return poly(['p1','p2','p3','p4'].map(xy));
 if(t==='.penta')return poly(['p1','p2','p3','p4','p5'].map((k,i)=>p[k]?xy(k):[[-100,-100],[0,-100],[100,0],[100,100],[-100,100]][i]));
 if(t==='.line')return path(`M${f(xy('p1'))}L${f(xy('p2'))}`);
 if(t==='.poly')return poly(Array.from({length:+p.sideCount},(_,i)=>at(R,-PI/2+2*PI*i/+p.sideCount+ +p.offsetAngle)));
 if(t==='.plus'){const [w,h]=xy('size'),s=+p.stemSize;return poly([[-s,-h],[s,-h],[s,-s],[w,-s],[w,s],[s,s],[s,h],[-s,h],[-s,s],[-w,s],[-w,-s],[-s,-s]])}
 if(t==='.arc'||t==='.pie'){const g=+p.startAngle*PI/180,h=+p.endAngle*PI/180,big=Math.abs(h-g)>PI?1:0,arc=`${f(at(R,g))}A${R} ${R} 0 ${big} 1 ${f(at(R,h))}`;
  return path(t==='.pie'?`M0,0L${arc}Z`:`M${arc}${p.closed==='true'?'Z':''}`)}
 if(t==='.wideline'||t==='.arrow'){const [x,y]=xy('end'),L=Math.hypot(x,y),w=+p.lineWidth/2,hl=+(p.headLength||0),hw=+(p.headWidth||0)/2,u=x/L,v=y/L,q=(d,n)=>[u*d-v*n,v*d+u*n];
  return poly(t==='.wideline'?[q(0,w),q(L,w),q(L,-w),q(0,-w)]:[q(0,w),q(L-hl,w),q(L-hl,hw),q(L,0),q(L-hl,-hw),q(L-hl,-w),q(0,-w)])}
 if(t==='.multifoil'){const n=+p.pointCount,ro=+p.outerRadius,ri=+p.innerRadius,g=i=>-PI/2+ +p.offsetAngle+i*PI/n;let d='M'+f(at(ri,g(-1)));
  for(let i=0;i<n;i++)d+=`Q${f(at((2*ro-ri*Math.cos(PI/n))/1,g(2*i)))} ${f(at(ri,g(2*i+1)))}`;return path(d+'Z')}
 if(t==='.callout.roundrect'){const [w,h]=xy('size'),[tx,ty]=xy('tail'),t2=+p.tailWidth/2;
  return `<rect x="${-w}" y="${-h}" width="${2*w}" height="${2*h}" rx="${p.cornerRadius}" ${a}/>`+poly([[-t2,0],[tx,ty],[t2,0]])}
 if(t==='.moon'){const c=+p.offset*0.4,x=c/2,y=Math.sqrt(Math.max(R*R-x*x,0));return path(`M${x},${-y}A${R} ${R} 0 1 0 ${x},${y}A${R} ${R} 0 0 1 ${x},${-y}Z`)}
 if(t==='.teardrop'){const T=+p.tail,g=Math.acos(Math.min(R/T,1)),x=R*Math.sin(g),y=R*Math.cos(g);return path(`M0,${-T}L${x},${-y}A${R} ${R} 0 1 1 ${-x},${-y}Z`)}
 if(t==='.stamp'){const [w,h]=xy('size'),r=+p.perforationSize/2,step=2*r+ +p.perforationSpacing;let holes='';
  const line=(len,put)=>{const n=Math.floor(2*len/step);for(let i=0;i<=n;i++){const [x,y]=put(-n*step/2+i*step);holes+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#000"/>`}};
  line(w,x=>[x,-h]);line(w,x=>[x,h]);line(h,y=>[-w,y]);line(h,y=>[w,y]);
  const id='perangko'+w+'x'+h+'r'+r;return `<mask id="${id}" maskUnits="userSpaceOnUse" x="${-w}" y="${-h}" width="${2*w}" height="${2*h}"><rect x="${-w}" y="${-h}" width="${2*w}" height="${2*h}" fill="#fff"/>${holes}</mask><rect x="${-w}" y="${-h}" width="${2*w}" height="${2*h}" rx="${p.cornerRadius}" mask="url(#${id})" ${a}/>`}
 return null}
function am2svg(src, Parser){
 const doc=new Parser().parseFromString(src,'text/xml'), root=doc.documentElement;
 if(!root||root.nodeName!=='scene') throw new Error('Ini bukan file XML Alight Motion.');
 const skip=new Set();let uid=0;const defs=(id,c)=>`<mask id="${id}" maskUnits="userSpaceOnUse" x="-9999" y="-9999" width="19999" height="19999">${c}</mask>\n`;
 const kids=e=>Array.from(e.childNodes).filter(c=>c.nodeType===1);
 const kid=(e,n)=>e&&kids(e).find(c=>c.nodeName===n);
 const val=(e,n,d)=>{const c=kid(e,n);if(c&&!c.getAttribute('value'))skip.add('keyframe '+n+' (dilewati)');return c&&c.getAttribute('value')||d};
 const nums=s=>s.split(',').map(Number);
 const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const paint=(a,c)=>{const h=c.slice(1),o=h.length===8?parseInt(h.slice(0,2),16)/255:1;return `${a}="#${h.slice(-6)}"`+(o<1?` ${a}-opacity="${+o.toFixed(3)}"`:'')};
 function scl(e){const [a,b]=nums(val(kid(e,'transform'),'scale','1,1'));return Math.sqrt(Math.abs(a*b))||1}
 function tf(e){const t=kid(e,'transform');const [x,y]=nums(val(t,'location','0,0')),[px,py]=nums(val(t,'pivot','0,0')),[sx,sy]=nums(val(t,'scale','1,1')),r=+val(t,'rotation','0');
  return `translate(${x+px} ${y+py}) rotate(${r}) scale(${sx} ${sy}) translate(${-px} ${-py})`}
 function walk(scene,k=1){let out='';for(const e of kids(scene)){
  const n=e.nodeName;if(!['shape','text','embedScene'].includes(n)){if(n!=='bookmark')skip.add('elemen '+n);continue}
  if(e.getAttribute('hidden')==='true')continue;
  const bl=e.getAttribute('blending');if(bl&&bl!=='exclude'&&bl!=='mask')skip.add('mode blending '+bl);
  kids(e).filter(c=>c.nodeName==='effect').forEach(c=>skip.add('efek '+c.getAttribute('id').split('.').pop()));
  const sh=kid(e,'shadow');if(sh&&sh.getAttribute('enabled')!=='false')skip.add('bayangan');
  if(n==='embedScene'){const s=kid(e,'scene'),t=`${tf(e)} translate(${-s.getAttribute('width')/2} ${-s.getAttribute('height')/2})`,op=+val(kid(e,'transform'),'opacity','1');
   let inner=walk(s,k*scl(e));
   const ck=kids(e).find(c=>c.nodeName==='effect'&&/chromakey/.test(c.getAttribute('id')));
   if(ck){const key=(kids(ck).find(c=>c.getAttribute('name')==='keyColor')||ck).getAttribute('value')||'';
    if(/ffffff$/i.test(key)){const id='kunci'+(++uid);const m=inner.replace(/<mask[\s\S]*?<\/mask>/g,'').replace(/ (fill|stroke)-opacity="[^"]*"/g,'').replace(/(fill|stroke)="(#\w+)"/g,(x,k,c)=>`${k}="${c.toLowerCase()==='#ffffff'?'#000':'#fff'}"`).replace(/ opacity="[^"]*"| mask="[^"]*"/g,'');
     inner=`${defs(id,m)}<g mask="url(#${id})">${inner}</g>`;skip.delete('efek chromakey')}}
   out+=`<g transform="${t}"${op<1?` opacity="${+op.toFixed(3)}"`:''}>${inner}</g>\n`;continue}
  if(!['color','none'].includes(e.getAttribute('fillType')))skip.add('isian '+e.getAttribute('fillType'));
  let a=e.getAttribute('fillType')==='none'?'fill="none"':paint('fill',val(e,'fillColor','#ffffffff'));
  const st=kid(e,'path-stroke');
  if(st&&st.getAttribute('enabled')!=='false')a+=` ${paint('stroke',val(st,'color','#ff000000'))} stroke-width="${+(val(st,'size','1')/(k*scl(e))).toFixed(3)}" stroke-linejoin="${st.getAttribute('join')||'round'}"`;
  const p={};kids(e).filter(c=>c.nodeName==='property').forEach(c=>p[c.getAttribute('name')]=c.getAttribute('value'));
  let body='';
  if(n==='text'){const al=e.getAttribute('align'),f=e.getAttribute('font')||'';
   const fam=(f.match(/name=([^&]+)/)||[])[1]||'Roboto',w=(f.match(/weight=(\d+)/)||[])[1]||400;
   const c=kid(e,'content'),size=e.getAttribute('size')*2;
   body=(c?c.textContent:'').split('\n').map((l,i,all)=>`<text y="${(i-(all.length-1)/2)*size*1.2}" text-anchor="middle" dominant-baseline="central" font-family="${esc(decodeURIComponent(fam))}, Arial, sans-serif" font-weight="${w}" font-size="${size}" ${a}>${esc(l)}</text>`).join('');
   if(al&&al!=='center')skip.add('rata teks kiri/kanan (dibuat di tengah)');
  } else if(e.getAttribute('s')==='.star'){const k=+p.pointCount,pts=[];for(let i=0;i<k*2;i++){const r=+(i%2?p.innerRadius:p.outerRadius),g=-Math.PI/2+i*Math.PI/k+ +(p.offsetAngle||0);pts.push((r*Math.cos(g)).toFixed(2)+','+(r*Math.sin(g)).toFixed(2))}body=`<polygon points="${pts.join(' ')}" ${a}/>`
  } else if(e.getAttribute('s')==='.rect'){const [w,h]=nums(p.size);body=`<rect x="${-w}" y="${-h}" width="${w*2}" height="${h*2}" ${a}/>`
  } else if(e.getAttribute('s')==='.circle'){const [w,h]=nums(p.size);body=`<ellipse rx="${w}" ry="${h}" ${a}/>`
  } else if(e.getAttribute('s')==='.roundrect'){const [w,h]=nums(p.size);body=`<rect x="${-w}" y="${-h}" width="${w*2}" height="${h*2}" rx="${p.cornerRadius||0}" ${a}/>`
  } else if(kid(e,'path')){body=`<path d="${esc(kid(e,'path').getAttribute('d'))}" ${a}/>`
  } else {body=extra(e.getAttribute('s'),p,a);if(!body){skip.add('shape '+e.getAttribute('s'));continue}}
  const op=+val(kid(e,'transform'),'opacity','1');
  if(bl==='mask'){const id='masker'+(++uid);out=`${defs(id,`<g transform="${tf(e)}">${body.replace(/(fill|stroke)="#\w+"/g,'$1="#fff"')}</g>`)}<g mask="url(#${id})">${out}</g>\n`;continue}
  if(op<1)body=`<g opacity="${+op.toFixed(3)}">${body}</g>`;
  if(bl==='exclude'){const id='lubang'+(++uid);out=`<mask id="${id}" maskUnits="userSpaceOnUse" x="-9999" y="-9999" width="19999" height="19999"><rect x="-9999" y="-9999" width="19999" height="19999" fill="#fff"/><g transform="${tf(e)}">${body.replace(/fill="#\w+"/,'fill="#000"')}</g></mask>\n<g mask="url(#${id})">${out}</g>\n`;continue}
  out+=`<g transform="${tf(e)}">${body}</g>\n`}
  return out}
 const W=root.getAttribute('width'),H=root.getAttribute('height');
 const body=walk(root);
 return {svg:`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">\n${body}</svg>\n`,skip:[...skip],W,H};
}

const f=document.getElementById('f'),m=document.getElementById('m'),v=document.getElementById('v'),d=document.getElementById('d');
f.onchange=async()=>{const x=f.files[0];if(!x)return;d.hidden=true;v.innerHTML='';
try{const r=am2svg(await x.text(),DOMParser);const u=URL.createObjectURL(new Blob([r.svg],{type:'image/svg+xml'}));
const i=new Image();i.src=u;i.alt='Pratinjau SVG';v.append(i);d.href=u;d.download=x.name.replace(/\.xml$/i,'')+'.svg';d.hidden=false;
m.textContent=r.skip.length?'Selesai. Belum ikut atau perlu dicek: '+r.skip.join(', '):'Selesai.'}catch(e){m.textContent='Gagal: '+e.message}};
