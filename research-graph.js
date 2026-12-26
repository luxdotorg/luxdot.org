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
let clusterFilter=['RE00','GI00','AU00','SS00','SP01','FM09','FL00','ZX00','UO00','HA01','HA10','NA00'].includes(new URLSearchParams(location.search).get('cluster'))?new URLSearchParams(location.search).get('cluster'):'';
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
function galaxyOf(n){if(n.cluster==='NA00')return 'language';if(n.cluster==='HA01'||n.cluster==='HA10')return 'history';if(n.cluster==='ZX00')return 'science';if(n.cluster==='FL00'||n.cluster==='UO00')return 'knowledge';if(n.cluster==='RE00')return 'science';if(n.cluster==='GI00')return 'journey';if(n.cluster==='AU00')return 'history';if(n.cluster==='SS00'||n.cluster==='SP01'||n.cluster==='FM09')return 'knowledge';const z=(n.id+' '+n.title).toLowerCase();return (GALAXIES.find(g=>g.keys.test(z))||GALAXIES[9]).id}
function confOf(r){const c=String(r.confidence||'').toUpperCase();if(/^[A-E]$/.test(c))return c;const s=Number(r.external_sources||0);return s>=12?'A':s>=5?'B':s>=1?'C':'D'}
function build(man){const map=new Map();const canonical=id=>man[id]?.lki_alias_of||id;Object.entries(man||{}).forEach(([id,r])=>{const rid=r.id||id;if(r.lki_alias_of||skipIds.has(rid))return;const n={id:rid,cluster:r.cluster||'',lki:r.lki||'',title:safeTitle(r.title||rid.replace(/\.html$/,'').replace(/[-_]/g,' ')),href:rid,sources:Number(r.external_sources||0),confidence:confOf(r),related:(r.related||[]).filter(x=>x&&x.id&&!skipIds.has(canonical(x.id))&&canonical(x.id)!==rid).map(x=>({...x,id:canonical(x.id)})),review:r.review_status||'',standard:r.standard||'',preview:r.preview||null};n.galaxy=galaxyOf(n);map.set(n.id,n)});for(const n of map.values())for(const rel of n.related){if(!map.has(rel.id)&&/\.html$/i.test(rel.id)){const m={id:rel.id,title:safeTitle(rel.title||rel.id.replace(/\.html$/,'').replace(/[-_]/g,' ')),href:rel.id,sources:0,confidence:'C',related:[],review:'',standard:''};m.galaxy=galaxyOf(m);map.set(m.id,m)}}nodes=[...map.values()];edges=[];degree={};const seen=new Set();for(const n of nodes)for(const rel of n.related){if(!map.has(rel.id))continue;const k=[n.id,rel.id].sort().join('|');if(seen.has(k))continue;seen.add(k);edges.push([n.id,rel.id]);degree[n.id]=(degree[n.id]||0)+1;degree[rel.id]=(degree[rel.id]||0)+1}nodes.forEach(n=>{n.degree=degree[n.id]||0;n.major=n.sources>=8||n.degree>=5||/atlas|galaxy|network|master|matrix/i.test(n.id)})}
const lkiFor=n=>n.lki||window.LuxDotLKI?.codeFor(n.id)||'';
function filtered(){return nodes.filter(n=>(!clusterFilter||n.cluster===clusterFilter)&&(!slsDomain||window.LuxDotSLS?.get(n.id)?.domains.includes(slsDomain))&&activeConf.has(n.confidence)&&(!query||(n.title+' '+n.id+' '+lkiFor(n)).toLowerCase().includes(query)))}
function make(tag,attrs={},text=''){const el=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attrs))el.setAttribute(k,String(v));if(text)el.textContent=text;return el}
let readingDialog=null,readingTrigger=null;
function modalReading(){
 if(readingDialog)return readingDialog;
 const d=document.createElement('dialog');d.id='luxResearchReading';d.setAttribute('aria-labelledby','luxResearchReadingTitle');d.setAttribute('aria-modal','true');
 document.body.append(d);
 d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
 d.addEventListener('close',()=>{if(readingTrigger?.isConnected)readingTrigger.focus();readingTrigger=null});
 readingDialog=d;return d;
}
function showDetail(n,trigger){
 const d=modalReading(),L=lang(),ar=L==='ar',tr=(a,b)=>ar?a:b,p=n.preview||null;
 readingTrigger=trigger;
 const node=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x};
 const localized=(arr,el)=>{if(!Array.isArray(arr))return String(arr||'');const i=ar?0:1;if(!arr[i]&&arr[0]){if(el){el.lang='ar';el.dir='rtl'}return arr[0]}return arr[i]||arr[0]||''};
 const safeLink=(url,label,external=false)=>{const a=node('a','',label);try{const u=new URL(url,location.href);if(external){if(u.protocol!=='https:'&&u.protocol!=='http:')return node('span','',label);a.target='_blank';a.rel='noopener noreferrer'}else{if(u.origin!==location.origin)return node('span','',label);u.searchParams.set('lang',L)}a.href=u.href;return a}catch(e){return node('span','',label)}};
 d.replaceChildren();d.lang=ar?'ar':'en';d.dir=ar?'rtl':'ltr';
 const head=node('header','rr-head'),name=node('div'),code=node('div','rr-code',(lkiFor(n)||'—')+' · '+tr('القراءة التمهيدية','Reading brief')),title=node('h2','');title.id='luxResearchReadingTitle';title.textContent=p?.titles?localized(p.titles,title):n.title;name.append(code,title);const close=node('button','rr-close',tr('إغلاق','Close'));close.type='button';close.setAttribute('aria-label',tr('إغلاق القراءة التمهيدية','Close reading brief'));close.addEventListener('click',()=>d.close());head.append(name,close);d.append(head);
 const body=node('div','rr-body');body.append(node('p','rr-meta',tr('الثقة في الملف: ','Dossier confidence: ')+n.confidence+' · '+tr('المصادر المسجلة: ','Recorded sources: ')+n.sources+' · '+tr('العلاقات: ','Links: ')+n.degree));
 if(p?.status==='expanded-reading'){
  body.append(node('p','rr-note',tr('قراءة تمهيدية موثّقة · آخر تحديث ','Source-based reading brief · updated ')+(p.updated||'')+tr(' · التفاصيل والفرضيات المقابلة في البحث الموسّع.',' · Detailed competing hypotheses are in the expanded research.')));
 }else if(p?.status==='concept-reading'){
  body.append(node('p','rr-note',tr('مراجعة مفاهيمية أولى · ليست دراسة تاريخية كاملة أو نتيجة تجربة.','First conceptual review · not a full historical study or an experimental finding.')));
 }else if(p?.sections?.length){
  body.append(node('p','rr-note',tr('مقتطف من الملف التأسيسي القائم؛ القراءة التمهيدية الموسّعة قيد الإعداد، ولم يُجرَ تحقق جديد لهذا المقتطف.','Excerpt from the existing foundational dossier; the expanded reading brief is pending, and this excerpt has not been newly source-checked.')+(!ar&&p.sections.some(v=>!v.text?.[1])?' Arabic excerpts are shown in their original language.':'')));
 }else{
  body.append(node('p','rr-note',tr('هذا الملف ما زال بانتظار إعداد القراءة التمهيدية الموسّعة. المعلومات التالية من الفهرس، وليست نتائج مستحدثة.','The expanded reading brief is pending. The following metadata is indexed information, not new findings.')));
 }
 if(p?.image?.url&&p.image?.page&&p.image?.licenseUrl){
  const fig=node('figure'),im=node('img');im.src=p.image.url;im.alt=localized(p.image.title,im);im.loading='lazy';im.referrerPolicy='no-referrer';const cap=node('figcaption','',localized(p.image.title)+' · '+p.image.credit+' · ');cap.append(safeLink(p.image.licenseUrl,p.image.license,true),document.createTextNode(' · '),safeLink(p.image.page,tr('مصدر الصورة','Image source'),true));fig.append(im,cap);body.append(fig);
 }
 for(const s of p?.sections||[]){const sec=node('section'),h=node('h3'),t=node('p');h.textContent=localized(s.title,h);t.textContent=localized(s.text,t);sec.append(h,t);body.append(sec)}
 if(!p?.sections?.length){const sec=node('section');sec.append(node('h3','',tr('السجل البحثي','Research record')),node('p','',tr('الحالة المسجلة: ','Recorded status: ')+(n.review||tr('غير محددة','Not recorded'))));
 if(n.related?.length){sec.append(node('h3','',tr('ملفات مرتبطة','Related dossiers')));const list=node('ul');for(const r of n.related.slice(0,6)){const li=node('li');li.append(safeLink(r.id,r.title||r.id));list.append(li)}sec.append(list)}body.append(sec)}
 if(p?.sources?.length){const sec=node('section');sec.append(node('h3','',tr('الأدلة والمصادر الأساسية','Key evidence and sources')));const ul=node('ol');for(const s of p.sources){const li=node('li');li.append(safeLink(s.url,s.label,true));ul.append(li)}sec.append(ul);body.append(sec)}
 d.append(body);const footer=node('footer','rr-footer'),note=node('span','rr-meta',p?.media_count?tr('في البحث الموسع: ','Expanded research: ')+p.media_count.images+tr(' صور · ',' images · ')+p.media_count.videos+tr(' فيديوهات',' videos'):tr('اقرأ الملف الكامل حسب نسخته الحالية','Read the current full dossier'));const link=safeLink(n.href,tr('التوسّع في البحث ↗','Explore the full research ↗'));link.className='rr-full';footer.append(note,link);d.append(footer);body.scrollTop=0;if(!d.open)d.showModal();close.focus();
}
function bindResearchOpen(g,n){
 g.setAttribute('role','button');g.setAttribute('aria-haspopup','dialog');
 const open=e=>{if(!e.isTrusted)return;e.preventDefault();e.stopImmediatePropagation();showDetail(n,g)};
 g.addEventListener('click',open);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')open(e)});
}
function dismissHover(){document.getElementById('luxResearchHover')?.classList.remove('is-open')}
function clear(){dismissHover();svg.innerHTML=''}
function nodeRadius(n){return n.major?12:n.sources>=3?8:6}
function drawNode(layer,n,p,{label=true,minor=false,shape='circle'}={}){const g=make('g',{class:`rg-node ${n.major?'major':''}`,transform:`translate(${p[0]} ${p[1]})`,tabindex:'0',role:'link','aria-label':(lkiFor(n)?lkiFor(n)+' · ':'')+n.title,'data-id':n.id,'data-lki':lkiFor(n),'data-title':n.title,'data-research-href':n.href,'data-confidence':n.confidence,'data-sources':n.sources,'data-links':n.degree});const core=shape==='rect'?make('rect',{x:-30,y:-15,width:60,height:30,rx:6,class:'rg-star-core'}):make('circle',{r:nodeRadius(n),class:'rg-star-core'});g.append(core);if(label)g.append(make('text',{x:0,y:shape==='rect'?27:22,'text-anchor':'middle',class:`rg-node-label ${minor?'minor':''}`},(lkiFor(n)?lkiFor(n)+' · ':'')+(n.title.length>27?n.title.slice(0,25)+'…':n.title)));bindResearchOpen(g,n);layer.append(g)}
function addDust(bg,count=120){for(let i=0;i<count;i++){const x=30+(hash('dx'+i)%(W-60)),y=30+(hash('dy'+i)%(H-60));bg.append(make('circle',{cx:x,cy:y,r:i%11===0?1.4:.55,class:'rg-dust'}))}}
function skyPositions(list){const ordered=[...list].sort((a,b)=>(b.major-a.major)||(b.sources-a.sources)||(b.degree-a.degree)||a.title.localeCompare(b.title));const pos={};ordered.forEach((n,i)=>{const x=90+(hash(n.id+'sx')%(W-180));const diagonal=H*.54+(x-W/2)*.18;const spread=n.major?105:170;const y=clamp(diagonal+(((hash(n.id+'sy')%1000)/1000)-.5)*spread*2,70,H-70);pos[n.id]=[x,y]});return pos}
function renderSky(list){clear();const bg=make('g'),eg=make('g'),ng=make('g');svg.append(bg,eg,ng);addDust(bg,125);const pos=skyPositions(list),ids=new Set(list.map(n=>n.id));edges.filter(([a,b])=>ids.has(a)&&ids.has(b)).sort((e1,e2)=>((degree[e2[0]]||0)+(degree[e2[1]]||0))-((degree[e1[0]]||0)+(degree[e1[1]]||0))).slice(0,180).forEach(([a,b])=>{const p=pos[a],q=pos[b];eg.append(make('path',{d:`M${p[0]},${p[1]} Q${(p[0]+q[0])/2},${(p[1]+q[1])/2-18} ${q[0]},${q[1]}`,class:`rg-edge ${(degree[a]||0)+(degree[b]||0)>=10?'major':''}`}))});list.forEach(n=>drawNode(ng,n,pos[n.id],{label:n.major||n.sources>=4,minor:!n.major}))}
// Cosmic research panorama: a symbolic montage of astronomical scales, not a coordinate map.
const COS_W=1900,COS_H=1150;
const cosWords=(ar,en,nl)=>lang()==='ar'?ar:lang()==='nl'?nl:en;
const COS_ASSETS={
 milky:{url:'https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia10/pia10748/PIA10748.jpg?fit=clip&h=1280&w=1280',page:'https://science.nasa.gov/photojournal/our-milky-way-gets-a-makeover-artist-concept/',credit:'NASA/JPL-Caltech · artist’s concept'},
 orion:{url:'https://science.nasa.gov/wp-content/uploads/2023/04/orion-nebula-xlarge_web-jpg.webp',page:'https://science.nasa.gov/image-detail/orion-nebula-xlarge_web/',credit:'NASA, ESA, M. Robberto (STScI/ESA), Hubble Orion Treasury Project Team'},
 pillars:{url:'https://assets.science.nasa.gov/dynamicimage/assets/science/missions/webb/science/2022/10/STScI-01GGF8H15VZ09MET9HFBRQX4S3.png?fit=clip&h=1280&w=739',page:'https://science.nasa.gov/asset/webb/pillars-of-creation-nircam-image/',credit:'NASA, ESA, CSA, STScI · J. DePasquale, A. Koekemoer, A. Pagan'},
 andromeda:{url:'https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia04/pia04921/PIA04921.jpg?fit=clip&h=1280&w=1280',page:'https://science.nasa.gov/photojournal/andromeda-galaxy/',credit:'NASA/JPL-Caltech · GALEX'},
 triangulum:{url:'https://science.nasa.gov/wp-content/uploads/2023/04/heic1901a-jpg.webp',page:'https://science.nasa.gov/image-detail/the-sharpest-view-ever-of-the-triangulum-galaxy/',credit:'NASA, ESA, M. Durbin, J. Dalcanton, B. F. Williams (UW)'},
 whirlpool:{url:'https://science.nasa.gov/wp-content/uploads/2023/04/hubble_m51-jpg-e1688472875538.webp',page:'https://science.nasa.gov/image-detail/hubble_m51/',credit:'NASA, ESA, S. Beckwith (STScI), Hubble Heritage Team (STScI/AURA)'}
};
const COS_PLANETS=[
 ['mercury','عطارد','Mercury','Mercurius',55,-.77,7,'#a69b83','#4b4a42'],
 ['venus','الزهرة','Venus','Venus',84,-1.7,10,'#f1cb83','#86633d'],
 ['earth','الأرض','Earth','Aarde',118,2.2,12,'#72c6e4','#275192'],
 ['mars','المريخ','Mars','Mars',151,.65,9,'#dc9c67','#783c2b'],
 ['jupiter','المشتري','Jupiter','Jupiter',186,-2.16,22,'#ecd3a2','#9d6f4a'],
 ['saturn','زحل','Saturn','Saturnus',221,1.08,17,'#e3ce9c','#8c7557'],
 ['uranus','أورانوس','Uranus','Uranus',255,-.55,13,'#9bdbd8','#4b7f91'],
 ['neptune','نبتون','Neptune','Neptunus',286,2.84,13,'#7fa9ee','#2a427e']
].map(([id,ar,en,nl,orbit,theta,r,light,dark])=>({id,ar,en,nl,orbit,theta,r,light,dark,x:305+orbit*Math.cos(theta),y:520+orbit*.79*Math.sin(theta),zone:'solar'}));
const COS_ANCHORS=[
 {id:'milky',ar:'درب التبانة',en:'Milky Way',nl:'Melkweg',x:990,y:520,zone:'milky'},
 {id:'orion',ar:'كوكبة الجبّار',en:'Orion',nl:'Orion',x:823,y:262,zone:'milky'},
 {id:'sirius',ar:'الشِّعرى اليمانية',en:'Sirius',nl:'Sirius',x:1033,y:352,zone:'milky'},
 {id:'taurus',ar:'الثور',en:'Taurus',nl:'Stier',x:660,y:140,zone:'milky'},
 {id:'gemini',ar:'التوأمان',en:'Gemini',nl:'Tweelingen',x:1170,y:168,zone:'milky'},
 {id:'leo',ar:'الأسد',en:'Leo',nl:'Leeuw',x:1330,y:373,zone:'milky'},
 {id:'virgo',ar:'العذراء · السِّماك الأعزل',en:'Virgo · Spica',nl:'Maagd · Spica',x:1340,y:505,zone:'milky'},
 {id:'scorpius',ar:'العقرب',en:'Scorpius',nl:'Schorpioen',x:997,y:923,zone:'milky'},
 {id:'summer',ar:'مثلث الصيف',en:'Summer Triangle',nl:'Zomerdriehoek',x:1252,y:635,zone:'milky'},
 {id:'polaris',ar:'النجم القطبي',en:'Polaris',nl:'Poolster',x:965,y:115,zone:'milky'},
 {id:'orionnebula',ar:'سديم الجبّار · M42',en:'Orion Nebula · M42',nl:'Orionnevel · M42',x:750,y:865,zone:'milky'},
 {id:'pillars',ar:'أعمدة الخلق · سديم النسر M16',en:'Pillars of Creation · Eagle Nebula M16',nl:'Zuilen der Schepping · Adelaarsnevel M16',x:1235,y:900,zone:'milky'},
 {id:'andromeda',ar:'المرأة المسلسلة · M31',en:'Andromeda · M31',nl:'Andromeda · M31',x:1662,y:230,zone:'outer'},
 {id:'triangulum',ar:'مجرة المثلث · M33',en:'Triangulum · M33',nl:'Driehoekstelsel · M33',x:1662,y:570,zone:'outer'},
 {id:'whirlpool',ar:'مجرة الدوامة · M51',en:'Whirlpool · M51',nl:'Draaikolkstelsel · M51',x:1662,y:920,zone:'outer'},
 ...COS_PLANETS
];
const cosById=Object.fromEntries(COS_ANCHORS.map(a=>[a.id,a]));
const cosName=a=>a?cosWords(a.ar,a.en,a.nl):'';
const COS_BOUNDS={solar:[28,552,94,1088],milky:[571,1408,94,1095],outer:[1435,1870,95,1090]};
const COS_CONSTELLATIONS=[
 {id:'taurus',label:[645,70],stars:[[606,102,''],[646,138,''],[692,151,'الدبران','Aldebaran','#efb27b'],[716,112,''],[654,96,'']],lines:[[0,1],[1,2],[2,3],[1,4]]},
 {id:'orion',label:[825,139],stars:[[773,187,'منكب الجبّار','Betelgeuse','#f2a270'],[873,181,'الناجذ','Bellatrix','#d4e6ff'],[802,251,''],[823,243,''],[845,235,''],[780,314,''],[890,302,'رِجل الجبّار','Rigel','#b7dbff']],lines:[[0,1],[0,2],[1,4],[2,3],[3,4],[2,5],[4,6],[5,6]]},
 {id:'gemini',label:[1172,69],stars:[[1136,122,'رأس التوأم المقدّم','Castor','#daeaff'],[1196,112,'رأس التوأم المؤخّر','Pollux','#f6d69d'],[1140,173,''],[1190,164,''],[1120,220,''],[1214,220,'']],lines:[[0,2],[2,4],[1,3],[3,5],[2,3]]},
 {id:'leo',label:[1340,289],stars:[[1285,329,''],[1320,313,''],[1350,344,''],[1342,384,'قلب الأسد','Regulus','#c6dfff'],[1380,402,''],[1400,364,'']],lines:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,2]]},
 {id:'scorpius',label:[1000,1032],stars:[[927,868,''],[946,888,''],[977,913,'قلب العقرب','Antares','#f39a70'],[1002,935,''],[1025,971,''],[1062,981,''],[1090,960,''],[1083,938,'']],lines:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7]]},
 {id:'summer',label:[1240,556],stars:[[1180,597,'النسر الواقع','Vega','#dbeaff'],[1337,587,'ذنب الدجاجة','Deneb','#dce9ff'],[1256,698,'النسر الطائر','Altair','#d4e9ff']],lines:[[0,1],[1,2],[2,0]]}
];
const COS_MAJOR_STARS=[
 {x:1033,y:352,ar:'الشِّعرى اليمانية',en:'Sirius',color:'#b8e4ff',size:13},
 {x:965,y:115,ar:'النجم القطبي',en:'Polaris',color:'#ffefc4',size:8},
 {x:1048,y:218,ar:'الشِّعرى الشامية',en:'Procyon',color:'#fff1d2',size:7},
 {x:1340,y:505,ar:'السِّماك الأعزل',en:'Spica',color:'#c7dcff',size:9}
];
let cosmicAssignments=new Map(),cosmicRegion='';
function cosmicExact(n){
 if(n.cluster==='GI00'||n.cluster==='AU00'||n.cluster==='SS00'||n.cluster==='SP01'||n.cluster==='FM09')return 'earth';
 const z=(n.id+' '+n.title).toLowerCase();
 const tests=[['andromeda',/andromeda|\bm31\b|المرأة المسلسلة/],['triangulum',/triangulum|\bm33\b|مجرة المثلث/],['whirlpool',/whirlpool|\bm51\b|مجرة الدوامة/],['pillars',/pillars.of.creation|eagle.nebula|\bm16\b|أعمدة الخلق|سديم النسر/],['orionnebula',/orion.nebula|\bm42\b|سديم الجبّار|سديم الجبار/],['sirius',/\bsirius\b|الشعرى اليمانية/],['polaris',/\bpolaris\b|النجم القطبي/],['orion',/\borion\b|كوكبة الجبار|كوكبة الجبّار/],['milky',/milky.way|درب التبانة/],['earth',/solar.system|النظام الشمسي|المجموعة الشمسية/]];
 return tests.find(([,r])=>r.test(z))?.[0]||'';
}
function cosmicAllocate(){
 const result=new Map(),local=new Set(['shaam','people','journey']),byId=new Map(nodes.map(n=>[n.id,n])),cross={};
 for(const [a,b] of edges){if(byId.get(a)?.galaxy!==byId.get(b)?.galaxy){cross[a]=(cross[a]||0)+1;cross[b]=(cross[b]||0)+1}}
 for(const n of nodes){const exact=cosmicExact(n);if(exact)result.set(n.id,exact)}
 // Extragalactic positions represent broad/cross-domain scope, never a claim of literal location.
 const broad=nodes.filter(n=>!result.has(n.id)&&!local.has(n.galaxy)).sort((a,b)=>{const score=n=>(cross[n.id]||0)*5+(/atlas|galaxy|global|matrix|master|network/i.test(n.id)?6:0)+n.degree;return score(b)-score(a)||b.sources-a.sources||a.id.localeCompare(b.id)});
 const external=['andromeda','triangulum','whirlpool'];broad.slice(0,Math.max(3,Math.round(nodes.length*.12))).forEach((n,i)=>result.set(n.id,external[i%3]));
 const solar=nodes.filter(n=>!result.has(n.id)&&local.has(n.galaxy)).sort((a,b)=>(b.degree-a.degree)||(b.sources-a.sources)||a.id.localeCompare(b.id)),planetIds=COS_PLANETS.map(a=>a.id).filter(k=>k!=='earth');
 solar.forEach((n,i)=>result.set(n.id,i<Math.min(10,Math.ceil(solar.length*.25))?'earth':planetIds[(i-10+planetIds.length*10)%planetIds.length]));
 const groups={savior:['orion','sirius','leo','gemini'],jewish:['taurus','orion','virgo'],history:['scorpius','taurus','leo'],science:['orionnebula','pillars','polaris','summer'],memory:['sirius','polaris','orionnebula'],language:['gemini','summer'],knowledge:['milky','pillars','summer','virgo']},counts={};
 for(const n of [...nodes].sort((a,b)=>(b.degree-a.degree)||(b.sources-a.sources)||a.id.localeCompare(b.id))){if(result.has(n.id))continue;const options=groups[n.galaxy]||['milky'];const i=counts[n.galaxy]||0;result.set(n.id,options[i%options.length]);counts[n.galaxy]=i+1}
 return result;
}
function cosmicLayout(){
 cosmicAssignments=cosmicAllocate();const pos=new Map(),used=[];
 // Reserve astronomical markers and labels; LKI nodes are visually separate from named real stars.
 const reserve=(x,y,w,h)=>used.push({x,y,w,h});
 reserve(305,520,82,86);for(const p of COS_PLANETS)reserve(p.x,p.y+9,Math.max(66,p.r*2+10),p.r*2+31);
 for(const c of COS_CONSTELLATIONS){reserve(c.label[0],c.label[1],116,20);for(const [x,y,ar,en] of c.stars)reserve(x,y+(ar?9:0),ar?100:23,ar?33:23)}
 for(const a of COS_MAJOR_STARS)reserve(a.x,a.y+12,122,42);
 for(const a of COS_ANCHORS.filter(a=>['orionnebula','pillars'].includes(a.id)))reserve(a.x,a.y+145,190,24);
 for(const a of COS_ANCHORS.filter(a=>a.zone==='outer'))reserve(a.x,a.y-132,210,25);
 reserve(290,48,350,29);reserve(995,48,420,29);reserve(1650,48,350,29);
 const labelW=48,labelH=32;
 const fits=(x,y,b)=>x>=b[0]+labelW/2&&x<=b[1]-labelW/2&&y>=b[2]+labelH/2&&y<=b[3]-labelH/2&&!used.some(u=>Math.abs(u.x-x)<(u.w+labelW)/2+3&&Math.abs(u.y-y)<(u.h+labelH)/2+3);
 const ordered=[...nodes].sort((a,b)=>(b.major-a.major)||(b.degree-a.degree)||(b.sources-a.sources)||a.id.localeCompare(b.id));
 for(const n of ordered){
  const a=cosById[cosmicAssignments.get(n.id)]||cosById.milky,b=COS_BOUNDS[a.zone];let p=null;const offset=(hash(n.id)%628)/100;
  for(let i=0;i<650;i++){const radius=30+Math.sqrt(i)*17,theta=i*2.39996323+offset,x=a.x+Math.cos(theta)*radius,y=a.y+Math.sin(theta)*radius*.84;if(fits(x,y,b)){p={x,y};break}}
  if(!p)for(let y=b[2]+20;y<b[3]-20&&!p;y+=36){for(let x=b[0]+27;x<b[1]-25;x+=53)if(fits(x,y,b)){p={x,y};break}}
  if(!p){const i=pos.size;p={x:b[0]+26+(i%Math.max(1,Math.floor((b[1]-b[0]-52)/52)))*52,y:b[2]+20+Math.floor(i/10)*36}}
  const point={...p,object:a.id,zone:a.zone};pos.set(n.id,point);reserve(p.x,p.y,labelW,labelH);
 }
 return pos;
}
function cosmicPhoto(defs,bg,key,cx,cy,w,h,opacity=.8,fit='slice'){
 const id='cos-mask-'+key,gradient=make('radialGradient',{id:id+'-fade'});
 gradient.append(make('stop',{offset:'0%','stop-color':'white'}),make('stop',{offset:'60%','stop-color':'white'}),make('stop',{offset:'100%','stop-color':'black'}));defs.append(gradient);
 const mask=make('mask',{id,x:cx-w/2,y:cy-h/2,width:w,height:h,maskUnits:'userSpaceOnUse'});mask.append(make('rect',{x:cx-w/2,y:cy-h/2,width:w,height:h,fill:'url(#'+id+'-fade)'}));defs.append(mask);
 bg.append(make('image',{x:cx-w/2,y:cy-h/2,width:w,height:h,href:COS_ASSETS[key].url,preserveAspectRatio:'xMidYMid '+fit,mask:'url(#'+id+')',opacity,class:'cos-photo','data-cos-image':key}));
}
function cosmicGlow(defs,id,stops){const g=make('radialGradient',{id});for(const [offset,color,opacity] of stops)g.append(make('stop',{offset,'stop-color':color,'stop-opacity':opacity}));defs.append(g)}
function drawCosmos(defs,bg){
 const path=(d,cls,attrs={})=>bg.append(make('path',{d,class:cls,...attrs}));
 const label=(x,y,txt,cls='cos-label')=>bg.append(make('text',{x,y,class:cls,'text-anchor':'middle'},txt));
 cosmicGlow(defs,'cos-space', [['0%','#142922',1],['56%','#0c1820',1],['100%','#020509',1]]);
 cosmicGlow(defs,'cos-star-halo',[['0%','#e0faff',.9],['20%','#99d4ff',.4],['100%','#75baff',0]]);
 cosmicGlow(defs,'cos-mw-fallback',[['0%','#f4e3b2',.55],['14%','#b5bbd8',.22],['55%','#5067a1',.12],['100%','#5067a1',0]]);
 cosmicGlow(defs,'cos-nebula-fallback',[['0%','#d19b78',.32],['40%','#88609d',.25],['100%','#344454',0]]);
 cosmicGlow(defs,'cos-sun',[['0%','#fffbce',1],['40%','#ffd57e',1],['75%','#e89d45',1],['100%','#d46e32',1]]);
 cosmicGlow(defs,'cos-sun-halo',[['0%','#f2be6d',.75],['50%','#e59b3c',.16],['100%','#e59b3c',0]]);
 bg.append(make('rect',{width:COS_W,height:COS_H,fill:'url(#cos-space)'}));
 // Subtle full-scene stellar field and vector fallbacks if image hosts are unavailable.
 for(let i=0;i<860;i++){const x=hash('cx'+i)%COS_W,y=hash('cy'+i)%COS_H,r=i%43===0?2:i%9===0?1.1:.48;bg.append(make('circle',{cx:x,cy:y,r,fill:i%4===0?'#d9bba1':'#c6dced',opacity:.1+(hash('co'+i)%42)/100,class:'cos-dust'}))}
 bg.append(make('ellipse',{cx:995,cy:555,rx:560,ry:468,fill:'url(#cos-mw-fallback)'}));
 for(let arm=0;arm<2;arm++)for(let i=0;i<330;i++){const t=i/330*7.8,r=38+t*61,angle=t+arm*Math.PI,spread=(hash('cs'+arm+i)%75)-37,x=995+(r+spread)*Math.cos(angle),y=555+(r+spread)*Math.sin(angle)*.76;bg.append(make('circle',{cx:x,cy:y,r:i%7===0?1.7:.8,fill:i%3===0?'#dfd0a6':'#b0c9eb',opacity:.16+(hash('cp'+i)%42)/100,class:'cos-dust'}))}
 cosmicPhoto(defs,bg,'milky',985,545,1030,1040,.68,'meet');
 for(const [key,cx,cy,w,h,opacity,fit] of [['orion',745,858,365,345,.82,'slice'],['pillars',1240,878,300,390,.92,'slice'],['andromeda',1662,230,470,260,.92,'meet'],['triangulum',1662,570,410,330,.87,'slice'],['whirlpool',1662,915,345,345,.9,'slice']]){
  bg.append(make('ellipse',{cx,cy,rx:w*.55,ry:h*.52,fill:'url(#'+(key==='orion'||key==='pillars'?'cos-nebula-fallback':'cos-mw-fallback')+')'}));cosmicPhoto(defs,bg,key,cx,cy,w,h,opacity,fit);
 }
 // Scale regions are deliberately juxtaposed, separated by soft guides rather than hard panels.
 path('M565 102 V1095','cos-scale-guide');path('M1422 102 V1095','cos-scale-guide');
 label(300,48,cosWords('المجموعة الشمسية','Solar system','Zonnestelsel'),'cos-region-title');
 label(990,48,cosWords('درب التبانة','Milky Way','Melkweg'),'cos-region-title');
 label(1655,48,cosWords('خارج درب التبانة','Beyond the Milky Way','Buiten de Melkweg'),'cos-region-title');
 // Recognizable eight-planet orbital diagram, with illustrative sizes/distances.
 for(const p of COS_PLANETS)bg.append(make('ellipse',{cx:305,cy:520,rx:p.orbit,ry:p.orbit*.79,class:'cos-orbit'}));
 bg.append(make('circle',{cx:305,cy:520,r:64,fill:'url(#cos-sun-halo)'}),make('circle',{cx:305,cy:520,r:30,fill:'url(#cos-sun)',class:'cos-sun-disc'}));
 for(let k=0;k<16;k++){const a=k*Math.PI/8;path('M'+(305+34*Math.cos(a))+','+(520+34*Math.sin(a))+' L'+(305+40*Math.cos(a))+','+(520+40*Math.sin(a)),'cos-sun-ray')}
 label(305,565,cosWords('الشمس','Sun','Zon'),'cos-object-name');
 for(const p of COS_PLANETS){
  const grad='cos-planet-'+p.id,rg=make('radialGradient',{id:grad,cx:'34%',cy:'26%',r:'80%'});rg.append(make('stop',{offset:'0%','stop-color':p.light}),make('stop',{offset:'100%','stop-color':p.dark}));defs.append(rg);
  if(p.id==='saturn')bg.append(make('ellipse',{cx:p.x,cy:p.y,rx:30,ry:9,transform:'rotate(-23 '+p.x+' '+p.y+')',class:'cos-saturn-ring'}));
  bg.append(make('circle',{cx:p.x,cy:p.y,r:p.r,fill:'url(#'+grad+')',class:'cos-planet-disc','data-planet':p.id}));
  if(p.id==='earth'){path('M'+(p.x-8)+' '+(p.y-5)+' q4 -4 9 0 l-2 4 -5 1 -2 5 -4 -3 Z','cos-earth-land');path('M'+(p.x+4)+' '+(p.y-7)+' l5 2 0 6 -4 -2 -2 -4 Z','cos-earth-land')}
  if(p.id==='jupiter'){for(const off of [-11,-4,4,10])path('M'+(p.x-17)+' '+(p.y+off)+' Q'+p.x+' '+(p.y+off+3)+' '+(p.x+17)+' '+(p.y+off),'cos-jupiter-band');bg.append(make('ellipse',{cx:p.x+9,cy:p.y+6,rx:5,ry:2.5,fill:'#b66b4d',opacity:.85}))}
  if(p.id==='saturn')path('M'+(p.x-29)+' '+(p.y+10)+' Q'+p.x+' '+(p.y+4)+' '+(p.x+26)+' '+(p.y-12),'cos-saturn-front');
  label(p.x,p.y+p.r+16,cosName(p),'cos-object-name');
 }
 // Named stars and traditional constellation line art, kept separate from research-relation edges.
 const star=(x,y,color,size,ar='',en='')=>{
  bg.append(make('circle',{cx:x,cy:y,r:size*2.9,fill:'url(#cos-star-halo)',opacity:.78}),make('circle',{cx:x,cy:y,r:Math.max(2.4,size*.35),fill:color,class:'cos-real-star'}));
  path('M'+(x-size)+' '+y+' H'+(x+size)+' M'+x+' '+(y-size)+' V'+(y+size),'cos-star-ray',{stroke:color});
  if(ar)label(x,y+size+12,cosWords(ar,en,en),'cos-star-name');
 };
 for(const c of COS_CONSTELLATIONS){
  for(const [a,b] of c.lines){const p=c.stars[a],q=c.stars[b];path('M'+p[0]+' '+p[1]+' L'+q[0]+' '+q[1],'cos-constellation-line')}
  for(const [x,y,ar,en,color] of c.stars)star(x,y,color||'#dceaff',ar?7:4,ar,en);
  label(c.label[0],c.label[1],cosName(cosById[c.id]),'cos-constellation-name');
 }
 for(const a of COS_MAJOR_STARS)star(a.x,a.y,a.color,a.size,a.ar,a.en);
 path('M773 187 L1048 218 L1033 352 Z','cos-winter-triangle');
 label(750,1005,cosName(cosById.orionnebula),'cos-nebula-label');
 label(1235,1060,cosName(cosById.pillars),'cos-nebula-label');
 for(const a of COS_ANCHORS.filter(a=>a.zone==='outer'))label(a.x,a.y-132,cosName(a),'cos-galaxy-name');
 label(950,1120,cosWords('مشهد رمزي متعدد المقاييس · الأجسام الفلكية حقيقية، ومواضع الأبحاث استعارة معرفية · الخطوط المضيئة روابط الأبحاث','Symbolic multi-scale panorama · real celestial objects, metaphorical research placements · illuminated lines are research links','Symbolisch panorama op meerdere schalen · echte hemelobjecten, metaforische onderzoekslocaties · lichtlijnen zijn onderzoeksrelaties'),'cos-legend');
}
function drawCosmicNode(layer,n,p,onFocus,onBlur){
 const code=lkiFor(n),r=n.degree>=8||n.sources>=20?7.2:n.major?5.8:4.7,g=make('g',{class:'rg-node cos-node'+(n.major?' cos-major':'')+(code?'':' cos-uncoded'),transform:'translate('+p.x+' '+p.y+')',tabindex:'0',role:'link','aria-label':(code?code+' · ':'')+n.title,'data-id':n.id,'data-lki':code,'data-title':n.title,'data-research-href':n.href,'data-confidence':n.confidence,'data-sources':n.sources,'data-links':n.degree,'data-cosmic-object':p.object,'data-cosmic-zone':p.zone});
 g.append(make('rect',{x:-23,y:-17,width:46,height:34,rx:7,class:'cos-hit'}));
 g.append(make('circle',{r:r+6,class:'cos-node-halo'}),make('circle',{r,class:'rg-star-core cos-node-core'}),make('circle',{r:Math.max(1.7,r*.35),class:'cos-node-center'}));
 if(n.major)g.append(make('path',{d:'M'+(-r-3)+' 0 H'+(r+3)+' M0 '+(-r-3)+' V'+(r+3),class:'cos-node-ray'}));
 g.append(make('text',{x:0,y:r+12.5,class:'cos-node-code'},code||n.title.slice(0,5).toUpperCase()),make('title',{},(code?code+' · ':'')+n.title+' · '+cosName(cosById[p.object])));
 g.addEventListener('pointerenter',()=>onFocus(n.id));g.addEventListener('pointerleave',onBlur);g.addEventListener('focus',()=>onFocus(n.id));g.addEventListener('blur',onBlur);bindResearchOpen(g,n);layer.append(g);
}
function renderUniverse(list){
 clear();svg.setAttribute('viewBox','0 0 '+COS_W+' '+COS_H);
 const defs=make('defs'),bg=make('g',{class:'cos-art','aria-hidden':'true'}),eg=make('g',{class:'cos-links','aria-hidden':'true'}),ng=make('g',{class:'cos-nodes'});svg.append(defs,bg,eg,ng);
 drawCosmos(defs,bg);const pos=cosmicLayout();const visible=list.filter(n=>!cosmicRegion||pos.get(n.id)?.zone===cosmicRegion),ids=new Set(visible.map(n=>n.id)),nets=[],adjacent=new Map();
 for(const [a,b] of edges){if(!ids.has(a)||!ids.has(b))continue;const p=pos.get(a),q=pos.get(b);if(!p||!q)continue;const bend=clamp(Math.abs(p.x-q.x)*.16+24,24,120),sign=hash(a+b)%2?1:-1;const d='M'+p.x+','+p.y+' Q'+((p.x+q.x)/2)+','+((p.y+q.y)/2+sign*bend)+' '+q.x+','+q.y;
  const g=make('g',{class:'cos-net','data-a':a,'data-b':b});g.append(make('path',{d,class:'cos-edge'}));eg.append(g);nets.push({a,b,g});
  if(!adjacent.has(a))adjacent.set(a,new Set());if(!adjacent.has(b))adjacent.set(b,new Set());adjacent.get(a).add(b);adjacent.get(b).add(a);
 }
 const elements=new Map(),focus=id=>{const neighbors=adjacent.get(id)||new Set();eg.classList.add('cos-inspecting');ng.classList.add('cos-inspecting');for(const e of nets)e.g.classList.toggle('cos-live',e.a===id||e.b===id);for(const [key,el] of elements){el.classList.toggle('cos-selected',key===id);el.classList.toggle('cos-linked',neighbors.has(key))}};
 const blur=()=>{eg.classList.remove('cos-inspecting');ng.classList.remove('cos-inspecting');for(const e of nets)e.g.classList.remove('cos-live');for(const e of elements.values())e.classList.remove('cos-selected','cos-linked')};
 for(const n of visible){const p=pos.get(n.id);if(!p)continue;drawCosmicNode(ng,n,p,focus,blur);elements.set(n.id,ng.lastElementChild)}
}
function installCosmicControls(){
 const host=root.querySelector('.rg-toolbar');if(!host||host.querySelector('.cos-region-filter'))return;
 const select=document.createElement('select');select.className='cos-region-filter';select.setAttribute('aria-label',cosWords('المنطقة الكونية','Cosmic region','Kosmische regio'));
 for(const [value,title] of [['',cosWords('كل الكون','Whole cosmos','Hele kosmos')],['solar',cosWords('المجموعة الشمسية','Solar system','Zonnestelsel')],['milky',cosWords('درب التبانة','Milky Way','Melkweg')],['outer',cosWords('المجرات الخارجية','Other galaxies','Andere sterrenstelsels')]]){const option=document.createElement('option');option.value=value;option.textContent=title;select.append(option)}
 select.value=cosmicRegion;select.addEventListener('change',()=>{cosmicRegion=select.value;render()});host.append(select);
 const wrap=root.querySelector('.rg-canvas-wrap');if(!wrap)return;
 const credits=document.createElement('details');credits.className='cos-image-credits';const summary=document.createElement('summary');summary.textContent=cosWords('مصادر الصور الفلكية · ناسا','Astronomical image credits · NASA','Astronomische beeldbronnen · NASA');credits.append(summary);
 const list=document.createElement('ul');for(const [k,a] of Object.entries(COS_ASSETS)){const li=document.createElement('li'),link=document.createElement('a');link.href=a.page;link.target='_blank';link.rel='noopener noreferrer';link.textContent=cosName(cosById[k==='orion'?'orionnebula':k]);li.append(link,document.createTextNode(' — '+a.credit));list.append(li)}credits.append(list);wrap.after(credits);
}

