(async()=>{'use strict';const root=document.querySelector('#lx2-clusters');if(!root)return;
const langs='ar en nl de fr es tr uk pl he fa hi id zh pt sw ku jv'.split(' '),q=new URLSearchParams(location.search),chosen=q.get('lang')||window.LuxLang?.get?.()||'ar',lang=langs.includes(chosen)?chosen:'en',idx=({ar:0,en:1,nl:2})[lang]??1;
const L=window.LuxDotResearchLocales29,t=v=>L?.lookup(lang,v[1])||v[idx]||v[0],local=k=>L?.lookup(lang,k)||k;
const graphLink=document.querySelector('#lx33-open');if(graphLink&&window.LuxDotGraph33Locales){graphLink.textContent=window.LuxDotGraph33Locales.packs[lang].title;graphLink.lang=lang;graphLink.dataset.luxLocalized=lang;graphLink.dir=['ar','he','fa'].includes(lang)?'rtl':'ltr';graphLink.href='/knowledge-graph.html?lang='+encodeURIComponent(lang)}
root.lang=lang;root.dir=['ar','he','fa'].includes(lang)?'rtl':'ltr';root.setAttribute('translate','no');root.classList.add('notranslate');root.dataset.luxLocalized=lang;
const el=(tag,txt)=>{const a=document.createElement(tag);if(txt!==undefined)a.textContent=txt;return a};
const normalize=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'');
const json=async u=>{const r=await fetch(u);if(!r.ok)throw Error(r.status);return r.json()};
try{
 const [structure,manifest,coverage]=await Promise.all([json('/data/luxdot-2-clusters.json'),json('/research-manifest.json'),Promise.resolve().then(()=>window.LuxDotEvidence29.catalog()).then(excerpts=>({excerpts,available:true})).catch(()=>({excerpts:{},available:false}))]);
 const {excerpts,available}=coverage,hasExcerpt=r=>!!excerpts[r.id]?.translations?.[lang],reading=r=>window.LuxDotEvidence29.readingWords(excerpts[r.id],lang);
 let selected='all',showAll=false;const controls=el('div');controls.className='lx2-filters';const search=el('input');search.type='search';search.placeholder=t(['ابحث بعنوان البحث أو رمزه','Search by title or code','Zoeken op titel of code']);search.setAttribute('aria-label',search.placeholder);
 const all=el('button',t(['كل الأبحاث','All studies','Alle studies']));all.type='button';
 const filterLabel=el('label');filterLabel.className='lx30-filter';const filter=el('input');filter.type='checkbox';filter.disabled=!available;filter.id='lx30-translated-only';filterLabel.append(filter,el('span',local('Only studies with a translated evidence excerpt')));const readingLabel=el('label');readingLabel.className='lx30-filter';const onlyReading=el('input');onlyReading.type='checkbox';onlyReading.disabled=!available;onlyReading.id='lx32-reading-only';onlyReading.checked=available&&q.get('reading')==='1';readingLabel.append(onlyReading,el('span',local('Only translated reading editions')));controls.append(search,all,filterLabel,readingLabel);
 const eligible=r=>(!onlyReading.checked||!!reading(r))&&(!filter.checked||hasExcerpt(r));
 const sky=el('div');sky.className='lx2-sky';const results=el('div');results.className='lx2-cluster-records';const status=el('p');status.setAttribute('aria-live','polite');status.className='lx30-coverage';
 const buttons=new Map(),records=structure.records.filter(r=>!r.aliasOf),clusterById=new Map(structure.clusters.map(c=>[c.id,c]));
 const title=r=>excerpts[r.id]?.translations?.[lang]?.[0]||manifest[r.id]?.title||r.id;
 const href=id=>{const u=new URL(id,location.href);u.searchParams.set('lang',lang);return u.pathname+u.search+u.hash};
 function titleNode(r){const x=el('strong',title(r));x.dir='auto';if(!hasExcerpt(r)){x.lang=/[\u0600-\u06ff]/u.test(x.textContent)?'ar':/[\u0590-\u05ff]/u.test(x.textContent)?'he':'und';const original=el('span',local('Original title'));original.className='lx29-title-note';original.lang=lang;original.dir=root.dir;const wrapper=el('span');wrapper.append(x,original);return wrapper}return x}
 const belongs=(r,id)=>id==='all'||r.primary===id||r.secondary?.includes(id);
 const matchesQuery=(r,needle)=>!needle||normalize([r.id,r.lki,manifest[r.id]?.title,title(r),...(excerpts[r.id]?.translations?.[lang]||[]),...(reading(r)||[]),t(clusterById.get(r.primary)?.name||['','',''])].join(' ')).includes(needle);
 for(const c of structure.clusters){
  const b=el('button');b.type='button';b.append(Object.assign(el('span'),{className:'lx2-point'}),el('strong',t(c.name)),el('small',String(records.filter(r=>r.primary===c.id).length)));b.onclick=()=>{selected=c.id;showAll=false;render()};
  b.__lxReportResolve=()=>{const r=el('section');r.lang=lang;r.dir=root.dir;r.append(el('h2',t(c.name)));const list=el('ul');for(const row of records.filter(x=>belongs(x,c.id)&&eligible(x))){const item=el('li'),a=el('a');a.href=href(row.id);a.append(titleNode(row));item.append(a,el('small',' · '+(row.lki||'')));list.append(item)}r.append(list);return{root:r,title:t(c.name),scope:'index'}};buttons.set(c.id,b);sky.append(b);
 }
 all.onclick=()=>{selected='all';showAll=true;filter.checked=false;onlyReading.checked=false;render()};search.oninput=render;filter.addEventListener('change',()=>{if(filter.checked)onlyReading.checked=false;render()});onlyReading.addEventListener('change',()=>{if(onlyReading.checked)filter.checked=false;render()});root.replaceChildren(controls,sky,status,results);
 function render(){
  const needle=normalize(search.value.trim());buttons.forEach((b,id)=>b.setAttribute('aria-pressed',String(selected===id)));
  const relevant=records.filter(r=>belongs(r,selected)&&matchesQuery(r,needle)),translated=relevant.filter(hasExcerpt),editions=relevant.filter(r=>!!reading(r)),rows=relevant.filter(eligible);
  status.textContent=t(['بحثاً','studies','studies'])+': '+rows.length+' · '+(available?local('Translated evidence excerpts')+': '+translated.length+' / '+relevant.length+' · '+local('Translated reading editions')+': '+editions.length+' / '+relevant.length:local('Translation coverage temporarily unavailable'));
  results.replaceChildren();
  if(selected==='all'&&!needle&&!showAll&&!filter.checked&&!onlyReading.checked){results.append(el('p',t(['اختر عنقوداً لاستكشاف ملفاته أو ابحث عن بحث محدد.','Choose a cluster to explore its records, or search for a study.','Kies een cluster om de dossiers te verkennen of zoek een studie.'])));return}
  if(!rows.length){results.append(el('p',local('No matching studies')));return}
  for(const r of rows){const a=el('a');a.href=href(r.id);a.append(titleNode(r),el('div',[r.lki,t(clusterById.get(r.primary)?.name||['','',''])].filter(Boolean).join(' · ')));if(hasExcerpt(r))a.append(el('small',local(reading(r)?'Research reading edition':'Reviewed evidence excerpt')));results.append(a)}
 }
 render();
}catch(e){root.textContent=t(['تعذر تحميل الفهرس الجديد. الفهرس السابق متاح أدناه.','New index could not load; legacy index is available below.','Nieuwe index kon niet laden; de oude index staat hieronder.']);console.error(e)}
})();
