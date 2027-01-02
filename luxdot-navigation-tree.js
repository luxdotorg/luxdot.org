/* LX-NAV-TREE-001 — navigation based on the published catalog, not URL depth.
 * No analytics, network identity, or saved browsing history. A short-lived
 * sessionStorage hint preserves a chosen alternate branch across navigation.
 */
(function(global){
'use strict';
const baseOf=k=>k?.split(/[?#]/)[0]||'';
function routeKey(input,origin='https://luxdot.org',base='/home.html'){
 try{
  const u=new URL(input,new URL(base,origin));
  if(u.origin!==new URL(origin).origin||!['http:','https:'].includes(u.protocol))return null;
  let p=decodeURIComponent(u.pathname).replace(/\/+$/,'')||'/index.html';
  if(!/\.html$/i.test(p))p+='.html';
  if(p==='/philosophy-galaxy.html')p='/philosophy-atlas.html';
  const params=new URLSearchParams();
  for(const key of ['category','person'])if(u.searchParams.has(key))params.set(key,u.searchParams.get(key));
  const q=params.toString(),h=u.hash?decodeURIComponent(u.hash.slice(1)):'';
  return p+(q?'?'+q:'')+(h?'#'+h:'');
 }catch{return null}
}
function buildIndex(data,origin){
 const byId=new Map(),children=new Map(),byRoute=new Map(),canonical=new Map();
 for(const n of data.nodes){
  byId.set(n.id,n);
  if(n.parent){if(!children.has(n.parent))children.set(n.parent,[]);children.get(n.parent).push(n.id)}
  if(n.href){const k=routeKey(n.href,origin);if(!byRoute.has(k))byRoute.set(k,[]);byRoute.get(k).push(n.id);if(n.canonical)canonical.set(k,n.id)}
 }
 const root=data.root;
 const node=id=>byId.get(id);
 function chain(id){const out=[],seen=new Set();while(id&&byId.has(id)&&!seen.has(id)){seen.add(id);out.unshift(id);id=node(id).parent}return out}
 function keyFor(id){return node(id)?.href&&routeKey(node(id).href,origin)}
 function next(path,staticOnly=false){
  const last=path.at(-1),n=node(last);if(!n)return [];
  const original=n.href&&canonical.get(keyFor(last));
  const list=children.get(last)||(!staticOnly&&original&&children.get(original))||[];
  const seen=new Set(path.map(keyFor).filter(Boolean));
  return list.filter(id=>!path.includes(id)&&(!keyFor(id)||!seen.has(keyFor(id))));
 }
 function valid(path){
  if(!Array.isArray(path)||path[0]!==root||path.length>20)return false;
  return path.every((id,i)=>byId.has(id)&&(!i||next(path.slice(0,i)).includes(id)));
 }
 function candidates(input){
  const k=routeKey(input,origin),withoutHash=k?.split('#')[0],base=baseOf(k);
  return [k,withoutHash,base].filter(Boolean).map(r=>byRoute.get(r)).find(x=>x?.length)||[];
 }
 function routeMatches(path,input){return valid(path)&&candidates(input).includes(path.at(-1))}
 function findPath(input,source=[]){
  const ids=candidates(input);if(!ids.length)return [root];
  const canonicalId=ids.find(i=>node(i).canonical)||ids[0];
  if(valid(source)){
   // Back to an ancestor keeps the actual branch trail.
   for(let j=source.length-1;j>=0;j--)if(ids.includes(source[j]))return source.slice(0,j+1);
   const options=[];
   for(const id of ids){
    const c=chain(id);
    // Route equality here permits following descendants of an alias without
    // duplicating the entire underlying tree in the generated index.
    for(let i=source.length-1;i>=0;i--){
     const match=c.findIndex(x=>x===source[i]||(keyFor(x)&&keyFor(x)===keyFor(source[i])));
     if(match<0)continue;
     const proposed=[...source.slice(0,i+1),...c.slice(match+1)];
     if(routeMatches(proposed,input))options.push({path:proposed,depth:i,tail:c.length-match,primary:node(id).canonical?1:0});
    }
   }
   if(options.length)return options.sort((a,b)=>b.depth-a.depth||a.tail-b.tail||b.primary-a.primary)[0].path;
  }
  return chain(canonicalId);
 }
 return {node,chain,next,valid,findPath,candidates,routeMatches,keyFor,root,nodes:data.nodes,canonical};
}
// Read only the certified active editorial leaf, not both hidden source spans.
function localizedEditorialTitle(doc,l){
 if(!/^(ar|en|nl|de|fr|es|tr|uk|pl|he|fa|hi|id|zh|pt|sw|ku|jv)$/.test(l))return '';
 const root=doc.querySelector('main[data-lux-local-page="all"][data-lux-editorial-locale="'+l+'"]');
 const h=root?.querySelector('h1[data-lux-content-key][data-lux-localized="'+l+'"],h1 [data-lux-content-key][data-lux-localized="'+l+'"]');
 return h?.textContent?.trim()||'';
}
const astronomyLabels={ar:'الفلك',en:'Astronomy',nl:'Astronomie',de:'Astronomie',fr:'Astronomie',es:'Astronomía',tr:'Astronomi',uk:'Астрономія',pl:'Astronomia',he:'אסטרונומיה',fa:'اخترشناسی',hi:'खगोल विज्ञान',id:'Astronomi',zh:'天文学',pt:'Astronomia',sw:'Astronomia',ku:'Stêrnasî',jv:'Astronomi'};
function localizedAstronomyLabel(source,l){return source==='Astronomy'?astronomyLabels[l]||astronomyLabels.en:'';}
if(typeof module!=='undefined'&&module.exports){module.exports={routeKey,buildIndex,localizedEditorialTitle,localizedAstronomyLabel};return}
if(global.__luxNavigationTree)return;global.__luxNavigationTree=true;
const d=document,origin=location.origin;
if(!d.body||!d.querySelector('.lux-header-43108')||d.querySelector('#luxdot-route-bar')||d.body.hasAttribute('data-lux-local-vault'))return;
const pageKey=routeKey(location.href,origin);
if(['/index.html','/player-shell.html','/witness-vault.html','/stone-review.html','/ruqayya-green-journey/index.html'].includes(baseOf(pageKey)))return;
const LANG={
 ar:['خريطة لوكسدوت','أنت هنا','ابحث عن فرع أو صفحة…','إغلاق','موقعي الحالي','طي الفروع','الخريطة غير متاحة حالياً','لا توجد نتائج','النتائج'],
 en:['LuxDot map','You are here','Find a branch or page…','Close','My location','Collapse branches','Map temporarily unavailable','No results','Results'],
 nl:['LuxDot-kaart','Je bent hier','Zoek een tak of pagina…','Sluiten','Mijn locatie','Takken inklappen','Kaart tijdelijk niet beschikbaar','Geen resultaten','Resultaten'],
 de:['LuxDot-Karte','Du bist hier','Zweig oder Seite suchen…','Schließen','Mein Standort','Zweige einklappen','Karte vorübergehend nicht verfügbar','Keine Ergebnisse','Ergebnisse'],
 fr:['Carte LuxDot','Vous êtes ici','Rechercher une branche ou page…','Fermer','Ma position','Replier les branches','Carte momentanément indisponible','Aucun résultat','Résultats'],
 es:['Mapa de LuxDot','Estás aquí','Buscar una rama o página…','Cerrar','Mi ubicación','Contraer ramas','Mapa no disponible temporalmente','Sin resultados','Resultados'],
 tr:['LuxDot haritası','Buradasınız','Dal veya sayfa ara…','Kapat','Konumum','Dalları daralt','Harita geçici olarak kullanılamıyor','Sonuç yok','Sonuçlar'],
 uk:['Карта LuxDot','Ви тут','Знайти гілку або сторінку…','Закрити','Моє місце','Згорнути гілки','Карта тимчасово недоступна','Немає результатів','Результати'],
 pl:['Mapa LuxDot','Jesteś tutaj','Znajdź gałąź lub stronę…','Zamknij','Moja lokalizacja','Zwiń gałęzie','Mapa chwilowo niedostępna','Brak wyników','Wyniki'],
 he:['מפת LuxDot','אתם כאן','חיפוש ענף או עמוד…','סגירה','המיקום שלי','כיווץ ענפים','המפה אינה זמינה כרגע','אין תוצאות','תוצאות'],
 fa:['نقشهٔ لوکس‌دات','شما اینجا هستید','جستجوی شاخه یا صفحه…','بستن','موقعیت من','جمع کردن شاخه‌ها','نقشه موقتاً در دسترس نیست','نتیجه‌ای نیست','نتایج'],
 hi:['LuxDot मानचित्र','आप यहाँ हैं','शाखा या पृष्ठ खोजें…','बंद करें','मेरा स्थान','शाखाएँ समेटें','मानचित्र अभी उपलब्ध नहीं है','कोई परिणाम नहीं','परिणाम'],
 id:['Peta LuxDot','Anda di sini','Cari cabang atau halaman…','Tutup','Lokasi saya','Ciutkan cabang','Peta sementara tidak tersedia','Tidak ada hasil','Hasil'],
 zh:['LuxDot 地图','你在这里','搜索分支或页面…','关闭','当前位置','折叠分支','地图暂时不可用','无结果','结果'],
 pt:['Mapa LuxDot','Você está aqui','Buscar ramo ou página…','Fechar','Minha localização','Recolher ramos','Mapa temporariamente indisponível','Sem resultados','Resultados'],
 sw:['Ramani ya LuxDot','Uko hapa','Tafuta tawi au ukurasa…','Funga','Mahali pangu','Kunja matawi','Ramani haipatikani kwa sasa','Hakuna matokeo','Matokeo'],
 ku:['Nexşeya LuxDot','Tu li vir î','Şax an rûpelê bigere…','Bigire','Cihê min','Şaxan kom bike','Nexşe demkî tune ye','Encam tune','Encam'],
 jv:['Peta LuxDot','Sampeyan ana ing kene','Goleki cabang utawa kaca…','Tutup','Panggonanku','Lempit cabang','Peta ora kasedhiya saiki','Ora ana asil','Asil']
};
const locale=()=>{const l=global.LuxNativeShell?.get()||global.LuxLang?.get()||new URLSearchParams(location.search).get('lang')||d.documentElement.lang;return LANG[l]?l:'en'};
const tr=i=>(LANG[locale()]||LANG.en)[i];
const localizedSupport={ar:'ادعم نقطة نور',en:'Support LuxDot',nl:'Steun LuxDot',de:'LuxDot unterstützen',fr:'Soutenir LuxDot',es:'Apoyar a LuxDot',tr:'LuxDot’u destekle',uk:'Підтримати LuxDot',pl:'Wesprzyj LuxDot',he:'תמיכה ב-LuxDot',fa:'حمایت از LuxDot',hi:'LuxDot का समर्थन करें',id:'Dukung LuxDot',zh:'支持 LuxDot',pt:'Apoie o LuxDot',sw:'Saidia LuxDot',ku:'Piştgiriya LuxDot bike',jv:'Dhukung LuxDot'};
const localLabel=n=>{const l=locale();if(n?.locales?.[l])return n.locales[l];const i=l==='ar'?0:l==='nl'?2:1,base=n?.href?.split(/[?#]/)[0]?.replace(/^\//,'');const map={'home.html':'home','index.html':'home','library.html':'library','faith.html':'faith','memory.html':'memory','research.html':'research','projects.html':'projects','media.html':'media','luxdot-hypotheses.html':'hypotheses','radio.html':'radio','tv.html':'tv','world-calendar.html':'calendar','nabd.html':'pulse'};const native=global.LuxLang?.nav?.[l]?.[map[base]];
 if(native)return native.replace(/^[📻●]\s*/u,'');if(base==='support.html')return localizedSupport[l]||localizedSupport.en;
 const source=n?.labels?.[1];const astronomy=localizedAstronomyLabel(source,l);if(astronomy)return astronomy;const homeLabel=global.LuxDotHomeLocales28?.lookup(l,source);if(homeLabel)return homeLabel;
 const groupKeys={'Mathematics & logic':'math','Astronomy & cosmos':'astronomy','Physics & energy':'physics','Chemistry & materials':'chemistry','Biology & ecology':'biology','Medicine & neuroscience':'medicine','Engineering & invention':'engineering','Computing & AI':'computing','Language & writing':'linguistics','Philosophy & humanities':'humanities','Literature & poetry':'literature','Visual arts & design':'art','Architecture & cities':'architecture','Music & performance':'music','Society, economy & psychology':'society','Philosophy & schools':'philosophy'};
 const group=global.LuxTransformerLocales28?.packs?.[l]?.[groupKeys[source]];if(group)return group;const local=global.LuxDotAboutLocales24?.lookup(l,source);if(local)return local;
 if(base&&routeKey('/'+base,origin)===routeKey(location.pathname,origin)){
  const localized=localizedEditorialTitle(d,l);if(localized)return localized;
  if(['native-local','native-content','native-interface','auto-selected'].includes(d.documentElement.dataset.luxTranslationMode)){const h=d.querySelector('main h1')?.innerText?.trim();if(h)return h}
 }
 return n?.labels?.[i]||source||n?.labels?.[0]||n?.labels?.[2]||n?.href||''};
const txt=(tag,cl,t)=>{const e=d.createElement(tag);if(cl)e.className=cl;if(t!=null)e.textContent=t;return e};
function bdi(text){const e=txt('bdi','',text);e.dir='auto';return e}
function button(cl,text){const b=txt('button',cl,text);b.type='button';return b}
function hrefFor(n){
 const u=new URL(n.href,origin);u.searchParams.set('lang',locale());return u.pathname+u.search+u.hash
}
const script=d.currentScript;const relative=file=>new URL(file,script?.src||location.href).href;
const style=d.createElement('link');style.rel='stylesheet';style.href=relative('luxdot-navigation-tree.css?v=cycle22');d.head.append(style);
const bar=txt('div','lux-route-bar');bar.id='luxdot-route-bar';bar.setAttribute('translate','no');bar.classList.add('notranslate');
const map=button('lux-route-open','');map.setAttribute('aria-haspopup','dialog');map.setAttribute('aria-controls','luxdot-tree-dialog');map.append(txt('span','lux-route-icon',''),txt('span','lux-route-open-label',''));
map.firstChild.setAttribute('aria-hidden','true');
const where=txt('span','lux-route-here','');
const trail=txt('nav','lux-route-trail');const trailList=txt('ol','lux-route-path');trail.append(trailList);
bar.append(map,where,trail);
const header=d.querySelector('.lux-header-43108');header.after(bar);
const dialog=txt('dialog','lux-tree-dialog');dialog.id='luxdot-tree-dialog';dialog.setAttribute('translate','no');dialog.classList.add('notranslate');dialog.setAttribute('aria-labelledby','luxdot-tree-title');
const panel=txt('div','lux-tree-panel');
const topper=txt('div','lux-tree-top');const h=txt('h2','lux-tree-title');h.id='luxdot-tree-title';const close=button('lux-tree-close','×');topper.append(h,close);
const searchrow=txt('div','lux-tree-tools');const search=txt('input','lux-tree-search');search.type='search';search.autocomplete='off';const locate=button('lux-tree-locate');const collapse=button('lux-tree-collapse');searchrow.append(search,locate,collapse);
const current=txt('div','lux-tree-current');current.setAttribute('aria-live','polite');
const body=txt('div','lux-tree-body');const status=txt('p','lux-tree-status');status.setAttribute('role','status');
panel.append(topper,searchrow,current,status,body);dialog.append(panel);d.body.append(dialog);
let idx=null,active=[],expanded=new Set(),last='',loading=false,failed=false,section='',pendingFocus=null;
const pathKey=path=>path.join('|');
const storeKey='luxdot.navtree.pending.v1',activeKey='luxdot.navtree.current.v1';
function read(k){try{return JSON.parse(sessionStorage.getItem(k)||'null')}catch{return null}}
function write(k,v){try{sessionStorage.setItem(k,JSON.stringify(v))}catch{}}
function save(path,input){if(idx?.valid(path))write(storeKey,{key:routeKey(input,origin,location.pathname),path,at:Date.now()})}
function direction(){const l=locale(),dir=['ar','he','fa'].includes(l)?'rtl':'ltr';bar.dir=dialog.dir=dir;bar.lang=dialog.lang=l;}
function geometry(){
 const y=Math.ceil(header.getBoundingClientRect().height),bh=Math.ceil(bar.getBoundingClientRect().height);
 if(y>0){d.documentElement.style.setProperty('--lux-tree-header-height',y+'px');d.documentElement.style.setProperty('--lux-tree-bar-height',bh+'px');if(getComputedStyle(header).position==='fixed')d.body.setAttribute('data-lux-nav-tree','1')}
}
if(global.ResizeObserver){const ro=new ResizeObserver(()=>requestAnimationFrame(geometry));ro.observe(header);ro.observe(bar)}
global.addEventListener('resize',geometry,{passive:true});geometry();
function labelUI(){direction();map.querySelector('.lux-route-open-label').textContent=tr(0);map.setAttribute('aria-label',tr(0));where.textContent=tr(1);trail.setAttribute('aria-label',tr(1));h.textContent=tr(0);close.setAttribute('aria-label',tr(3));close.title=tr(3);search.placeholder=tr(2);search.setAttribute('aria-label',tr(2));locate.textContent=tr(4);collapse.textContent=tr(5);}
function titleFallback(){return (localizedEditorialTitle(d,locale())||d.querySelector('main h1')?.innerText?.trim()||d.title||location.pathname).replace(/\s*[·|]\s*LuxDot\s*$/i,'').slice(0,130)}
function sectionLabel(){
 if(!location.hash||!idx||idx.keyFor(active.at(-1))===routeKey(location.href,origin))return '';
 try{const id=decodeURIComponent(location.hash.slice(1)),e=d.getElementById(id);if(!e||bar.contains(e)||dialog.contains(e))return '';
 const name=e.getAttribute('aria-label')||e.querySelector('h1,h2,h3,h4')?.textContent||(e.matches('h1,h2,h3,h4')?e.textContent:'');
 return name?.trim().slice(0,100)||'';}catch{return ''}
}
function routeLink(n,path,cl,text){const a=txt('a',cl);a.href=hrefFor(n);a.append(bdi(text||localLabel(n)));a.dataset.luxTreePath=JSON.stringify(path);return a}
function showCrumbs(){
 trailList.replaceChildren();
 const entries=idx&&active.length?active.map(id=>idx.node(id)): [{id:'home',href:'/home.html',labels:['الرئيسية','Home','Home']}];
 for(let i=0;i<entries.length;i++){
  const n=entries[i],li=txt('li','lux-route-crumb'),isLast=i===entries.length-1&&!section;
  if(isLast&&idx&&idx.candidates(location.href).length){const span=txt('span','lux-route-current');span.setAttribute('aria-current','page');span.append(bdi(localLabel(n)));li.append(span)}
  else if(n.href){const a=routeLink(n,active.slice(0,i+1),'lux-route-ancestor');li.append(a)}
  else{const b=button('lux-route-group');b.append(bdi(localLabel(n)));b.onclick=()=>openMap(active.slice(0,i+1));li.append(b)}
  trailList.append(li);
 }
 if(section||!idx||!idx.candidates(location.href).length){
  const li=txt('li','lux-route-crumb'),span=txt('span','lux-route-current');span.setAttribute('aria-current','location');span.append(bdi(section||titleFallback()));li.append(span);trailList.append(li);
 }
 requestAnimationFrame(()=>{trail.scrollLeft=bar.dir==='rtl'?-trail.scrollWidth:trail.scrollWidth;geometry()});
 current.replaceChildren(txt('span','lux-tree-current-prefix',tr(1)+': '),bdi([...entries.map(localLabel),...(section?[section]:[])].join('  ›  ')));
}
function openAncestors(path){for(let i=1;i<=path.length;i++)expanded.add(pathKey(path.slice(0,i)))}
function sync(force=false){
 const key=routeKey(location.href,origin),l=locale(),signature=String(key)+'|'+l;
 if(!force&&signature===last)return;last=signature;labelUI();
 if(idx){
  const hint=read(storeKey), prior=read(activeKey);
  let candidate=null;
  if(hint&&Date.now()-hint.at<20000&&hint.key===key&&idx.routeMatches(hint.path,key)){candidate=hint.path;try{sessionStorage.removeItem(storeKey)}catch{}}
  else if(prior?.key===key&&idx.routeMatches(prior.path,key))candidate=prior.path;
  else if(active.length&&idx.routeMatches(active,key))candidate=active;
  else candidate=idx.findPath(key,active);
  const changed=pathKey(candidate)!==pathKey(active);
  active=candidate;section=sectionLabel();
  if(changed||!expanded.size){expanded.clear();openAncestors(active.slice(0,-1));expanded.add(pathKey([idx.root]))}
  write(activeKey,{key,path:active});
 }
 showCrumbs();if(dialog.open)render();
}
function render(){
 body.replaceChildren();status.textContent='';
 if(!idx){status.textContent=failed?tr(6):'…';return}
 const q=search.value.normalize('NFKC').trim().toLocaleLowerCase();
 if(q){renderResults(q);return}
 const root=txt('ul','lux-tree-list lux-tree-root');root.append(renderNode([idx.root]));body.append(root);
}
function renderNode(path){
 const id=path.at(-1),n=idx.node(id),items=idx.next(path),key=pathKey(path),isOpen=expanded.has(key),isActive=key===pathKey(active),onTrail=pathKey(active).startsWith(key+'|');
 const li=txt('li','lux-tree-item');li.dataset.node=id;li.dataset.path=key;
 const row=txt('div','lux-tree-row');if(onTrail)row.dataset.ancestor='1';if(isActive)row.dataset.current='1';
 if(items.length){
  const exp=button('lux-tree-expand',isOpen?'−':'+');exp.setAttribute('aria-expanded',String(isOpen));exp.setAttribute('aria-label',localLabel(n));exp.onclick=()=>{expanded.has(key)?expanded.delete(key):expanded.add(key);render();body.querySelectorAll('.lux-tree-item').forEach(e=>{if(e.dataset.path===key)e.querySelector('.lux-tree-expand')?.focus({preventScroll:true})})};row.append(exp)
 }else{const dot=txt('span','lux-tree-leaf','');dot.setAttribute('aria-hidden','true');row.append(dot)}
 let label;
 if(n.href)label=routeLink(n,path,'lux-tree-link');
 else{label=button('lux-tree-group');label.append(bdi(localLabel(n)));label.onclick=()=>{expanded.has(key)?expanded.delete(key):expanded.add(key);render();body.querySelectorAll('.lux-tree-item').forEach(e=>{if(e.dataset.path===key)e.querySelector('.lux-tree-group')?.focus({preventScroll:true})})};if(items.length)label.setAttribute('aria-expanded',String(isOpen))}
 if(isActive)label.setAttribute('aria-current','location');
 row.append(label);
 if(items.length)row.append(txt('span','lux-tree-count',String(items.length)));
 if(n.href&&!n.canonical){const alias=txt('span','lux-tree-alias','↗');alias.setAttribute('aria-hidden','true');row.append(alias)}
 li.append(row);
 if(items.length&&isOpen){const list=txt('ul','lux-tree-list');for(const child of items)list.append(renderNode([...path,child]));li.append(list)}
 return li
}
function renderResults(q){
 const matches=idx.nodes.filter(n=>[...n.labels,...Object.values(n.locales||{}),n.href||''].join(' ').normalize('NFKC').toLocaleLowerCase().includes(q));
 status.textContent=matches.length?tr(8)+': '+matches.length:tr(7);
 const list=txt('ul','lux-tree-results');
 for(const n of matches.slice(0,100)){const p=idx.chain(n.id),li=txt('li','lux-tree-result');
  const a=n.href?routeLink(n,p,'lux-tree-result-link'):button('lux-tree-result-link',localLabel(n));
  if(!n.href)a.onclick=()=>{search.value='';openAncestors(p);render();scrollCurrent(pathKey(p))};
  li.append(a,txt('small','lux-tree-result-path',p.slice(0,-1).map(x=>localLabel(idx.node(x))).join(' › ')));list.append(li)
 }body.append(list)
}
function scrollCurrent(key=pathKey(active)){
 requestAnimationFrame(()=>{const row=[...body.querySelectorAll('.lux-tree-item')].find(e=>e.dataset.path===key);row?.scrollIntoView({block:'nearest',inline:'nearest'});row?.querySelector('.lux-tree-link,.lux-tree-group')?.focus({preventScroll:true})})
}
function openMap(path){
 if(!dialog.open){pendingFocus=d.activeElement;dialog.showModal()}
 search.value='';if(idx){openAncestors(path?.length?path:active);render();scrollCurrent(pathKey(path?.length?path:active))}
 else{render();load()}
}
function closeMap(){if(dialog.open)dialog.close()}
map.onclick=()=>openMap();close.onclick=closeMap;
dialog.addEventListener('click',e=>{if(e.target===dialog)closeMap()});
dialog.addEventListener('close',()=>{pendingFocus?.focus?.({preventScroll:true});pendingFocus=null});
search.addEventListener('input',render);
locate.onclick=()=>{search.value='';openAncestors(active);render();scrollCurrent()};
collapse.onclick=()=>{search.value='';expanded.clear();if(idx)expanded.add(pathKey([idx.root]));render()};
d.addEventListener('click',e=>{
 const a=e.target.closest?.('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.hasAttribute('download')||a.target==='_blank'||!idx)return;
 let to;try{to=new URL(a.href,location.href)}catch{return}if(to.origin!==origin)return;
 const key=routeKey(to.href,origin);if(!idx.candidates(key).length)return;
 let path;try{path=JSON.parse(a.dataset.luxTreePath||'null')}catch{}
 if(!path||!idx.routeMatches(path,key))path=idx.findPath(key,active);
 save(path,key);if(dialog.open&&dialog.contains(a)&&to.pathname===location.pathname&&to.search===location.search){closeMap();setTimeout(()=>sync(true),0)}
},true);
async function load(){
 if(loading||idx)return;loading=true;failed=false;
 try{const r=await fetch(relative('data/navigation-tree.json?v=eti21'),{credentials:'same-origin'});if(!r.ok)throw Error('map');idx=buildIndex(await r.json(),origin);if(!idx.node(idx.root))throw Error('root');sync(true)}
 catch{idx=null;failed=true;sync(true)}finally{loading=false;if(dialog.open)render()}
}
d.addEventListener('luxdot-language-ready',()=>sync());d.addEventListener('luxdot-home-locales28-ready',()=>sync(true));d.addEventListener('luxdot-content-language-ready',()=>sync(true));d.addEventListener('luxdot-editorial-localized',()=>sync(true));
d.addEventListener('luxlang',()=>setTimeout(sync,0));
global.addEventListener('hashchange',()=>sync(true));global.addEventListener('popstate',()=>sync(true));
// Some native cartouches modify location through the History API.
global.setInterval(()=>{if(!d.hidden)sync()},850);
labelUI();showCrumbs();load();
})(typeof window==='undefined'?globalThis:window);