// Human nervous system research lens. Anatomy is illustrative; only manifest edges are research relations.
const NEURAL_W=1600,NEURAL_H=1700;
let neuralDetail=false;
const neuralWords=(ar,en,nl)=>lang()==='ar'?ar:lang()==='nl'?nl:en;
function neuralLayout(){
 const positions=new Map(),total=nodes.length;
 const quotas=[22,16,14,14,21,21,19,19],counts=quotas.map(n=>Math.floor(n*total/146));
 let remainder=total-counts.reduce((a,b)=>a+b,0);[0,1,4,5,6,7,2,3].forEach(i=>{if(remainder>0){counts[i]++;remainder--}});
 const slots=[];
 const put=(x,y,region,side=0)=>slots.push({x,y,region,side});
 // Centrality determines proximity to the brain and spinal cord; peripheral allocation is stable by domain.
 const ordered=[...nodes].sort((a,b)=>(b.degree-a.degree)||(b.sources-a.sources)||(b.major-a.major)||a.id.localeCompare(b.id));
 const centralCount=counts[0]+counts[1];
 const peripheral=ordered.slice(centralCount).sort((a,b)=>a.galaxy.localeCompare(b.galaxy)||(b.degree-a.degree)||(b.sources-a.sources)||a.id.localeCompare(b.id));
 const sequence=[...ordered.slice(0,centralCount),...peripheral];
 const brainCount=counts[0],brainRows=Math.max(5,Math.ceil(brainCount/5)),widths=Array.from({length:brainRows},()=>Math.floor(brainCount/brainRows));
 const priority=Array.from({length:brainRows},(_,i)=>i).sort((a,b)=>Math.abs(a-(brainRows-1)/2)-Math.abs(b-(brainRows-1)/2));
 for(let i=0;i<brainCount%brainRows;i++)widths[priority[i]]++;
 widths.forEach((cols,r)=>{for(let c=0;c<cols;c++){const x=800+(c-(cols-1)/2)*45+(r%2?2:-2),y=100+r*160/Math.max(1,brainRows-1);put(x,y,'brain')}});
 const paired=(count,region,side,point)=>{const rows=Math.ceil(count/2);for(let i=0;i<count;i++){const r=Math.floor(i/2),lane=i%2?-1:1,t=rows===1?.5:r/(rows-1),[x,y]=point(t,lane);put(x,y,region,side)}};
 paired(counts[1],'spine',0,(t,lane)=>[800+lane*24,355+t*505]);
 for(const [side,index] of [[-1,2],[1,3]])paired(counts[index],'torso',side,(t,lane)=>[800+side*(104+lane*29+12*Math.sin(t*Math.PI)),420+t*390]);
 for(const [side,index] of [[-1,4],[1,5]])paired(counts[index],'arm',side,(t,lane)=>[800+side*(220+t*400+lane*23),420+t*540-lane*15]);
 for(const [side,index] of [[-1,6],[1,7]])paired(counts[index],'leg',side,(t,lane)=>[800+side*(100+t*86+lane*25),965+t*565]);
 const scale=Math.min(1,Math.sqrt(146/Math.max(146,total)));
 sequence.forEach((n,i)=>{if(slots[i])positions.set(n.id,{...slots[i],scale})});
 return positions;
}
function neuralAnatomy(bg){
 const path=(d,cls,attrs={})=>bg.append(make('path',{d,class:cls,...attrs}));
 const leftHead='M800 47 C728 43 676 88 668 155 C660 216 684 272 732 303 L730 343 C704 352 685 360 664 365';
 const leftTorso='M664 365 C623 376 609 401 625 451 C650 505 653 548 650 604 C644 673 626 732 638 805 C646 865 682 907 735 944 C764 964 786 984 800 999';
 const leftArm='M664 365 C610 349 568 374 530 422 C475 491 425 560 373 630 C320 700 267 770 220 839 L165 914 C149 938 145 961 151 985 L128 1032 Q123 1044 132 1048 Q140 1052 147 1040 L163 1014 L148 1058 Q145 1072 155 1074 Q165 1075 169 1064 L182 1027 L175 1071 Q174 1084 184 1086 Q196 1086 198 1072 L205 1028 L208 1063 Q211 1076 220 1073 Q229 1070 228 1056 L225 1011 L242 1030 Q253 1039 259 1031 Q265 1023 255 1012 L228 977 C227 954 222 937 238 915 L294 848 C347 783 400 719 453 650 C507 581 558 514 606 450 C624 425 641 412 666 410';
 const leftLeg='M737 908 C684 906 657 932 642 994 C624 1072 610 1147 604 1222 C598 1293 585 1370 569 1447 C558 1503 552 1543 548 1580 C531 1599 506 1615 490 1631 Q476 1651 499 1660 L616 1660 Q646 1654 650 1636 L644 1597 C663 1525 681 1450 696 1376 C713 1291 728 1216 742 1137 C756 1070 774 1027 800 999';
 const half=make('g'),mirror=make('g',{transform:'translate(1600 0) scale(-1 1)'});
 for(const g of [half,mirror]){
  g.append(make('path',{d:leftHead+leftTorso.slice(leftTorso.indexOf(' C'))+' L800 47 Z',class:'nn-body-fill'}));
  g.append(make('path',{d:leftHead+leftTorso.slice(leftTorso.indexOf(' C')),class:'nn-body-outline'}));
  for(const d of [leftArm,leftLeg]){g.append(make('path',{d:d+' Z',class:'nn-body-fill'}),make('path',{d,class:'nn-body-outline'}))}
 }
 bg.append(half,mirror);
 // Cerebral hemispheres, the brainstem, spinal cord and peripheral trunks.
 const lobes='M793 83 C752 61 711 90 700 123 C680 144 685 173 696 191 C682 218 706 244 731 249 C747 273 779 267 795 247 Z';
 path(lobes,'nn-brain');path(lobes,'nn-brain',{transform:'translate(1600 0) scale(-1 1)'});
 const gyri=['M789 103 C766 91 737 99 732 119 S710 138 707 152','M791 127 C767 117 758 132 742 146 S718 144 711 163','M790 158 C772 150 759 164 746 175 S709 174 701 190','M789 184 C755 172 750 197 727 205 S715 221 737 235','M789 211 C763 198 762 232 741 244','M750 108 C759 123 747 132 728 132','M776 146 C779 169 755 180 762 201','M776 224 C778 239 768 252 751 256'];
 for(const d of gyri){path(d,'nn-gyrus');path(d,'nn-gyrus',{transform:'translate(1600 0) scale(-1 1)'})}
 path('M800 86 C793 146 807 198 800 250 L800 300','nn-midline');
 path('M783 247 C781 273 792 292 788 315 L790 884 C790 920 774 951 754 977 L800 935 L846 977 C826 951 810 920 810 884 L812 315 C808 292 819 273 817 247 Z','nn-cord-fill');
 path('M800 254 C793 293 801 324 800 351 L800 885 Q800 923 800 941','nn-spinal');
 for(let i=0;i<15;i++){const y=365+i*38;path('M792 '+y+' Q800 '+(y+5)+' 808 '+y,'nn-vertebra')}
 for(const side of [-1,1]){
  const X=x=>side===-1?x:1600-x;
  const mirrorAttrs=side===-1?{}:{transform:'translate(1600 0) scale(-1 1)'};
  const arm='M798 327 C749 348 683 363 624 397 C558 438 514 501 471 559 C420 629 367 700 315 769 C263 836 220 898 188 956 L190 1000';
  path(arm,'nn-trunk',mirrorAttrs);
  const a2='M795 348 C739 368 675 379 618 412 C557 456 520 520 473 580 C417 649 365 720 315 786 C262 856 226 914 204 960 L213 1003';
  const a3='M796 370 C741 390 677 394 634 425 C583 456 537 530 489 590 C433 664 390 725 337 791 C285 857 249 920 221 968';
  path(a2,'nn-secondary',mirrorAttrs);path(a3,'nn-secondary',mirrorAttrs);
  // Fine peripheral nerve branches, following the arm and hand rather than a rectangular grid.
  for(let i=0;i<10;i++){const t=i/9,y=430+t*510,x=588-t*390;
   for(const a of [-1,1]){const xx=x+a*(36-8*t),yy=y+a*20+33;path('M'+X(x)+' '+y+' Q'+X(x+a*11)+' '+(y+20)+' '+X(xx)+' '+yy,'nn-fiber');path('M'+X(xx)+' '+yy+' q'+(-side*a*7)+' 12 '+(-side*a*14)+' 23','nn-fiber-fine')}
  }
  for(const [x,y] of [[132,1042],[157,1064],[185,1073],[219,1060],[251,1026]])path('M'+X(200)+' 958 Q'+X((200+x)/2)+' 1000 '+X(x)+' '+y,'nn-finger');
  // Thoracic and lumbar nerve roots.
  for(let i=0;i<13;i++){const y=386+i*39,w=116+30*Math.sin(i/12*Math.PI),ex=800-w,ey=y+25+8*Math.sin(i*.8);
   path('M800 '+y+' C'+X(764)+' '+(y-3)+' '+X(735)+' '+(y+4)+' '+X(ex)+' '+ey,'nn-root');
   path('M'+X(750)+' '+(y+4)+' Q'+X(716)+' '+(y+25)+' '+X(ex+12)+' '+(ey+28),'nn-fiber');
   path('M'+X(ex+22)+' '+(ey-1)+' q'+(-side*13)+' -6 '+(-side*27)+' -9','nn-fiber-fine');
  }
  const leg='M800 870 C777 906 725 940 708 986 C680 1070 665 1165 650 1248 C635 1341 620 1430 600 1520 C592 1556 584 1582 570 1605';
  path(leg,'nn-trunk',mirrorAttrs);
  path('M797 892 C762 925 744 947 735 992 C714 1077 700 1167 681 1255 C663 1347 650 1453 625 1533 L608 1626','nn-secondary',mirrorAttrs);
  path('M784 914 C747 942 710 961 685 1005 C661 1085 645 1172 632 1250 C613 1350 600 1441 580 1521 L567 1619','nn-secondary',mirrorAttrs);
  for(let i=0;i<11;i++){const t=i/10,y=974+t*570,x=700-t*91;for(const a of [-1,1]){
   const ex=x+a*(34-5*t),ey=y+34;path('M'+X(x)+' '+y+' Q'+X(x+a*15)+' '+(y+20)+' '+X(ex)+' '+ey,'nn-fiber');
   path('M'+X(ex)+' '+ey+' Q'+X(ex+a*7)+' '+(ey+10)+' '+X(ex+a*10)+' '+(ey+24),'nn-fiber-fine');
  }}
  for(const [x,y] of [[506,1640],[530,1643],[553,1645],[579,1643],[609,1637]])path('M'+X(585)+' 1600 Q'+X((585+x)/2)+' 1620 '+X(x)+' '+y,'nn-finger');
  path('M800 885 C'+X(772)+' 900 '+X(755)+' 912 '+X(733)+' 942','nn-root');
 }
 // Minimal labels describe only the illustrative anatomy, not a medical atlas.
 const callout=(x,y,d,txt)=>{path(d,'nn-callout-line');bg.append(make('text',{x,y,class:'nn-callout','text-anchor':'middle'},txt))};
 callout(485,110,'M558 115 Q610 115 670 135',neuralWords('الدماغ','Brain','Hersenen'));
 callout(1115,365,'M1040 370 Q930 358 817 350',neuralWords('الحبل الشوكي','Spinal cord','Ruggenmerg'));
 callout(1390,1120,'M1390 1098 Q1402 1065 1420 1020',neuralWords('الأعصاب الطرفية','Peripheral nerves','Perifere zenuwen'));
}
function neuralWaypoints(p){
 switch(p.region){
  case 'brain':return [[800,293],[800,345]];
  case 'spine':return [[800,p.y]];
  case 'torso':return [[800+p.side*48,p.y+5],[800,p.y]];
  case 'arm':return [[800+p.side*220,420],[800+p.side*140,375],[800,352]];
  case 'leg':return [[800+p.side*95,960],[800,885]];
  default:return [[800,p.y]];
 }
}
function neuralCurve(points){
 if(points.length<2)return '';
 let d='M'+points[0].join(',');
 for(let i=0;i<points.length-1;i++){
  const p0=points[Math.max(0,i-1)],p1=points[i],p2=points[i+1],p3=points[Math.min(points.length-1,i+2)];
  const c1=[p1[0]+(p2[0]-p0[0])/7,p1[1]+(p2[1]-p0[1])/7],c2=[p2[0]-(p3[0]-p1[0])/7,p2[1]-(p3[1]-p1[1])/7];
  d+=' C'+c1.map(x=>Math.round(x)).join(',')+' '+c2.map(x=>Math.round(x)).join(',')+' '+p2.map(x=>Math.round(x)).join(',');
 }return d;
}
function neuralRoute(a,b){
 if(a.region===b.region&&a.side===b.side){const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;return neuralCurve([[a.x,a.y],[mx+((a.x-b.x)*.13),my-12],[b.x,b.y]])}
 const start=neuralWaypoints(a),end=neuralWaypoints(b);return neuralCurve([[a.x,a.y],...start,...end.reverse(),[b.x,b.y]]);
}
function drawNeuralCell(layer,n,p,onFocus,onBlur){
 const code=lkiFor(n),r=n.degree>=8||n.sources>=20?8.6:n.major?7.1:5.7,rot=hash(n.id)%57;
 const g=make('g',{class:'rg-node nn-cell'+(n.major?' nn-major':'')+(code?'':' nn-uncoded'),transform:'translate('+p.x+' '+p.y+') scale('+p.scale+')',tabindex:'0',role:'link','aria-label':(code?code+' · ':'')+n.title,'data-id':n.id,'data-lki':code,'data-title':n.title,'data-research-href':n.href,'data-confidence':n.confidence,'data-sources':n.sources,'data-links':n.degree,'data-neural-region':p.region});
 g.append(make('rect',{x:-21,y:-18,width:42,height:40,rx:9,class:'nn-hit'}));
 const branches=make('g',{class:'nn-dendrites',transform:'rotate('+rot+')'});
 for(let i=0;i<6;i++){
  const a=i/6*Math.PI*2,len=r+8+(hash(n.id+i)%4),x=Math.cos(a)*len,y=Math.sin(a)*len,x1=Math.cos(a)*(r+2),y1=Math.sin(a)*(r+2);
  const end1=[x+5*Math.cos(a+.48),y+5*Math.sin(a+.48)],end2=[x+5*Math.cos(a-.48),y+5*Math.sin(a-.48)];
  branches.append(make('path',{d:'M'+x1+','+y1+' Q'+x*.7+','+y*.65+' '+x+','+y+' M'+x+','+y+' L'+end1.join(',')+' M'+x+','+y+' L'+end2.join(',')}))
 }
 g.append(branches,make('circle',{r:r+3,class:'nn-soma-halo'}),make('circle',{r,class:'rg-star-core nn-soma'}),make('circle',{r:Math.max(1.7,r*.31),class:'nn-nucleus'}));
 g.append(make('text',{x:0,y:r+12.3,class:'nn-code'},code||n.title.slice(0,5).toUpperCase()),make('title',{},(code?code+' · ':'')+n.title));
 g.addEventListener('pointerenter',()=>onFocus(n.id));
 
 g.addEventListener('pointerleave',onBlur);
 g.addEventListener('focus',()=>onFocus(n.id));g.addEventListener('blur',onBlur);
 bindResearchOpen(g,n);layer.append(g);
}
function renderNeural(list){
 clear();svg.setAttribute('viewBox','0 0 '+NEURAL_W+' '+NEURAL_H);
 const defs=make('defs'),gradient=make('radialGradient',{id:'nn-background',cx:'50%',cy:'44%',r:'66%'});
 gradient.append(make('stop',{offset:'0%','stop-color':'#14271e'}),make('stop',{offset:'62%','stop-color':'#08150f'}),make('stop',{offset:'100%','stop-color':'#030806'}));defs.append(gradient);
 const body=make('linearGradient',{id:'nn-body-gradient',x1:'0%',y1:'0%',x2:'100%',y2:'100%'});
 body.append(make('stop',{offset:'0%','stop-color':'#304a39','stop-opacity':'.32'}),make('stop',{offset:'100%','stop-color':'#103528','stop-opacity':'.28'}));defs.append(body);
 const bg=make('g',{class:'nn-anatomy','aria-hidden':'true'}),eg=make('g',{class:'nn-relations','aria-hidden':'true'}),ng=make('g',{class:'nn-cells'});svg.append(defs,bg,eg,ng);
 bg.append(make('rect',{width:NEURAL_W,height:NEURAL_H,class:'nn-background'}));neuralAnatomy(bg);
 const positions=neuralLayout(),ids=new Set(list.map(n=>n.id)),nets=[],adjacent=new Map();
 for(const [a,b] of edges){if(!ids.has(a)||!ids.has(b))continue;const p=positions.get(a),q=positions.get(b);if(!p||!q)continue;
  const group=make('g',{class:'nn-net','data-a':a,'data-b':b}),d=neuralRoute(p,q);group.append(make('path',{d,class:'nn-relation'}),make('path',{d,class:'nn-signal'}));eg.append(group);nets.push({a,b,group});
  if(!adjacent.has(a))adjacent.set(a,new Set());if(!adjacent.has(b))adjacent.set(b,new Set());adjacent.get(a).add(b);adjacent.get(b).add(a);
 }
 const elements=new Map();const focus=id=>{const neighbors=adjacent.get(id)||new Set();eg.classList.add('nn-inspecting');ng.classList.add('nn-inspecting');for(const e of nets)e.group.classList.toggle('nn-live',e.a===id||e.b===id);for(const [key,el] of elements){el.classList.toggle('nn-selected',key===id);el.classList.toggle('nn-linked',neighbors.has(key))}};
 const blur=()=>{eg.classList.remove('nn-inspecting');ng.classList.remove('nn-inspecting');for(const e of nets)e.group.classList.remove('nn-live');for(const el of elements.values())el.classList.remove('nn-selected','nn-linked')};
 for(const n of list){const p=positions.get(n.id);if(!p)continue;drawNeuralCell(ng,n,p,focus,blur);elements.set(n.id,ng.lastElementChild)}
 bg.append(make('text',{x:800,y:1680,'text-anchor':'middle',class:'nn-legend'},neuralWords('تشريح توضيحي رمزي · إضاءة المسارات تبيّن روابط الأبحاث فقط','Illustrative anatomy · illuminated paths represent research links only','Schematische anatomie · oplichtende paden tonen onderzoeksrelaties')));
}
function installNeuralZoom(){
 const host=root.querySelector('.rg-view-switch')||root.querySelector('.rg-toolbar');if(!host||host.querySelector('.nn-zoom-toggle'))return;
 const b=document.createElement('button');b.type='button';b.className='nn-zoom-toggle';const update=()=>{root.classList.toggle('nn-detail-mode',neuralDetail);b.setAttribute('aria-pressed',String(neuralDetail));b.textContent=neuralDetail?neuralWords('عرض الجسم كاملاً','Fit whole body','Hele lichaam'):neuralWords('تكبير الخلايا','Enlarge cells','Cellen vergroten')};b.addEventListener('click',()=>{neuralDetail=!neuralDetail;update()});update();host.append(b);
}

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
 const code=lkiFor(n),type=pcbType(n),g=make('g',{class:'rg-node pcb-component pcb-part-'+type+(n.major?' major':'')+(code?'':' pcb-uncoded'),transform:'translate('+p.x+' '+p.y+')',tabindex:'0',role:'link','aria-label':(code?code+' · ':'')+n.title+' · '+pcbTypeLabel(n),'data-component':type,'data-id':n.id,'data-lki':code,'data-title':n.title,'data-research-href':n.href,'data-confidence':n.confidence,'data-sources':n.sources,'data-links':n.degree});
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
 g.addEventListener('pointerenter',()=>onFocus(n.id));
 
 g.addEventListener('pointerleave',onBlur);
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
function render(){svg.setAttribute('viewBox','0 0 '+W+' '+H);const list=filtered();root.classList.remove('view-sky','view-universe','view-neural','view-motherboard');root.classList.add('view-'+mode);viewBtns.forEach(b=>b.classList.toggle('active',b.dataset.researchView===mode));if(mode==='universe')renderUniverse(list);else if(mode==='neural')renderNeural(list);else if(mode==='motherboard')renderBoard(list);else renderSky(list);const stat=root.querySelector('.rg-stat b');if(stat)stat.textContent=String(nodes.length)+'+'}
function normalizeViewControls(){const sw=root.querySelector('.rg-view-switch');const wrap=root.querySelector('.rg-canvas-wrap');if(sw&&wrap&&sw.nextElementSibling!==wrap)wrap.parentNode.insertBefore(sw,wrap);const sym=root.querySelector('.rg-symbolism'),cos=root.querySelector('.rg-cosmic-model'),fam=root.querySelector('.rg-family-grid');[sym,cos,fam].forEach(el=>{if(el)el.style.display='none'})}
function installSlsDomainFilter(){const bar=root.querySelector(".rg-toolbar"),registry=window.LuxDotSLS;if(!bar||!registry||bar.querySelector(".sls-graph-filter"))return;const l=lang(),select=document.createElement("select"),label=l==="ar"?"كل المجالات · SLS":l==="nl"?"Alle domeinen · SLS":"All domains · SLS";select.className="sls-graph-filter";select.setAttribute("aria-label",label);const all=document.createElement("option");all.value="";all.textContent=label;select.append(all);registry.domains.forEach(d=>{const o=document.createElement("option");o.value=d.id;o.textContent=d.labels[l]||d.labels.en;select.append(o)});select.value=slsDomain;select.onchange=()=>{slsDomain=select.value;render()};bar.append(select)}
document.addEventListener("luxdot:sls-ready",()=>{installSlsDomainFilter();if(nodes.length)render()});
function installClusterFilter(){const bar=root.querySelector('.rg-toolbar');if(!bar||bar.querySelector('.rg-cluster-filter'))return;const el=document.createElement('select');el.className='rg-cluster-filter';el.setAttribute('aria-label',cosWords('العنقود البحثي','Research cluster','Onderzoekscluster'));for(const [v,label] of [['',cosWords('كل العناقيد','All clusters','Alle clusters')],['RE00',cosWords('RE00 · حدود العلم والمجهول','RE00 · Frontiers of science','RE00 · Grenzen van wetenschap')],['GI00',cosWords('GI00 · أطلس الجزر الغامضة','GI00 · Mystery Islands Atlas','GI00 · Atlas van mysterieuze eilanden')],['AU00',cosWords('AU00 · العالم تحت أقدامنا','AU00 · The World Beneath Our Feet','AU00 · De wereld onder onze voeten')],['SS00',cosWords('SS00 · مختبر النظم الإنسانية','SS00 · Human Systems Lab','SS00 · Menselijke systemen')],['SP01',cosWords('SP01 · المناهج والممارسات','SP01 · Ways & practices','SP01 · Methoden & praktijken')],['FM09',cosWords('FM09 · شجرة القيم','FM09 · Living Values','FM09 · Levende waarden')],['FL00',cosWords('LX-PHI · الفلسفة العالمية','LX-PHI · World philosophy','LX-PHI · Wereldfilosofie')],['ZX00',cosWords('LX-ETI · الذكاء خارج الأرض','LX-ETI · Extraterrestrial intelligence','LX-ETI · Buitenaardse intelligentie')],['UO00',cosWords('LX-MO · مرصد المصادر','LX-MO · Media observatory','LX-MO · Mediaobservatorium')],['HA01',cosWords('LX-GKB-097 · كنيسة بريدا الكبرى','LX-GKB-097 · Grote Kerk Breda','LX-GKB-097 · Grote Kerk Breda')],['HA10',cosWords('LX-WENDEL · كنيسة فندلينوس','LX-WENDEL · Waalse Kerk Breda','LX-WENDEL · Waalse Kerk Breda')],['NA00',cosWords('LX-NUM · أطلس الأعداد','LX-NUM · Numerical Atlas','LX-NUM · Getallenatlas')]]){const o=document.createElement('option');o.value=v;o.textContent=label;el.append(o)}el.value=clusterFilter;el.addEventListener('change',()=>{clusterFilter=el.value;render()});bar.append(el)}
function bindReadingLists(){
 const area=document.getElementById('luxResearchOrganizer');if(!area)return;const byHref=new Map(nodes.map(n=>[n.id,n]));
 area.querySelectorAll('.lux-ro-links a[href]').forEach(a=>{let u;try{u=new URL(a.href,location.href)}catch(e){return}if(u.origin!==location.origin)return;const id=u.pathname.split('/').pop(),n=byHref.get(id)||byHref.get(id+'.html');if(!n)return;a.setAttribute('aria-haspopup','dialog');a.addEventListener('click',e=>{if(!e.isTrusted||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;e.preventDefault();e.stopPropagation();showDetail(n,a)})});
}
function bind(){bindReadingLists();installClusterFilter();installCosmicControls();installNeuralZoom();installSlsDomainFilter();if(search){search.placeholder=lang()==='ar'?'ابحث عن بحث أو شخص أو مكان أو LKI…':'Search research, person, place or LKI…';search.addEventListener('input',()=>{query=search.value.trim().toLowerCase();render()})}confBtns.forEach(b=>b.addEventListener('click',()=>{const c=b.dataset.conf;b.classList.toggle('active');b.classList.contains('active')?activeConf.add(c):activeConf.delete(c);render()}));viewBtns.forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.researchView;localStorage.setItem('luxdot.research.view.v4',mode);render()}));document.addEventListener('luxdot:research-clear',()=>{dismissHover();const active=svg.querySelector('.pcb-selected,.nn-selected,.cos-selected');if(active)active.blur?.();svg.querySelector('.pcb-nets')?.classList.remove('pcb-inspecting');svg.querySelector('.pcb-components')?.classList.remove('pcb-inspecting');svg.querySelectorAll('.pcb-selected,.pcb-linked,.pcb-live,.nn-selected,.nn-linked,.nn-live,.cos-selected,.cos-linked,.cos-live').forEach(el=>el.classList.remove('pcb-selected','pcb-linked','pcb-live','nn-selected','nn-linked','nn-live','cos-selected','cos-linked','cos-live'));svg.querySelectorAll('.nn-inspecting,.cos-inspecting').forEach(el=>el.classList.remove('nn-inspecting','cos-inspecting'))})}
async function boot(){try{normalizeViewControls();const res=await fetch('research-manifest.json?v=20261218num1',{cache:'no-store'});if(!res.ok)throw new Error(`research-manifest ${res.status}`);build(await res.json());bind();render()}catch(err){console.error('[LuxDot Research Engine v4.16.7]',err);if(detail)detail.innerHTML=`<div class="rg-detail-card"><b>Research graph could not load.</b><p>${esc(err.message)}</p></div>`}}
boot();
})();
