(()=>{
'use strict';
const IDX=window.LuxDotMemoryIndex,DB=window.LUXDOT_MEMORY_DB,V=document.getElementById('memoryView'),D=document.getElementById('nodeDialog'),main=document.querySelector('.memory-shell');
if(!IDX||!DB||!V||!D||!main)return;
const langs=Object.keys(IDX.labels),categories=['people','heritage','care','rights','local','knowledge','earth','other'],views=['brain','catalog','timeline','map','field','sources'];
const getLang=()=>{const l=String(window.LuxLang?.get?.()||new URLSearchParams(location.search).get('lang')||document.documentElement.lang||'ar').split('-')[0];return langs.includes(l)?l:'en'};
let lang=getLang(),view=new URLSearchParams(location.search).get('view')||'brain',query='',category='all',refState='all',state='all',year='all',sort='newest',paused=null,dispose=()=>{},priorFocus=null,currentNode=null;
if(!views.includes(view))view='brain';
const t=k=>IDX.labels[lang][k]||IDX.labels.en[k]||k, esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const unique=[...new Map(DB.nodes.filter(n=>n&&typeof n.id==='string'&&n.id).map(n=>[n.id,n])).values()];
function httpUrl(value){try{const u=new URL(String(value));return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u:null}catch{return null}}
function safeRefs(n){return [...new Map((Array.isArray(n.sources)?n.sources:[]).map(s=>httpUrl(s?.url)).filter(Boolean).map(u=>[u.href,u])).values()]}
function mediaRefs(n){return [...new Map((Array.isArray(n.media)?n.media:[]).map(s=>httpUrl(s?.url)).filter(Boolean).map(u=>[u.href,u])).values()].filter(u=>!safeRefs(n).some(r=>r.href===u.href))}
function route(path,params={}){try{const u=new URL(path,location.href);if(u.origin!==location.origin||!['https:','http:'].includes(u.protocol))return '';u.searchParams.set('lang',lang);Object.entries(params).forEach(([k,v])=>u.searchParams.set(k,String(v)));return u.pathname+u.search+u.hash}catch{return ''}}
function record(n){const k=IDX.records[n.id];return {...n,indexed:!!k,title:k?.titles?.[lang]||(lang==='ar'&&n.title?String(n.title):t('records')+' · '+n.id),summary:k?.summaries?.[lang]||'',category:k?.category||'other',refs:safeRefs(n),status:['documented','documented-tradition','missing'].includes(n.status)?n.status:'other'}}
const statusKey=s=>s==='documented-tradition'?'tradition':s;
const fmt=date=>{if(!date)return '—';try{const d=new Date(date+'T12:00:00Z');if(!Number.isFinite(d.getTime()))return '—';return new Intl.DateTimeFormat(lang,{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'}).format(d)}catch{return date}};
const num=n=>new Intl.NumberFormat(lang,{maximumFractionDigits:0}).format(n);
const normalized=v=>String(v??'').normalize('NFKD').replace(/\p{M}/gu,'').replace(/[أإآ]/g,'ا').toLocaleLowerCase().trim();
function filter(){const q=normalized(query).split(/\s+/).filter(Boolean);return unique.map(record).filter(n=>{
  const meta=IDX.records[n.id],hay=normalized([n.title,n.summary,n.id,n.date,t(n.category),t(statusKey(n.status)),...Object.values(meta?.titles||{}),byId(n.id)?.title,n.place].join(' '));
  return (!q.length||q.every(x=>hay.includes(x)))&&(category==='all'||category===n.category)&&(refState==='all'||(refState==='withRefs'?n.refs.length>0:n.refs.length===0))&&(state==='all'||state===n.status)&&(year==='all'||String(n.date).slice(0,4)===year);
}).sort((a,b)=>(sort==='oldest'?1:-1)*String(a.date).localeCompare(String(b.date))||a.id.localeCompare(b.id))}
const byId=id=>unique.find(n=>n.id===id);
const allRefs=()=>unique.reduce((n,x)=>n+safeRefs(x).length,0);
const e=id=>document.getElementById(id);
function opt(v,txt){return '<option value="'+esc(v)+'">'+esc(txt)+'</option>'}
const categoryColor={people:'#c7b079',heritage:'#bda2df',care:'#7fcfa2',rights:'#d9a392',local:'#76c9cb',knowledge:'#8eb7f3',earth:'#a9c77a',other:'#c4c6bc'};
function badge(n){return '<span class="lm-theme" style="--lm-theme:'+categoryColor[n.category]+'">'+esc(t(n.category))+'</span>'}
function stats(){e('lmTotal').textContent=num(unique.length);e('lmRefs').textContent=num(allRefs());e('lmShown').textContent=num(filter().length)+' / '+num(unique.length)}
function localize(){lang=getLang();main.lang=lang;main.querySelector('.memory-controls').setAttribute('aria-label',t('catalog'));V.setAttribute('aria-label',t('records'));main.dir=['ar','he','fa'].includes(lang)?'rtl':'ltr';main.querySelectorAll('[data-lm]').forEach(x=>{x.textContent=t(x.dataset.lm)});e('lmSearch').placeholder=t('searchHint');e('lmSearch').setAttribute('aria-label',t('search'));e('lmCategory').innerHTML=opt('all',t('all'))+categories.map(x=>opt(x,t(x))).join('');e('lmCategory').value=category;e('lmReference').innerHTML=['all','withRefs','withoutRefs'].map(x=>opt(x,t(x))).join('');e('lmReference').value=refState;e('lmState').innerHTML=opt('all',t('all'))+['documented','documented-tradition','missing','other'].map(x=>opt(x,t(statusKey(x)))).join('');e('lmState').value=state;e('lmYear').innerHTML=opt('all',t('all'))+[...new Set(unique.map(n=>String(n.date||'').slice(0,4)).filter(x=>/^\d{4}$/.test(x)))].sort().reverse().map(x=>opt(x,x)).join('');e('lmYear').value=year;e('lmSort').innerHTML=['newest','oldest'].map(x=>opt(x,t(x))).join('');e('lmSort').value=sort;e('lmPublicStream').href=route('witness-stream.html');e('lmCoincidenceArchive').href=route('coincidence-archive.html');e('lmVault').href=route('witness-vault.html',{mode:'create'});e('lmVault').setAttribute('target','_blank');e('lmVault').setAttribute('rel','noopener noreferrer');const rev=({ar:["مصادر الذاكرة الإنسانية","مراجعة الأرشيفات والمؤسسات التذكارية وحدود ما توثقه.","عرض مراجعات المصادر"],en:["Human memory sources","Review archives, memorial institutions and the limits of their documentation.","Explore source reviews"],nl:["Bronnen menselijke herinnering","Controle van archieven, herdenkingsinstellingen en hun documentatiegrenzen.","Bekijk bronnencontroles"]}[lang]||["Human memory sources","Review archives, memorial institutions and the limits of their documentation.","Explore source reviews"]);if(e('lmMemoryReview')){e('lmMemoryReviewTitle').textContent=rev[0];e('lmMemoryReviewText').textContent=rev[1];e('lmMemoryReview').textContent=rev[2];e('lmMemoryReview').href=route('research-quality.html',{filter:'memory18'})+'#memory-source-review'}}
function card(n){return '<button class="lm-card" type="button" data-id="'+esc(n.id)+'">'+badge(n)+'<h3>'+esc(n.title)+'</h3><div class="lm-card-meta"><time datetime="'+esc(n.date)+'">'+esc(fmt(n.date))+'</time><span>'+esc(t(statusKey(n.status)))+'</span></div>'+(n.summary?'<p>'+esc(n.summary)+'</p>':'')+'<div class="lm-card-foot"><span>'+esc(num(n.refs.length)+' '+t('listed'))+'</span><span>'+esc(t('open'))+' ›</span></div></button>'}
function empty(){return '<div class="lm-empty" role="status">'+esc(t('empty'))+'</div>'}
function catalog(nodes){V.innerHTML='<div class="lm-grid">'+nodes.map(card).join('')+'</div>'}
function timeline(nodes){V.innerHTML='<div class="lm-timeline">'+nodes.map(n=>'<div class="lm-time"><time datetime="'+esc(n.date)+'">'+esc(fmt(n.date))+'</time>'+card(n)+'</div>').join('')+'</div>'}
function sources(nodes){V.innerHTML='<p class="lm-note">'+esc(t('sourceNote'))+'</p><div class="lm-source-grid">'+nodes.flatMap(n=>n.refs.map((u,i)=>'<article class="lm-source"><button type="button" data-id="'+esc(n.id)+'">'+esc(n.title)+'</button><small>'+esc(fmt(n.date))+'</small><a target="_blank" rel="noopener noreferrer" href="'+esc(u.href)+'">'+esc(t('sources')+' '+num(i+1)+' · '+u.hostname)+' ↗</a></article>')).join('')+'</div>';if(!nodes.some(n=>n.refs.length))V.innerHTML+=empty()}
function field(){V.innerHTML='<p class="lm-note">'+esc(t('fieldNote'))+'</p><div class="lm-source-grid">'+[...(DB.field||[])].sort((a,b)=>String(b.date).localeCompare(String(a.date))).map(f=>'<article class="lm-source"><span class="lm-theme">'+esc(t(f.kind==='visit'?'visit':'official'))+'</span><h3>'+esc(f.city)+'</h3><time datetime="'+esc(f.date)+'">'+esc(fmt(f.date))+'</time></article>').join('')+'</div>'}
function map(nodes){
 const mapped=nodes.filter(n=>Number.isFinite(n.lat)&&Number.isFinite(n.lon)&&Math.abs(n.lat)<=90&&Math.abs(n.lon)<=180);
 V.innerHTML='<p class="lm-note">'+esc(t('mapNote'))+'</p><div class="map-wrap"><div id="memoryLeafletMap" aria-label="'+esc(t('map'))+'"></div><div class="lm-map-list">'+mapped.map(card).join('')+'</div></div>';
 const el=e('memoryLeafletMap');if(!mapped.length||!window.L){el.textContent=mapped.length?t('mapUnavailable'):t('empty');return}
 let m;try{m=L.map(el,{zoomControl:true,worldCopyJump:true}).setView([50,10],4);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:12,attribution:'&copy; OpenStreetMap contributors'}).addTo(m);
 const markers=mapped.map(n=>{const mark=L.circleMarker([Math.round(n.lat*10)/10,Math.round(n.lon*10)/10],{radius:8,color:'#d4bd7b',fillColor:'#80cda0',fillOpacity:.75}).addTo(m);mark.bindTooltip(esc(n.title));mark.on('click',()=>openNode(n.id));return mark});
 if(markers.length)m.fitBounds(L.featureGroup(markers).getBounds().pad(.15),{maxZoom:7});dispose=()=>{m.remove();dispose=()=>{}}
 }catch{m?.remove();el.textContent=t('mapUnavailable')}
}
function neuralNetwork(stage,positions,links,labels){
 const W=1000,H=620,back=stage.querySelector('.neural-tissue'),front=stage.querySelector('.neural-signals');
 const bc=back.getContext('2d'),fc=front.getContext('2d');
 if(!bc||!fc)return {dispose(){},focus(){},pause(){}};
 stage.classList.add('canvas-ready');
 let seed=91021;function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const tau=Math.PI*2,polar=(x,y,a,r)=>[x+Math.cos(a)*r,y+Math.sin(a)*r],distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const outline=new Path2D('M500 55 C455 20 384 37 344 52 C288 45 235 74 205 106 C150 122 103 166 100 214 C62 250 65 299 89 335 C72 387 110 436 149 452 C171 504 229 530 285 519 C322 553 373 557 418 537 C451 563 483 548 500 527 C522 548 558 562 591 537 C636 557 691 553 725 519 C780 530 839 504 861 452 C902 436 937 387 920 335 C948 299 949 250 910 214 C903 166 857 122 803 106 C775 74 720 45 665 52 C616 37 547 20 500 55 Z');
 const midline=new Path2D('M500 59 C477 99 514 131 492 168 S514 236 493 271 S511 341 494 382 S518 456 500 525');
 const cells=Object.entries(positions).map(([id,p])=>({id,x:p[0],y:p[1],r:12+random()*3,phase:random()*tau,color:labels[id]?.tragedy?'gold':'mint'}));
 const byId=new Map(cells.map(c=>[c.id,c]));
 const curves=links.map(([a,b,kind],i)=>{
  const p=positions[a],q=positions[b],d=distance(p,q);if(d<1)return null;
  const nx=-(q[1]-p[1])/d,ny=(q[0]-p[0])/d,bend=(i%2?1:-1)*Math.min(d*.34,35+random()*75);
  const c1=[p[0]+(q[0]-p[0])*.25+nx*bend,p[1]+(q[1]-p[1])*.25+ny*bend];
  const c2=[p[0]+(q[0]-p[0])*.75+nx*bend*.6,p[1]+(q[1]-p[1])*.75+ny*bend*.6];
  const points=[],lengths=[0];for(let j=0;j<=64;j++){const t=j/64,u=1-t;points.push([u*u*u*p[0]+3*u*u*t*c1[0]+3*u*t*t*c2[0]+t*t*t*q[0],u*u*u*p[1]+3*u*u*t*c1[1]+3*u*t*t*c2[1]+t*t*t*q[1]]);if(j)lengths[j]=lengths[j-1]+distance(points[j-1],points[j])}
  const length=lengths[64],duration=Math.max(.65,length/155),period=curvesPeriod(links.length);return {a,b,kind,points,lengths,length,duration,period,phase:random()*period};
 }).filter(Boolean);
 function curvesPeriod(n){return Math.max(8,Math.min(30,n*.38))}
 function trace(ctx,points){ctx.beginPath();points.forEach((v,i)=>i?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1]))}
 function stroke(ctx,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke()}
 function radial(ctx,x,y,r,stops){const g=ctx.createRadialGradient(x,y,0,x,y,r);stops.forEach(([n,c])=>g.addColorStop(n,c));return g}
 function material(ctx,c,ambient=false){
  const {x,y,r,phase}=c,hot=c.color==='gold';
  const rgb=hot?'208,185,112':'134,213,167';
  ctx.fillStyle=radial(ctx,x,y,r*3.3,[[0,'rgba('+rgb+',.20)'],[1,'rgba('+rgb+',0)']]);ctx.fillRect(x-r*3.3,y-r*3.3,r*6.6,r*6.6);
  const n=10;ctx.beginPath();for(let i=0;i<n;i++){const a=phase+i*tau/n,rad=r*(.76+.25*Math.sin(i*2.7+phase)),p=polar(x,y,a,rad),next=polar(x,y,a+tau/n*.5,r*(.58+.1*Math.cos(i)));if(i===0)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1]);ctx.quadraticCurveTo(...polar(x,y,a+tau/n*.25,rad*.94),...next)}ctx.closePath();
  const g=ctx.createRadialGradient(x-r*.28,y-r*.35,0,x,y,r*1.3);g.addColorStop(0,ambient?'#3b7653':hot?'#b8ab68':'#80c89d');g.addColorStop(.55,ambient?'#234935':hot?'#776534':'#396b50');g.addColorStop(1,'#0b2018');ctx.fillStyle=g;ctx.fill();stroke(ctx,'rgba('+rgb+','+(ambient?.24:.72)+')',ambient?.5:1.1);
  ctx.beginPath();ctx.ellipse(x+r*.12,y+r*.08,r*.37,r*.29,phase,0,tau);ctx.fillStyle=ambient?'#152f23':'#142f26';ctx.fill();stroke(ctx,'rgba('+rgb+',.42)',.65);
  if(!ambient){ctx.beginPath();ctx.arc(x-r*.22,y-r*.23,1.8,0,tau);ctx.fillStyle='rgba(232,255,232,.88)';ctx.fill()}
 }
 function arbor(ctx,x,y,angle,length,width,depth,alpha){
  const end=polar(x,y,angle,length),bend=(random()-.5)*length*.6;
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+end[0])*.5-Math.sin(angle)*bend,(y+end[1])*.5+Math.cos(angle)*bend,end[0],end[1]);
  stroke(ctx,'rgba(63,129,91,'+(alpha*.28)+')',width*3.4);stroke(ctx,'rgba(151,213,169,'+alpha+')',width);
  if(depth>0){arbor(ctx,...end,angle-.35-random()*.55,length*(.53+random()*.23),width*.56,depth-1,alpha*.8);arbor(ctx,...end,angle+.35+random()*.6,length*(.43+random()*.24),width*.52,depth-1,alpha*.72)}
 }
 const ambient=[];for(let i=0;i<380&&ambient.length<155;i++){const x=85+random()*840,y=52+random()*484;if(bc.isPointInPath(outline,x,y)&&!cells.some(c=>Math.hypot(c.x-x,c.y-y)<28))ambient.push({x,y,r:2.2+random()*3.2,phase:random()*tau})}
 function paintTissue(){
  seed=7391;bc.clearRect(0,0,W,H);bc.save();
  bc.fillStyle='#061d15';bc.fill(outline);bc.clip(outline);
  bc.fillStyle=radial(bc,500,290,570,[[0,'#1b4a32'],[.47,'#102d23'],[.8,'#0a1e18'],[1,'#050e0c']]);bc.fillRect(0,0,W,H);
  // Overlapping soft strata suggest the depth of tissue without pretending to be an anatomical atlas.
  for(let i=0;i<45;i++){const x=110+random()*780,y=50+random()*485,r=35+random()*78;bc.fillStyle=radial(bc,x,y,r,[[0,i%3===0?'rgba(130,113,62,.13)':'rgba(86,147,111,.11)'],[1,'rgba(0,0,0,0)']]);bc.fillRect(x-r,y-r,r*2,r*2)}
  // Broad irregular ridges and grooves suggest a softly lit cortex under the neural fibers.
  for(let i=0;i<42;i++){const x=135+random()*730,y=80+random()*430,r=32+random()*58,a=random()*tau,p=polar(x,y,a,r),q=polar(x,y,a+.78,r*.78),v=polar(x,y,a+1.6,r*.67);bc.beginPath();bc.moveTo(p[0],p[1]);bc.bezierCurveTo(...polar(x,y,a+.25,r*.17),...polar(x,y,a+.7,r*1.14),q[0],q[1]);bc.quadraticCurveTo(...polar(x,y,a+1.1,r*.97),v[0],v[1]);stroke(bc,'rgba(2,10,7,.19)',10+random()*8);stroke(bc,'rgba(110,155,122,.105)',4+random()*5)}
  // Curving fiber bundles below the surface; multiple layers, not a geometric grid.
  for(let i=0;i<180;i++){
   const x=100+random()*800,y=45+random()*500,t=18+random()*100,a=(x<500?-.4:.4)+(random()-.5)*2.4,p=polar(x,y,a,t),q=polar(...p,a+(random()-.5)*2,t*.7);
   bc.beginPath();bc.moveTo(x,y);bc.bezierCurveTo(x+t*.35,y-t*.9,p[0],p[1],q[0],q[1]);stroke(bc,'rgba(67,124,94,.07)',5+random()*7);stroke(bc,'rgba(104,164,125,'+(.065+random()*.14)+')',.35+random()*.8);
  }
  for(const c of ambient){for(let j=0;j<3;j++)arbor(bc,c.x,c.y,c.phase+j*tau/3,10+random()*24,.45+random()*.3,1,.12+random()*.1);material(bc,c,true)}
  // Lighter axons are reserved for organizational relationships in the memory dataset.
  for(const e of curves){trace(bc,e.points);stroke(bc,e.kind==='cross'?'rgba(173,146,78,.10)':'rgba(72,159,114,.13)',5);stroke(bc,e.kind==='cross'?'rgba(177,160,103,.45)':'rgba(129,208,158,.43)',1.15)}
  for(const c of cells){for(let j=0;j<6;j++){const a=c.phase+j*tau/6,p=polar(c.x,c.y,a,c.r*.66);arbor(bc,...p,a,23+random()*29,1.45,2,.48)}material(bc,c)}
  bc.restore();
  bc.strokeStyle='rgba(104,170,132,.19)';bc.lineWidth=1.2;bc.stroke(outline);
  bc.strokeStyle='rgba(1,8,6,.55)';bc.lineWidth=6;bc.stroke(midline);bc.strokeStyle='rgba(113,169,129,.13)';bc.lineWidth=1;bc.stroke(midline);
 }
 function pointAt(e,d){
  d=Math.max(0,Math.min(e.length,d));let lo=0,hi=e.lengths.length-1;while(hi-lo>1){let m=(lo+hi)>>1;if(e.lengths[m]<d)lo=m;else hi=m}
  const a=e.points[lo],b=e.points[hi],t=(d-e.lengths[lo])/(e.lengths[hi]-e.lengths[lo]||1);return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
 }
 let focusId=null,paused=false,visible=true,frame=0,last=0,clock=0,disposed=false;
 function glowCell(c,power){
  if(!c||power<=0)return;power=Math.min(power,1);const rgb=c.color==='gold'?'245,221,146':'171,255,205',r=c.r*3;
  fc.fillStyle=radial(fc,c.x,c.y,r,[[0,'rgba('+rgb+','+(power*.65)+')'],[.25,'rgba('+rgb+','+(power*.33)+')'],[1,'rgba('+rgb+',0)']]);fc.fillRect(c.x-r,c.y-r,r*2,r*2)
 }
 function draw(){
  fc.clearRect(0,0,W,H);
  const firing=new Map();
  if(focusId){for(const e of curves)if(e.a===focusId||e.b===focusId){trace(fc,e.points);stroke(fc,e.kind==='cross'?'rgba(232,205,124,.30)':'rgba(145,255,188,.32)',5);stroke(fc,e.kind==='cross'?'#d8bd75':'#7ebd9b',1.8);glowCell(byId.get(e.a===focusId?e.b:e.a),.4)}glowCell(byId.get(focusId),.85)}
  if(paused)return;
  for(const e of curves){
   const t=(clock+e.phase)%e.period;
   if(t>e.duration+.72)continue;
   if(t<=e.duration){
    const head=e.length*t/e.duration,tail=Math.max(0,head-62),p=pointAt(e,head),rgb=e.kind==='cross'?'246,219,140':'151,255,193';
    fc.save();fc.shadowBlur=13;fc.shadowColor='rgba('+rgb+',.77)';
    // A continuous tapered pulse advances by path length, not dash-offset or independent blinking.
    for(let i=0;i<9;i++){const u=i/9,a=tail+(head-tail)*u,b=tail+(head-tail)*(i+1)/9;trace(fc,[pointAt(e,a),pointAt(e,(a+b)*.5),pointAt(e,b)]);stroke(fc,'rgba('+rgb+','+(.06+.88*u*u)+')',1.1+2.2*u)}
    fc.beginPath();fc.arc(...p,2.4,0,tau);fc.fillStyle='#f0fff1';fc.fill();fc.restore();
    if(t<.38)firing.set(e.a,Math.max(firing.get(e.a)||0,(1-t/.38)*.7))
   }else{const p=1-(t-e.duration)/.72;firing.set(e.b,Math.max(firing.get(e.b)||0,p*p))}
  }
  for(const [id,p] of firing)glowCell(byId.get(id),p)
 }
 function tick(t){
  frame=0;if(disposed||paused||!visible||document.hidden){last=0;return}
  if(!last||t-last>=32){clock+=last?Math.min(t-last,100)/1000:0;last=t;draw()}frame=requestAnimationFrame(tick)
 }
 function sync(){if(disposed)return;if(paused||!visible||document.hidden){cancelAnimationFrame(frame);frame=0;last=0;draw()}else if(!frame){last=0;frame=requestAnimationFrame(tick)}}
 function resize(){const rect=stage.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2),w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));for(const c of [back,front]){c.width=w;c.height=h}for(const ctx of [bc,fc])ctx.setTransform(w/W,0,0,h/H,0,0);paintTissue();draw()}
 const ro=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;ro?.observe(stage);const io=typeof IntersectionObserver==='function'?new IntersectionObserver(es=>{visible=es[0].isIntersecting;sync()},{rootMargin:'100px'}):null;io?.observe(stage);
 window.addEventListener('resize',resize);document.addEventListener('visibilitychange',sync);resize();
 return {dispose(){disposed=true;cancelAnimationFrame(frame);ro?.disconnect();io?.disconnect();window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',sync)},focus(id){focusId=id;draw()},pause(value){paused=value;sync()}}
}

function brain(nodes){
 const W=1000,H=620,groups=[['people','care'],['rights'],['local','heritage'],['knowledge','earth','other']],zones=[[285,190,152,108],[710,192,160,110],[285,415,150,100],[710,410,154,103]];
 const positions={},marks={},links=[],sets=groups.map(g=>nodes.filter(n=>g.includes(n.category)));
 sets.forEach((g,i)=>{const [cx,cy,rx,ry]=zones[i];g.forEach((n,j)=>{const a=j*2.399963+(i%2?.35:0),r=Math.sqrt((j+.5)/g.length);positions[n.id]=[cx+Math.cos(a)*rx*r,cy+Math.sin(a)*ry*r];marks[n.id]={tragedy:false};if(j>0)links.push([g[j-1].id,n.id,'local'])})});
 const seen=new Set(links.map(x=>[x[0],x[1]].sort().join('|')));
 for(const g of sets)for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++){if(g[i].category!==g[j].category)continue;const key=[g[i].id,g[j].id].sort().join('|');if(!seen.has(key)&&j-i<=2){seen.add(key);links.push([g[i].id,g[j].id,'local'])}}
 V.innerHTML='<section class="living-mind neural-memory"><div class="neural-heading"><div><h2>'+esc(t('brain'))+'</h2><p>'+esc(t('choose'))+'</p></div><button type="button" class="neural-motion" aria-pressed="false"></button></div><div class="neural-stage" role="group" aria-label="'+esc(t('brain'))+'"><canvas class="neural-tissue" aria-hidden="true"></canvas><canvas class="neural-signals" aria-hidden="true"></canvas><div class="neural-cells">'+nodes.map(n=>'<button type="button" class="neural-cell" data-id="'+esc(n.id)+'" aria-label="'+esc(n.title)+'" title="'+esc(n.title)+'" style="left:'+(positions[n.id][0]/W*100).toFixed(3)+'%;top:'+(positions[n.id][1]/H*100).toFixed(3)+'%"><span aria-hidden="true"></span></button>').join('')+'</div></div><div class="neural-readout" aria-hidden="true"><strong>'+esc(t('choose'))+'</strong><small></small></div><p class="neural-footer">'+esc(t('neuralNote'))+'</p><details class="neural-directory"><summary>'+esc(t('catalog'))+' · '+num(nodes.length)+'</summary><div>'+nodes.map(n=>'<button type="button" data-id="'+esc(n.id)+'"><b>'+esc(n.title)+'</b><small>'+esc(fmt(n.date)+' · '+t(n.category))+'</small></button>').join('')+'</div></details></section>';
 const stage=V.querySelector('.neural-stage'),engine=neuralNetwork(stage,positions,links,marks),motion=V.querySelector('.neural-motion'),readout=V.querySelector('.neural-readout'),buttons=[...stage.querySelectorAll('.neural-cell')],mq=window.matchMedia('(prefers-reduced-motion: reduce)'),lookup=new Map(nodes.map(n=>[n.id,n]));
 const update=()=>{const off=paused??mq.matches;motion.textContent=t(off?'resume':'pause');motion.setAttribute('aria-pressed',String(off));engine.pause(off)};
 motion.addEventListener('click',()=>{paused=!(paused??mq.matches);update()});mq.addEventListener?.('change',update);update();
 function focus(id){const n=lookup.get(id),related=new Set([id]);for(const x of links){if(x[0]===id)related.add(x[1]);if(x[1]===id)related.add(x[0])}buttons.forEach(b=>{b.classList.toggle('is-focused',b.dataset.id===id);b.classList.toggle('is-related',!!id&&related.has(b.dataset.id))});readout.querySelector('strong').textContent=n?.title||t('choose');readout.querySelector('small').textContent=n?fmt(n.date)+' · '+t(n.category):'';engine.focus(id)}
 buttons.forEach(b=>{b.addEventListener('pointerenter',()=>focus(b.dataset.id));b.addEventListener('pointerleave',()=>focus(null));b.addEventListener('focus',()=>focus(b.dataset.id));b.addEventListener('blur',()=>focus(null))});
 dispose=()=>{engine.dispose();mq.removeEventListener?.('change',update);dispose=()=>{}}
}
function openNode(id,remember=true){
 const raw=byId(id);if(!raw)return;
 if(remember)priorFocus=document.activeElement;currentNode=id;const n=record(raw),page=n.page?route(n.page):'',refs=n.refs,media=mediaRefs(n);
 D.innerHTML='<article class="node-panel lm-dialog-panel" role="dialog" aria-modal="true" aria-labelledby="lmDialogTitle" tabindex="-1"><button class="closex" type="button" aria-label="'+esc(t('close'))+'">×</button>'+badge(n)+'<h2 id="lmDialogTitle">'+esc(n.title)+'</h2><div class="lm-card-meta"><span>'+esc(t('archiveDate')+': '+fmt(n.date))+'</span><span>'+esc(t(statusKey(n.status)))+'</span></div><p class="lm-note">'+esc(t('dateNote'))+'</p><p>'+esc(n.summary||(n.indexed?t('summaryUnavailable'):t('other')+' · '+t('sourceNote')))+'</p><section class="lm-dialog-sources"><h3>'+esc(t('sources')+' · '+num(refs.length))+'</h3><p class="lm-note">'+esc(t('sourceNote'))+'</p>'+refs.map((u,i)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(u.href)+'">'+esc(t('sources')+' '+num(i+1)+' · '+u.hostname)+' ↗</a>').join('')+(media.length?'<hr>'+media.map(u=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(u.href)+'">'+esc(u.hostname)+' ↗</a>').join(''):'')+'</section><div class="lm-dialog-actions">'+(page?'<a class="lm-action" href="'+esc(page)+'">'+esc(t('dossier'))+'</a>':'')+'<a class="lm-action" target="_blank" rel="noopener noreferrer" href="'+esc(route('witness-vault.html',{mode:'create',event_id:n.id}))+'">'+esc(t('create'))+'</a></div><p class="lm-note">'+esc(t('localNote'))+'</p></article>';
 D.classList.add('on');D.setAttribute('aria-hidden','false');D.dir=main.dir;D.lang=lang;D.querySelector('.closex').addEventListener('click',close);D.querySelector('.node-panel').focus()
}
function close(){D.classList.remove('on');D.setAttribute('aria-hidden','true');D.replaceChildren();currentNode=null;if(priorFocus?.isConnected)priorFocus.focus();else e('lmSearch').focus()}
D.addEventListener('click',ev=>{if(ev.target===D)close()});
document.addEventListener('keydown',ev=>{if(!currentNode)return;if(ev.key==='Escape'){ev.preventDefault();close()}if(ev.key==='Tab'){const els=[...D.querySelectorAll('button,a[href]')];if(!els.length)return;const first=els[0],last=els[els.length-1];if(ev.shiftKey&&(document.activeElement===first||!els.includes(document.activeElement))){ev.preventDefault();last.focus()}else if(!ev.shiftKey&&document.activeElement===last){ev.preventDefault();first.focus()}}});
V.addEventListener('click',ev=>{const b=ev.target.closest('button[data-id]');if(b&&V.contains(b))openNode(b.dataset.id)});
const controls=[...(main.querySelectorAll('.memory-controls button[data-view]'))];
function render(){dispose();let nodes=filter();stats();controls.forEach(b=>{const yes=b.dataset.view===view;b.classList.toggle('on',yes);b.setAttribute('aria-pressed',String(yes))});e('lmFilters').hidden=view==='field';if(view==='field'){field();return}if(!nodes.length){V.innerHTML=empty();return}({catalog,brain,timeline,map,sources}[view]||catalog)(nodes)}
controls.forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;render()}));
e('lmSearch').addEventListener('input',ev=>{query=ev.target.value;if(view==='brain')view='catalog';render()});
for(const [id,set] of [['lmCategory',v=>category=v],['lmReference',v=>refState=v],['lmState',v=>state=v],['lmYear',v=>year=v],['lmSort',v=>sort=v]])e(id).addEventListener('change',ev=>{set(ev.target.value);render()});
e('lmReset').addEventListener('click',()=>{query='';category=refState=state=year='all';sort='newest';e('lmSearch').value='';localize();render()});
document.addEventListener('luxlang',()=>{localize();render();if(currentNode)openNode(currentNode,false)});
localize();render();const deep=new URLSearchParams(location.search).get('node');if(deep&&byId(deep))openNode(deep);
})();