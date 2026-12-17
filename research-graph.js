(()=>{
'use strict';
const root=document.querySelector('[data-research-graph]'); if(!root)return;
const svg=root.querySelector('.rg-canvas'),detail=root.querySelector('.rg-detail'),search=root.querySelector('.rg-search');
const confBtns=[...root.querySelectorAll('[data-conf]')],viewBtns=[...root.querySelectorAll('[data-research-view]')]; if(!svg)return;
const NS='http://www.w3.org/2000/svg',W=1800,H=1020; svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('preserveAspectRatio','xMidYMid meet');
const lang=()=>new URLSearchParams(location.search).get('lang')||document.documentElement.lang||'en';
const esc=s=>String(s??'').replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]));
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const safeTitle=t=>String(t||'').replace(/\s*·\s*LuxDot\s*$/i,'').replace(/\s*\|\s*LuxDot\s*$/i,'').trim();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let nodes=[],edges=[],degree={},mode=localStorage.getItem('luxdot.research.view.v4')||'sky',query='',slsDomain='';
const requestedView=new URLSearchParams(location.search).get('view');if(['sky','universe','neural','motherboard'].includes(requestedView))mode=requestedView;
let activeConf=new Set(['A','B','C','D','E']);
const skipIds=new Set(['research.html','home.html','index.html','faith.html','projects.html','memory.html','library.html','humanity.html','media.html','audiovisual.html','witness.html']);
const GALAXIES=[
{id:'savior',label:{ar:'الخلاص والنبوءات',en:'Savior & Prophecy'},keys:/savior|mahdi|messiah|messian|chosen|red-heifer|apocalyp|qaim|mashiach|مخل|مهدي|مسيح|نبوء/},
{id:'jewish',label:{ar:'اليهودية والسفارديم',en:'Judaism & Sephardim'},keys:/jew|talmud|kabb|seph|maimon|abulafia|karo|yosef|sabbatai|luria|يهود|قبالا|تلمود|سفارد/},
{id:'shaam',label:{ar:'شام وبرابانت',en:'Chaam & Brabant'},keys:/chaam|shaam|brabant|breda|alphen|hoogstraten|tongerlo|nassau|withagen|velthoven|شام|برابانت|بريدا/},
{id:'history',label:{ar:'التاريخ والحضارات',en:'History & Civilizations'},keys:/history|egypt|prewriting|archae|templar|medieval|roman|civilization|تاريخ|حضار|آثار|هيكل/},
{id:'science',label:{ar:'العلوم والحدود',en:'Science & Frontiers'},keys:/science|quantum|genetic|cognition|neuro|biology|physics|chem|psychoactive|علم|كموم|جين|إدراك/},
{id:'memory',label:{ar:'الذاكرة والشهادة',en:'Memory & Witness'},keys:/memory|martyr|ghouta|westerweel|kolbe|stein|roger|witness|ذاكرة|شهيد|غوطة|شهادة/},
{id:'language',label:{ar:'الرمز واللغة والعدد',en:'Symbol, Language & Number'},keys:/letter|number|gematria|jafr|huruf|lexicon|symbol|name-date|حرف|عدد|جفر|رمز|اسم/},
{id:'journey',label:{ar:'الرحلات والحج والإشارة',en:'Journeys & Pilgrimage'},keys:/journey|pilgrim|kevelaer|busman|petra|burckhardt|signal|حج|رحل|بترا|إشارة/},
{id:'people',label:{ar:'الأشخاص والعائلات',en:'People & Families'},keys:/family|network|prince|person|genealog|de-koning|janssen|midwives|عائلة|شبكة|أمير|نسب/},
{id:'knowledge',label:{ar:'المعرفة والمنهج',en:'Knowledge & Method'},keys:/knowledge|law|method|epistem|research-standard|balance|falsification|معرفة|منهج|قانون|تفنيد/}
];
function galaxyOf(n){const z=(n.id+' '+n.title).toLowerCase();return (GALAXIES.find(g=>g.keys.test(z))||GALAXIES[9]).id}
function confOf(r){const c=String(r.confidence||'').toUpperCase();if(/^[A-E]$/.test(c))return c;const s=Number(r.external_sources||0);return s>=12?'A':s>=5?'B':s>=1?'C':'D'}
function build(man){const map=new Map();const canonical=id=>man[id]?.lki_alias_of||id;Object.entries(man||{}).forEach(([id,r])=>{const rid=r.id||id;if(r.lki_alias_of||skipIds.has(rid))return;const n={id:rid,lki:r.lki||'',title:safeTitle(r.title||rid.replace(/\.html$/,'').replace(/[-_]/g,' ')),href:rid,sources:Number(r.external_sources||0),confidence:confOf(r),related:(r.related||[]).filter(x=>x&&x.id&&!skipIds.has(canonical(x.id))&&canonical(x.id)!==rid).map(x=>({...x,id:canonical(x.id)})),review:r.review_status||'',standard:r.standard||''};n.galaxy=galaxyOf(n);map.set(n.id,n)});for(const n of map.values())for(const rel of n.related){if(!map.has(rel.id)&&/\.html$/i.test(rel.id)){const m={id:rel.id,title:safeTitle(rel.title||rel.id.replace(/\.html$/,'').replace(/[-_]/g,' ')),href:rel.id,sources:0,confidence:'C',related:[],review:'',standard:''};m.galaxy=galaxyOf(m);map.set(m.id,m)}}nodes=[...map.values()];edges=[];degree={};const seen=new Set();for(const n of nodes)for(const rel of n.related){if(!map.has(rel.id))continue;const k=[n.id,rel.id].sort().join('|');if(seen.has(k))continue;seen.add(k);edges.push([n.id,rel.id]);degree[n.id]=(degree[n.id]||0)+1;degree[rel.id]=(degree[rel.id]||0)+1}nodes.forEach(n=>{n.degree=degree[n.id]||0;n.major=n.sources>=8||n.degree>=5||/atlas|galaxy|network|master|matrix/i.test(n.id)})}
const lkiFor=n=>n.lki||window.LuxDotLKI?.codeFor(n.id)||'';
function filtered(){return nodes.filter(n=>(!slsDomain||window.LuxDotSLS?.get(n.id)?.domains.includes(slsDomain))&&activeConf.has(n.confidence)&&(!query||(n.title+' '+n.id+' '+lkiFor(n)).toLowerCase().includes(query)))}
function make(tag,attrs={},text=''){const el=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attrs))el.setAttribute(k,String(v));if(text)el.textContent=text;return el}
let hoverTimer;
function dismissHover(){clearTimeout(hoverTimer);document.getElementById('luxResearchHover')?.classList.remove('is-open')}
function clear(){dismissHover();svg.innerHTML=''}
function tooltip(){let t=document.getElementById('luxResearchHover');if(!t){t=document.createElement('div');t.id='luxResearchHover';document.body.append(t)}return t}
function placeTip(e,t){const pad=14,w=t.offsetWidth||300,h=t.offsetHeight||130;let x=e.clientX+16,y=e.clientY+16;if(x+w>innerWidth-pad)x=e.clientX-w-16;if(y+h>innerHeight-pad)y=e.clientY-h-16;t.style.left=Math.max(pad,x)+'px';t.style.top=Math.max(pad,y)+'px'}
function showHover(n,e){clearTimeout(hoverTimer);const t=tooltip(),L=lang();t.innerHTML=`<b>${lkiFor(n)?esc(lkiFor(n))+' · ':''}${esc(n.title)}</b><div class="meta">${L==='ar'?'الثقة':'Confidence'} ${esc(n.confidence)} · ${L==='ar'?'المصادر':'Sources'} ${n.sources} · ${L==='ar'?'الروابط':'Links'} ${n.degree}</div><div>${esc((GALAXIES.find(g=>g.id===n.galaxy)?.label[L])||(GALAXIES.find(g=>g.id===n.galaxy)?.label.en)||'')}</div>${mode==='motherboard'?'<div class="meta">'+esc(pcbTypeLabel(n))+'</div>':''}<div style="margin-top:7px"><a href="${encodeURI(n.href)}?lang=${encodeURIComponent(L)}">${L==='ar'?'فتح البحث':'Open research'} ↗</a></div>`;t.classList.add('is-open');placeTip(e,t)}
function hideHover(){const t=tooltip();clearTimeout(hoverTimer);hoverTimer=setTimeout(()=>{if(!t.matches(':hover'))t.classList.remove('is-open')},100)}
function bindResearchOpen(g,n){const open=e=>{if(!e.isTrusted)return;e.preventDefault();e.stopPropagation();dismissHover();location.href=n.href+'?lang='+encodeURIComponent(lang())};g.addEventListener('click',open);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')open(e)})}
function showDetail(n){if(!detail)return;detail.innerHTML=`<div class="rg-detail-card"><b>${lkiFor(n)?esc(lkiFor(n))+' · ':''}${esc(n.title)}</b><p>${esc(n.id)}</p><p>Confidence ${esc(n.confidence)} · Sources ${n.sources} · Links ${n.degree}</p><a href="${encodeURI(n.href)}?lang=${encodeURIComponent(lang())}">${lang()==='ar'?'فتح البحث':'Open research'} ↗</a></div>`}
function nodeRadius(n){return n.major?12:n.sources>=3?8:6}
function drawNode(layer,n,p,{label=true,minor=false,shape='circle'}={}){const g=make('g',{class:`rg-node ${n.major?'major':''}`,transform:`translate(${p[0]} ${p[1]})`,tabindex:'0',role:'link','aria-label':(lkiFor(n)?lkiFor(n)+' · ':'')+n.title,'data-id':n.id,'data-lki':lkiFor(n),'data-title':n.title,'data-href':n.href,'data-confidence':n.confidence,'data-sources':n.sources,'data-links':n.degree});const core=shape==='rect'?make('rect',{x:-30,y:-15,width:60,height:30,rx:6,class:'rg-star-core'}):make('circle',{r:nodeRadius(n),class:'rg-star-core'});g.append(core);if(label)g.append(make('text',{x:0,y:shape==='rect'?27:22,'text-anchor':'middle',class:`rg-node-label ${minor?'minor':''}`},(lkiFor(n)?lkiFor(n)+' · ':'')+(n.title.length>27?n.title.slice(0,25)+'…':n.title)));bindResearchOpen(g,n);g.addEventListener('pointerenter',e=>showHover(n,e));g.addEventListener('pointermove',e=>placeTip(e,tooltip()));g.addEventListener('pointerleave',hideHover);layer.append(g)}
function addDust(bg,count=120){for(let i=0;i<count;i++){const x=30+(hash('dx'+i)%(W-60)),y=30+(hash('dy'+i)%(H-60));bg.append(make('circle',{cx:x,cy:y,r:i%11===0?1.4:.55,class:'rg-dust'}))}}
function skyPositions(list){const ordered=[...list].sort((a,b)=>(b.major-a.major)||(b.sources-a.sources)||(b.degree-a.degree)||a.title.localeCompare(b.title));const pos={};ordered.forEach((n,i)=>{const x=90+(hash(n.id+'sx')%(W-180));const diagonal=H*.54+(x-W/2)*.18;const spread=n.major?105:170;const y=clamp(diagonal+(((hash(n.id+'sy')%1000)/1000)-.5)*spread*2,70,H-70);pos[n.id]=[x,y]});return pos}
function renderSky(list){clear();const bg=make('g'),eg=make('g'),ng=make('g');svg.append(bg,eg,ng);addDust(bg,125);const pos=skyPositions(list),ids=new Set(list.map(n=>n.id));edges.filter(([a,b])=>ids.has(a)&&ids.has(b)).sort((e1,e2)=>((degree[e2[0]]||0)+(degree[e2[1]]||0))-((degree[e1[0]]||0)+(degree[e1[1]]||0))).slice(0,180).forEach(([a,b])=>{const p=pos[a],q=pos[b];eg.append(make('path',{d:`M${p[0]},${p[1]} Q${(p[0]+q[0])/2},${(p[1]+q[1])/2-18} ${q[0]},${q[1]}`,class:`rg-edge ${(degree[a]||0)+(degree[b]||0)>=10?'major':''}`}))});list.forEach(n=>drawNode(ng,n,pos[n.id],{label:n.major||n.sources>=4,minor:!n.major}))}
function renderUniverse(list){clear();const bg=make('g'),eg=make('g'),ng=make('g');svg.append(bg,eg,ng);addDust(bg,95);const centers=[[260,220],[610,190],[980,220],[1420,220],[300,585],[680,570],[1060,570],[1460,580],[560,880],[1190,875]];const groups=Object.fromEntries(GALAXIES.map((g,i)=>[g.id,{...g,center:centers[i],nodes:[]}])) ;list.forEach(n=>(groups[n.galaxy]||groups.knowledge).nodes.push(n));const pos={};Object.values(groups).forEach(g=>{const[cx,cy]=g.center;bg.append(make('circle',{cx,cy,r:128,class:'rg-galaxy-halo'}));bg.append(make('text',{x:cx,y:cy-145,'text-anchor':'middle',class:'rg-galaxy-label'},g.label[lang()]||g.label.en));g.nodes.sort((a,b)=>(b.major-a.major)||(b.sources-a.sources));g.nodes.forEach((n,i)=>{const arm=i%3,step=Math.floor(i/3)+1,a=arm*(Math.PI*2/3)+step*.62,r=24+step*22;pos[n.id]=[cx+Math.cos(a)*r,cy+Math.sin(a)*r*.72]})});const ids=new Set(list.map(n=>n.id));edges.filter(([a,b])=>ids.has(a)&&ids.has(b)).slice(0,220).forEach(([a,b])=>{const p=pos[a],q=pos[b];if(!p||!q)return;eg.append(make('path',{d:`M${p[0]},${p[1]} L${q[0]},${q[1]}`,class:'rg-edge'}))});list.forEach(n=>drawNode(ng,n,pos[n.id],{label:n.major}))}
function renderNeural(list){clear();const bg=make('g'),eg=make('g'),ng=make('g');svg.append(bg,eg,ng);const outline='M900 95 C600 70 315 220 245 470 C190 670 300 875 540 930 C710 970 820 900 900 835 C980 900 1090 970 1260 930 C1500 875 1610 670 1555 470 C1485 220 1200 70 900 95 Z';bg.append(make('path',{d:outline,class:'rg-neural-lobe'}));for(let k=0;k<70;k++){const side=k%2?-1:1,sy=145+(hash('ny'+k)%730),sx=900+side*(60+(hash('nx'+k)%560)),ex=900+side*(120+(hash('ne'+k)%620)),ey=120+(hash('ney'+k)%780);bg.append(make('path',{d:`M900,${sy} C${900+side*130},${sy-50} ${sx},${ey+40} ${ex},${ey}`,class:'rg-neural-path'}))}const pos={};const ordered=[...list].sort((a,b)=>(b.major-a.major)||(b.degree-a.degree));ordered.forEach((n,i)=>{const side=i%2?-1:1,band=Math.floor(i/2),x=900+side*(145+(hash(n.id+'nx')%560)),y=120+(band*47)%770+((hash(n.id+'ny')%70)-35);pos[n.id]=[clamp(x,100,W-100),clamp(y,90,H-90)]});const ids=new Set(list.map(n=>n.id));edges.filter(([a,b])=>ids.has(a)&&ids.has(b)).slice(0,220).forEach(([a,b])=>{const p=pos[a],q=pos[b],mx=(p[0]+q[0])/2;eg.append(make('path',{d:`M${p[0]},${p[1]} Q${mx},${(p[1]+q[1])/2-35} ${q[0]},${q[1]}`,class:'rg-neural-path'}))});list.forEach(n=>drawNode(ng,n,pos[n.id],{label:n.major}))}
// PCB view: the copper nets come exclusively from the research manifest.
// The darker perimeter artwork is electrically isolated and never represents a relation.
// Component packages encode research scale/connectivity, never epistemic certainty.
const PCB_TYPES={
 cpu:{ar:'معالج · بحث مركزي أو واسع',en:'Processor · central or extensive research',nl:'Processor · centraal of uitgebreid onderzoek'},
 ic:{ar:'دارة متكاملة · بحث موسّع',en:'Integrated circuit · major research',nl:'IC · uitgebreid onderzoek'},
 coil:{ar:'ملف حثي · محور روابط متعددة',en:'Inductor · many connections',nl:'Spoel · meerdere verbindingen'},
 transistor:{ar:'ترانزستور · بحث متصل بعدة عقد',en:'Transistor · connected research',nl:'Transistor · verbonden onderzoek'},
 capacitor:{ar:'مكثف · بحث متعدد المصادر',en:'Capacitor · multiple sources',nl:'Condensator · meerdere bronnen'},
 resistor:{ar:'مقاومة · بحث مركّز',en:'Resistor · focused research',nl:'Weerstand · gericht onderzoek'},
 diode:{ar:'ديود · بحث بمصدر مسجل',en:'Diode · recorded source',nl:'Diode · geregistreerde bron'},
 led:{ar:'صمام مضيء · إشارة بحثية مرتبطة',en:'LED · linked research signal',nl:'LED · verbonden onderzoekssignaal'},
 connector:{ar:'موصل · عقدة أولية',en:'Connector · preliminary node',nl:'Connector · voorlopige knoop'}
};
function pcbType(n){
 if(n.degree>=10||n.sources>=24||(n.sources>=18&&n.degree>=5))return 'cpu';
 if(n.major)return 'ic';
 if(n.degree>=4)return 'coil';
 if(n.degree>=3)return 'transistor';
 if(n.sources>=4)return 'capacitor';
 if(n.sources>=2)return 'resistor';
 if(n.sources>=1)return 'diode';
 if(n.degree>=2)return 'transistor';
 if(n.degree===1)return 'led';
 return 'connector';
}
function pcbTypeLabel(n){const p=PCB_TYPES[pcbType(n)];return p[lang()]||p.en}
function pcbTerminal(p,h){
 if(['resistor','diode','coil'].includes(p.component))return [p.x+(h%2?26:-26),p.y-7];
 if(['transistor','capacitor','led','connector'].includes(p.component))return [p.x-18+(h%3-1)*5,p.y+13];
 return [p.x+(h%3-1)*8,p.y+17];
}
function pcbLayout(){
 const banks=[['shaam','journey'],['savior','language'],['knowledge','people'],['memory','jewish'],['science','history']];
 const positions=new Map(),groups=[];
 banks.forEach((pair,c)=>{const cx=172+c*364;pair.forEach((id,bank)=>{
  const g=GALAXIES.find(x=>x.id===id),items=nodes.filter(n=>n.galaxy===id).sort((a,b)=>(b.major-a.major)||(b.degree-a.degree)||(b.sources-a.sources)||a.id.localeCompare(b.id));
  const top=bank?674+[8,38,0,15,57][c]:143+[10,0,17,14,32][c];
  const cols=4,step=72,rowStep=49;
  groups.push({g,cx,top,items});
  items.forEach((n,i)=>{const row=Math.floor(i/cols),col=i%cols,count=Math.min(cols,items.length-row*cols);
   const shift=row%2===0?-5:5;
   positions.set(n.id,{x:cx+(col-(count-1)/2)*step+shift,y:top+row*rowStep,column:c,bank,row,cx,component:pcbType(n)});
  });
 })});return {positions,groups};
}
function pcbChamfer(points,maxCut=12){
 const clean=points.filter((p,i)=>!i||p[0]!==points[i-1][0]||p[1]!==points[i-1][1]);
 if(!clean.length)return '';
 let d='M'+clean[0].join(',');
 for(let i=1;i<clean.length-1;i++){
  const a=clean[i-1],b=clean[i],c=clean[i+1],u=[b[0]-a[0],b[1]-a[1]],v=[c[0]-b[0],c[1]-b[1]],ul=Math.hypot(...u),vl=Math.hypot(...v);
  const cut=Math.min(maxCut,ul/2,vl/2);
  if(!cut||Math.abs(u[0]*v[1]-u[1]*v[0])<0.001){d+=' L'+b.join(',');continue}
  d+=' L'+[+(b[0]-u[0]/ul*cut).toFixed(2),+(b[1]-u[1]/ul*cut).toFixed(2)].join(',');
  d+=' L'+[+(b[0]+v[0]/vl*cut).toFixed(2),+(b[1]+v[1]/vl*cut).toFixed(2)].join(',');
 }return d+' L'+clean[clean.length-1].join(',');
}
function pcbRoute(a,b,p,q){
 const h=hash([a,b].sort().join('|')),lane=(h%15)-7;
 const sameBank=p.column===q.column&&p.bank===q.bank;
 const side=sameBank?(h%2?1:-1):(q.x>=p.x?1:-1);
 const sideQ=sameBank?side:(p.x>=q.x?1:-1);
 const xp=p.cx+side*(151+lane*2.15),xq=q.cx+sideQ*(151+lane*2.15);
 const py=p.y+24+(h%3-1)*3,qy=q.y+24+(h%3-1)*3;
 const [ax,ay]=pcbTerminal(p,h),[bx,by]=pcbTerminal(q,h);
 const bus=p.bank===q.bank?(p.bank?944:88)+lane*3:590+lane*4;
 const points=[[ax,ay],[ax,py],[xp,py]];
 if(!sameBank)points.push([xp,bus],[xq,bus]);
 points.push([xq,qy],[bx,qy],[bx,by]);
 return {d:pcbChamfer(points,10),via:[[ax,ay],[bx,by]],h};
}
function pcbArtwork(bg){
 // Unconnected artwork: edge connector fingers, test points and staggered fan-outs.
 bg.append(make('rect',{x:0,y:0,width:W,height:H,rx:14,class:'pcb-substrate'}));
 bg.append(make('rect',{x:16,y:16,width:W-32,height:H-32,rx:12,class:'pcb-outline'}));
 for(const [x,y] of [[37,37],[W-37,37],[37,H-37],[W-37,H-37]]){
  bg.append(make('circle',{cx:x,cy:y,r:13,class:'pcb-mount'}),make('circle',{cx:x,cy:y,r:6,class:'pcb-hole'}));
 }
 const deco=(points,w=1.5)=>{bg.append(make('path',{d:pcbChamfer(points,12),class:'pcb-etch','stroke-width':w}));const p=points[points.length-1];bg.append(make('circle',{cx:p[0],cy:p[1],r:3.1,class:'pcb-testpoint'}))};
 for(let side of [-1,1]){
  const X=x=>side===1?x:W-x;
  for(let i=0;i<17;i++){
   const y=105+i*12,x=18+i*5.2,end=110+i*8.3;
   deco([[X(0),y],[X(x),y],[X(x),y-44],[X(end),y-44]],i%8===0?3.5:1.35);
  }
  for(let i=0;i<16;i++){
   const y=H-62-i*12,x=25+i*5,end=110+i*11;
   deco([[X(0),y],[X(x),y],[X(x),y-36],[X(end),y-36]],i%7===0?4:1.4);
  }
  for(let i=0;i<16;i++){
   const x=118+i*10,endY=84-(i%5)*8;
   deco([[X(x),0],[X(x),30+i%4*7],[X(x+70),30+i%4*7],[X(x+70),endY]],i%9===0?3.4:1.3);
  }
 }
 for(let c=0;c<5;c++){
  const cx=172+c*364;
  for(let i=0;i<12;i++){
   const x=cx-94+i*16,dy=14+(i%5)*9,ex=x+(i<6?-1:1)*38;
   bg.append(make('rect',{x:x-3,y:H-15,width:6,height:15,rx:1,class:'pcb-finger'}));
   deco([[x,H-15],[x,H-25-dy],[ex,H-25-dy],[ex,H-92-dy]],i%6===0?3:1.25);
  }
 }
}
function drawPcbNode(layer,n,p,onFocus,onBlur){
 const code=lkiFor(n),type=pcbType(n),g=make('g',{class:'rg-node pcb-component pcb-part-'+type+(n.major?' major':'')+(code?'':' pcb-uncoded'),transform:'translate('+p.x+' '+p.y+')',tabindex:'0',role:'link','aria-label':(code?code+' · ':'')+n.title+' · '+pcbTypeLabel(n),'data-component':type,'data-id':n.id,'data-lki':code,'data-title':n.title,'data-href':n.href,'data-confidence':n.confidence,'data-sources':n.sources,'data-links':n.degree});
 const add=(tag,attrs,txt)=>g.append(make(tag,attrs,txt));
 const rect=(x,y,w,h,rx,cls)=>add('rect',{x,y,width:w,height:h,rx,class:cls});
 const circle=(cx,cy,r,cls)=>add('circle',{cx,cy,r,class:cls});
 const line=(x1,y1,x2,y2,cls='pcb-lead')=>add('line',{x1,y1,x2,y2,class:cls});
 const path=(d,cls)=>add('path',{d,class:cls});
 const text=(x,y,cls,t)=>add('text',{x,y,class:cls},t);
 const pin=(x,y,w,h)=>rect(x,y,w,h,.7,'pcb-pin');
 const pad=(x,y)=>circle(x,y,2.4,'pcb-pad');
 const core=(x,y,w,h,rx)=>rect(x,y,w,h,rx,'rg-star-core pcb-core-anchor');
 const horizontalLeads=()=>{line(-26,-7,-15,-7);line(15,-7,26,-7);pad(-26,-7);pad(26,-7)};
 const bottomLeads=(xs)=>{for(const x of xs){line(x,0,x,13);pad(x,13)}};
 let labelX=0,labelY=5.6;
 // One transparent hit area per component; children do not trigger separate pointer events.
 rect(-33,-21,66,42,3,'pcb-hit');
 switch(type){
 case 'cpu':
  for(const x of [-18,-12,-6,0,6,12,18]){pin(x-1.6,-21,3.2,7);pin(x-1.6,14,3.2,7)}
  for(const y of [-10,-5,0,5,10]){pin(-30,y-1.6,7,3.2);pin(23,y-1.6,7,3.2)}
  rect(-24,-15,48,30,3,'rg-star-core pcb-chip pcb-cpu-body');
  rect(-19,-11,38,22,2,'pcb-cpu-inset');
  circle(-18,-10,2.1,'pcb-mark');line(-12,10,12,10,'pcb-cpu-detail');
  break;
 case 'ic':
  for(const x of [-21,-13,-5,5,13,21]){pin(x-1.8,-18,3.6,7);pin(x-1.8,11,3.6,7)}
  rect(-29,-11,58,22,2.5,'rg-star-core pcb-chip pcb-ic-body');
  circle(-24,-6,1.8,'pcb-mark');path('M-3 -11 Q0 -5 3 -11','pcb-ic-notch');
  break;
 case 'transistor':
  labelX=12;labelY=5;
  bottomLeads([-23,-18,-13]);core(-31,-17,26,23,7);
  path('M-31 -6 Q-31 -18 -18 -18 Q-5 -18 -5 -6 L-5 5 L-31 5 Z','pcb-shape pcb-transistor-body');
  line(-28,0,-8,0,'pcb-transistor-seam');circle(-26,-9,1.8,'pcb-mark');
  break;
 case 'capacitor':
  labelX=12;labelY=5;
  bottomLeads([-23,-18,-13]);
  circle(-18,-5,12,'rg-star-core pcb-shape pcb-cap-body');
  path('M-14 -16 Q-6 -13 -6 -5 Q-6 3 -14 6 Z','pcb-cap-band');
  path('M-23 -5 h10 M-18 -10 v10','pcb-cap-score');
  break;
 case 'coil':
  labelY=15;horizontalLeads();core(-20,-17,40,19,3);
  rect(-20,-15,40,16,3,'pcb-shape pcb-coil-body');
  for(const x of [-15,-9,-3,3,9,15])path('M'+x+' -15 q-5 8 0 16','pcb-coil-turn');
  break;
 case 'resistor':
  labelY=15;horizontalLeads();core(-20,-16,40,18,5);
  path('M-20 -13 L-14 -16 H14 L20 -13 V-1 L14 2 H-14 L-20 -1 Z','pcb-shape pcb-resistor-body');
  for(const [x,cls] of [[-11,'pcb-band-dark'],[-4,'pcb-band-gold'],[4,'pcb-band-green'],[12,'pcb-band-dark']])rect(x,-15,3.8,16,.5,cls);
  break;
 case 'diode':
  labelY=15;horizontalLeads();
  rect(-17,-14,34,14,4,'rg-star-core pcb-shape pcb-diode-body');
  rect(8,-13.6,4.2,13,.5,'pcb-diode-band');
  path('M-12 -11 H-6','pcb-diode-sheen');
  break;
 case 'led':
  labelX=12;labelY=5;
  bottomLeads([-23,-18,-13]);
  circle(-18,-5,11,'rg-star-core pcb-shape pcb-led-body');
  circle(-18,-5,6.8,'pcb-led-lens');circle(-21,-9,2.4,'pcb-led-glint');
  path('M-10 -12 L-10 2','pcb-led-flat');
  break;
 default:
  labelX=12;labelY=5;bottomLeads([-23,-18,-13]);core(-31,-14,26,19,2);
  rect(-31,-14,26,19,2,'pcb-shape pcb-connector-body');
  for(const x of [-25,-18,-11]){circle(x,-4,4,'pcb-connector-pad');circle(x,-4,1.8,'pcb-connector-hole')}
 }
 text(labelX,labelY,'pcb-code'+(labelY===15?' pcb-code-below':''),code||n.title.slice(0,5).toUpperCase());
 add('title',{},(code?code+' · ':'')+n.title+' · '+pcbTypeLabel(n));
 g.addEventListener('pointerenter',e=>{onFocus(n.id);showHover(n,e)});
 g.addEventListener('pointermove',e=>placeTip(e,tooltip()));
 g.addEventListener('pointerleave',()=>{onBlur();hideHover()});
 g.addEventListener('focus',()=>onFocus(n.id));g.addEventListener('blur',onBlur);
 bindResearchOpen(g,n);
 layer.append(g);
}
function renderBoard(list){
 clear();const defs=make('defs'),gradient=make('radialGradient',{id:'pcb-substrate-gradient',cx:'48%',cy:'46%',r:'80%'});
 gradient.append(make('stop',{offset:'0%','stop-color':'#112319'}),make('stop',{offset:'62%','stop-color':'#07140e'}),make('stop',{offset:'100%','stop-color':'#050807'}));defs.append(gradient);
 const bg=make('g',{'aria-hidden':'true'}),tr=make('g',{class:'pcb-nets','aria-hidden':'true'}),labels=make('g',{class:'pcb-labels','aria-hidden':'true'}),ng=make('g',{class:'pcb-components'});svg.append(defs,bg,tr,labels,ng);
 pcbArtwork(bg);
 const {positions,groups}=pcbLayout(),ids=new Set(list.map(n=>n.id));
 groups.forEach(({g,cx,top,items})=>{if(!items.some(n=>ids.has(n.id)))return;
  labels.append(make('text',{x:cx,y:top-32,'text-anchor':'middle',class:'pcb-bank-label'},g.label[lang()]||g.label.en));
  labels.append(make('path',{d:'M'+(cx-42)+','+(top-25)+' h84',class:'pcb-silk'}));
 });
 const nets=[],adjacent=new Map();
 edges.forEach(([a,b])=>{if(!ids.has(a)||!ids.has(b))return;const p=positions.get(a),q=positions.get(b);if(!p||!q)return;
  const r=pcbRoute(a,b,p,q),group=make('g',{class:'pcb-net','data-a':a,'data-b':b});
  group.append(make('path',{d:r.d,class:'pcb-trace-shadow','stroke-width':r.h%13===0?8:4.2}),make('path',{d:r.d,class:'pcb-trace','stroke-width':r.h%13===0?4:r.h%5===0?2.45:1.45,stroke:['#79f8cb','#45d7a3','#48b78e','#76d6ae'][r.h%4]}));
  for(const [x,y] of r.via)group.append(make('circle',{cx:x,cy:y,r:2.65,class:'pcb-via'}));
  tr.append(group);nets.push({a,b,group});
  if(!adjacent.has(a))adjacent.set(a,new Set());if(!adjacent.has(b))adjacent.set(b,new Set());adjacent.get(a).add(b);adjacent.get(b).add(a);
 });
 const elements=new Map();const focus=id=>{const neighbors=adjacent.get(id)||new Set();tr.classList.add('pcb-inspecting');ng.classList.add('pcb-inspecting');for(const e of nets)e.group.classList.toggle('pcb-live',e.a===id||e.b===id);for(const [key,el] of elements){el.classList.toggle('pcb-selected',key===id);el.classList.toggle('pcb-linked',neighbors.has(key))}};
 const blur=()=>{tr.classList.remove('pcb-inspecting');ng.classList.remove('pcb-inspecting');for(const e of nets)e.group.classList.remove('pcb-live');for(const el of elements.values())el.classList.remove('pcb-selected','pcb-linked')};
 for(const n of list){const p=positions.get(n.id);if(!p)continue;drawPcbNode(ng,n,p,focus,blur);elements.set(n.id,ng.lastElementChild)}
 // A fine visual differentiation of live relation traces vs non-data PCB artwork.
 labels.append(make('text',{x:W/2,y:H-30,'text-anchor':'middle',class:'pcb-legend'},lang()==='ar'?'المسارات المضيئة: روابط الأبحاث · النقوش الخافتة: زخرفة اللوحة':lang()==='nl'?'Heldere sporen: onderzoeksrelaties · Donkere sporen: printplaatdecoratie':'Bright traces: research links · Muted etching: board artwork'));
}
function render(){const list=filtered();root.classList.remove('view-sky','view-universe','view-neural','view-motherboard');root.classList.add('view-'+mode);viewBtns.forEach(b=>b.classList.toggle('active',b.dataset.researchView===mode));if(mode==='universe')renderUniverse(list);else if(mode==='neural')renderNeural(list);else if(mode==='motherboard')renderBoard(list);else renderSky(list);const stat=root.querySelector('.rg-stat b');if(stat)stat.textContent=String(nodes.length)+'+'}
function normalizeViewControls(){const sw=root.querySelector('.rg-view-switch');const wrap=root.querySelector('.rg-canvas-wrap');if(sw&&wrap&&sw.nextElementSibling!==wrap)wrap.parentNode.insertBefore(sw,wrap);const sym=root.querySelector('.rg-symbolism'),cos=root.querySelector('.rg-cosmic-model'),fam=root.querySelector('.rg-family-grid');[sym,cos,fam].forEach(el=>{if(el)el.style.display='none'})}
function installSlsDomainFilter(){const bar=root.querySelector(".rg-toolbar"),registry=window.LuxDotSLS;if(!bar||!registry||bar.querySelector(".sls-graph-filter"))return;const l=lang(),select=document.createElement("select"),label=l==="ar"?"كل المجالات · SLS":l==="nl"?"Alle domeinen · SLS":"All domains · SLS";select.className="sls-graph-filter";select.setAttribute("aria-label",label);const all=document.createElement("option");all.value="";all.textContent=label;select.append(all);registry.domains.forEach(d=>{const o=document.createElement("option");o.value=d.id;o.textContent=d.labels[l]||d.labels.en;select.append(o)});select.value=slsDomain;select.onchange=()=>{slsDomain=select.value;render()};bar.append(select)}
document.addEventListener("luxdot:sls-ready",()=>{installSlsDomainFilter();if(nodes.length)render()});
function bind(){installSlsDomainFilter();if(search){search.placeholder=lang()==='ar'?'ابحث عن بحث أو شخص أو مكان أو LKI…':'Search research, person, place or LKI…';search.addEventListener('input',()=>{query=search.value.trim().toLowerCase();render()})}confBtns.forEach(b=>b.addEventListener('click',()=>{const c=b.dataset.conf;b.classList.toggle('active');b.classList.contains('active')?activeConf.add(c):activeConf.delete(c);render()}));viewBtns.forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.researchView;localStorage.setItem('luxdot.research.view.v4',mode);render()}));const t=tooltip();t.addEventListener('pointerenter',()=>clearTimeout(hoverTimer));t.addEventListener('pointerleave',dismissHover);document.addEventListener('luxdot:research-clear',()=>{dismissHover();const active=svg.querySelector('.pcb-selected');if(active)active.blur?.();svg.querySelector('.pcb-nets')?.classList.remove('pcb-inspecting');svg.querySelector('.pcb-components')?.classList.remove('pcb-inspecting');svg.querySelectorAll('.pcb-selected,.pcb-linked,.pcb-live').forEach(el=>el.classList.remove('pcb-selected','pcb-linked','pcb-live'))})}
async function boot(){try{normalizeViewControls();const res=await fetch('research-manifest.json?v=20261217lki2',{cache:'no-store'});if(!res.ok)throw new Error(`research-manifest ${res.status}`);build(await res.json());bind();render()}catch(err){console.error('[LuxDot Research Engine v4.16.7]',err);if(detail)detail.innerHTML=`<div class="rg-detail-card"><b>Research graph could not load.</b><p>${esc(err.message)}</p></div>`}}
boot();
})();
