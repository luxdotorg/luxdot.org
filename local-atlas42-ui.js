(function(){
'use strict';
const A=window.LuxDotLocalAtlas42,L=window.LuxDotLocalAtlas42Locales,G=window.LuxDotGraph33Locales,E=window.LuxDotEvidence36Locales,X=window.LuxDotEnrichment41Locales;
if(!L)return;
const params=new URLSearchParams(location.search),requested=params.get('lang')||window.LuxLang?.get?.()||document.documentElement.lang,lang=L.languages.includes(requested)?requested:'en',dir=['ar','he','fa'].includes(lang)?'rtl':'ltr',i={ar:0,en:1,nl:2}[lang]??1,srcLang=['ar','en','nl'][i],t=k=>L.lookup(lang,k),gt=k=>G?.packs[lang]?.[k]||G?.packs.en[k]||k,et=k=>E?.lookup(lang,k)||k,xt=k=>X?.lookup(lang,k)||k;
function url(path,args={},hash=''){const u=new URL('/'+path,location.origin);u.searchParams.set('lang',lang);for(const [k,v] of Object.entries(args))u.searchParams.set(k,v);return u.pathname+u.search+hash}
for(const a of document.querySelectorAll('[data-lx42-link]')){a.textContent=t('title');a.lang=lang;a.dir=dir;a.dataset.luxLocalized=lang;a.dataset.luxBiEnglish=L.lookup('en','title');a.setAttribute('translate','no');a.href=url('shaam-breda.html',a.dataset.record?{atlasRecord:a.dataset.record}:{},'#lx42')}
const host=document.getElementById('lx42');if(!host||!A)return;
host.lang=lang;host.dir=dir;host.dataset.luxLocalized=lang;host.setAttribute('translate','no');
const el=(tag,cls='',txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a};
const button=(txt,fn,cls='')=>{const b=el('button',cls,txt);b.type='button';b.onclick=fn;return b};
const localized=(tag,x,cls='')=>{const a=el(tag,cls,x[i]);a.lang=srcLang;a.dir=srcLang==='ar'?'rtl':'ltr';return a};
const anchor=(path,txt,args={},hash='')=>{const a=el('a','lx42-link',txt);a.href=url(path,args,hash);return a};
const cityName=c=>c==='chaam'?(lang==='ar'?'شام':'Chaam'):c==='breda'?(lang==='ar'?'بريدا':'Breda'):t('all');
const fmt=n=>new Intl.NumberFormat(lang,{numberingSystem:'latn',maximumFractionDigits:0}).format(n);
const h=el('h2','',t('title'));h.id='lx42-title';host.setAttribute('aria-labelledby',h.id);host.replaceChildren(h,el('p','lx42-note',gt('loading')));
Promise.all(['/data/local-atlas42.json?v=42','/data/research-quality.json?v=42'].map(u=>fetch(u).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}))).then(([batch,quality])=>{
 const model=A.build(batch,quality);if(!model)throw Error('Invalid batch');
 let city=['all','chaam','breda'].includes(params.get('atlasCity'))?params.get('atlasCity'):'all',selected=model.by.has(params.get('atlasRecord'))?params.get('atlasRecord'):model.rows[0].id;
 if(city!=='all'&&model.by.get(selected).city!==city)selected=A.filter(model,city).rows[0].id;
 let mode=params.get('atlasView')==='timeline'?'timeline':'places',eventIndex=null;
 host.replaceChildren(h,el('p','lx42-note',xt('notice')+' · '+model.date));
 if(i===1&&lang!=='en')host.append(el('p','lx42-note',t('fallback')));
 const metrics=el('div','lx42-metrics');
 for(const [n,k] of [[model.rows.length,gt('records')],[model.claims,xt('claims')],[model.refs,xt('references')]]){const box=el('div','lx42-metric');box.append(el('strong','',fmt(n)),el('span','',k));metrics.append(box)}
 const controls=el('div','lx42-controls'),citybar=el('div','lx42-group'),viewbar=el('div','lx42-group');
 citybar.setAttribute('role','group');citybar.setAttribute('aria-label',t('places'));viewbar.setAttribute('role','group');viewbar.setAttribute('aria-label',t('chrono'));
 controls.append(citybar,viewbar);
 const list=el('div','lx42-list'),detail=el('article','lx42-detail'),layout=el('div','lx42-layout');layout.append(list,detail);
 host.append(metrics,controls,layout);
 function sync(){const u=new URL(location.href);u.searchParams.set('atlasCity',city);u.searchParams.set('atlasView',mode);u.searchParams.set('atlasRecord',selected);u.hash='lx42';try{history.replaceState(null,'',u.pathname+u.search+u.hash)}catch{}}
 function renderBody(r,interactive=true){
  const d=el('div','lx42-body');d.append(localized('h3',r.title),localized('p',r.place,'lx42-place'),el('p','lx42-note',xt('before')+' '+fmt(r.before.claims)+' · '+xt('after')+' '+fmt(r.after.claims)+' · '+xt('claims')+' '+fmt(r.after.claims-r.before.claims)));
  for(const [index,e] of r.events.entries()){
   const c=e.evidence,box=el('section','lx42-event');if(interactive)box.id='lx42-event-'+index;
   box.append(el('h4','lx42-period',e.period),localized('p',c.claim),el('h5','',et('scope')),localized('p',c.scope,'lx42-scope'));
   for(const s of c.sources){const a=el('a','lx42-source',s.title);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';a.lang='en';a.dir='ltr';const loc=el('small','lx42-locator',xt('location')+' · '+s.locator);box.append(a,loc)}
   d.append(box)
  }
  const task=el('div','lx42-task');task.append(el('h4','',xt('nextQuestion')),localized('p',r.question),el('h4','',xt('nextMethod')),localized('p',r.method));d.append(task);
  if(interactive){const nav=el('div','lx42-actions');nav.append(anchor(r.id,gt('open')),anchor('knowledge-graph.html',window.LuxDotArgument39Locales?.lookup(lang,'title')||'Argument map',{argument:'1',argRecord:r.id},'#lx39'),anchor('knowledge-graph.html',window.LuxDotGap40Locales?.lookup(lang,'title')||'Documentation review',{gap:'1',gapRecord:r.id},'#lx40'),anchor('institutional-memory.html',window.LuxDotLifecycle37Locales?.lookup(lang,'title')||'Review lifecycle',{review:'1',record:r.id},'#lx37'));d.append(nav)}
  return d
 }
 const label=window.LuxDotResearchLocales29?.lookup(lang,'Print report')||'PDF',print=button('▤',()=>window.LuxDotReports?.report?.(print),'lx42-print');print.title=label;print.setAttribute('aria-label',label);
 print.__lxReportResolve=()=>{const r=model.by.get(selected),root=el('section');root.lang=lang;root.dir=dir;root.append(el('h2','',t('title')+' · '+model.date),el('p','',xt('notice')),renderBody(r,false));return {root,title:t('title')+' · '+r.title[i],scope:t('title'),source:'https://luxdot.org'+url('shaam-breda.html',{atlasRecord:r.id},'#lx42')}};
 function render(){
  const view=A.filter(model,city);citybar.replaceChildren();for(const c of ['all','chaam','breda']){const b=button(cityName(c),()=>{city=c;const rows=A.filter(model,city).rows;if(!rows.some(r=>r.id===selected))selected=rows[0].id;eventIndex=null;render();sync()});b.setAttribute('aria-pressed',String(city===c));citybar.append(b)}
  viewbar.replaceChildren();for(const v of ['places','timeline']){const b=button(t(v==='places'?'places':'chrono'),()=>{mode=v;eventIndex=null;render();sync()});b.setAttribute('aria-pressed',String(mode===v));viewbar.append(b)}
  list.replaceChildren();list.setAttribute('aria-label',t(mode==='places'?'places':'chrono'));
  if(mode==='places')for(const r of view.rows){const b=button('',()=>{selected=r.id;eventIndex=null;render();sync()},'lx42-selector');b.setAttribute('aria-pressed',String(selected===r.id));b.append(el('small','',cityName(r.city)+(r.lki?' · '+r.lki:'')),localized('span',r.title));list.append(b)}
  else for(const e of view.timeline){const r=model.by.get(e.id),b=button('',()=>{selected=e.id;eventIndex=e.index;render();sync();document.getElementById('lx42-event-'+e.index)?.scrollIntoView({block:'nearest',behavior:'auto'})},'lx42-selector');b.setAttribute('aria-pressed',String(selected===e.id&&eventIndex===e.index));b.append(el('small','',e.period+' · '+cityName(e.city)),localized('span',r.title));list.append(b)}
  detail.replaceChildren();const top=el('div','lx42-detail-top');top.append(el('span','',window.LuxDotGap40Locales?.lookup(lang,'detail')||gt('review')),print);detail.append(top,renderBody(model.by.get(selected)));
 }
 render();if(location.hash==='#lx42')requestAnimationFrame(()=>host.scrollIntoView({block:'start',behavior:'auto'}));
}).catch(()=>{host.replaceChildren(h,el('p','lx42-note',gt('error')))});
})();
