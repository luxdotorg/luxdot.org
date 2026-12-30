/* LX35 read-only intelligence dashboard and local editorial queue. */
(function(){
'use strict';
const I=window.LuxDotIntel35,L=window.LuxDotIntel35Locales,G=window.LuxDotGraph33,LG=window.LuxDotGraph33Locales;
const storageKey='luxdot.intel35.review';
function mount({host,model,data,lang,dir,getIds,groupLabel,showRecord,showPair,inspectEvidence,showCompare}){
 const t=k=>L.lookup(lang,k),gt=k=>LG.packs[lang]?.[k]||LG.packs.en[k]||k,fmt=n=>new Intl.NumberFormat(lang,{numberingSystem:'latn'}).format(n);
 const e=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a};
 const nodeTitle=id=>{const n=model.by.get(id),title=G.localizedTitle(n,lang);return (n.lki?n.lki+' · ':'')+title.text+(title.original?' · '+gt('original'):'')};
 function link(id,text=nodeTitle(id)){const a=e('a','',text),u=new URL('/'+id,location.origin);u.searchParams.set('lang',lang);a.href=u.pathname+u.search;return a}
 const btn=(label,fn,cls='')=>{const b=e('button',cls,label);b.type='button';b.onclick=fn;return b};
 const opt=(value,text)=>{const x=e('option','',text);x.value=value;return x};
 const label=(txt,field)=>{const l=e('label');l.append(e('span','',txt),field);return l};
 const section=e('section','li35');section.id='lx35';section.lang=lang;section.dir=dir;section.dataset.luxLocalized=lang;section.setAttribute('translate','no');section.setAttribute('aria-labelledby','lx35-title');
 const h=e('h2','',t('title'));h.id='lx35-title';const head=e('header','li35-head');head.append(h,e('p','',t('caveat')));
 const metrics=e('div','li35-metrics'),tabs=e('nav','li35-tabs'),tabButtons=new Map(),controls=e('div','li35-controls'),results=e('div','li35-results'),status=e('p','li35-status');status.setAttribute('role','status');
 const search=e('input');search.type='search';search.placeholder=gt('search');search.maxLength=160;
 const scope=e('select');scope.append(opt('all',t('allScope')),opt('map',t('currentScope')));
 const category=e('select');category.append(opt('',gt('all')),...I.categories.map(k=>opt(k,t(k))));
 const more=btn(gt('more'),()=>{limit+=24;render()});
 const scopeLabel=label(t('coverage'),scope),categoryLabel=label(t('gaps'),category);
 controls.append(scopeLabel,label(gt('search'),search),categoryLabel,btn(t('reset'),()=>{search.value='';scope.value='all';category.value='';limit=24;render()}));
 let tab='gaps',limit=24,drafts={},available=true,selectedId='';
 try{drafts=I.validDrafts(JSON.parse(localStorage.getItem(storageKey)||'{}'),data)}catch{available=false}
 const storageStatus=e('p','li35-status');storageStatus.setAttribute('role','status');
 const exportButton=btn(t('export'),()=>exportQueue());
 for(const key of ['gaps','proposals','coverage','queue']){const b=btn(t(key),()=>{tab=key;if(key==='queue')scope.value='all';limit=24;selectedId='';render()});tabButtons.set(key,b);tabs.append(b)}
 const method=e('details','li35-method');method.append(e('summary','',t('inspect')+' · '+t('method').split(/[:：]/)[0]),e('p','',t('method')),e('p','',t('gapNotice')),e('p','',t('scopeNote')),e('p','',t('taskNotice')));
 section.append(head,metrics,tabs,controls,status,results,more,method,e('p','li35-note',t('localOnly')),storageStatus);
 if(!data.triageAvailable)section.insertBefore(e('p','li35-warning',t('unavailable')),metrics);
 host.append(section);
 search.oninput=()=>{limit=24;selectedId='';render()};scope.onchange=category.onchange=()=>{limit=24;selectedId='';render()};
 function getData(){return I.scope(data,model,tab==='queue'||scope.value==='all'?null:getIds())}
 function matches(ids){const term=G.normalize(search.value);if(!term)return true;return term.split(/\s+/).every(q=>ids.some(id=>{const n=model.by.get(id);return G.normalize([id,n?.lki,n?.title,...(n?.labels||[]),n&&nodeTitle(id)].join(' ')).includes(q)}))}
 function metric(k,n,fn){const b=btn('',fn,'li35-metric');b.append(e('strong','',fmt(n)),e('span','',t(k)));return b}
 function renderMetrics(s){metrics.replaceChildren(...['unlinked','unclassified','awaiting'].map(k=>metric(k,s.counts[k],()=>{tab='gaps';category.value=k;search.value='';limit=24;render()})),metric('proposals',s.proposals.length,()=>{tab='proposals';category.value='';search.value='';limit=24;render()}),metric('cross',s.crossPairs,()=>{tab='coverage';search.value='';limit=24;render()}))}
 function draftFor(id){return drafts[id]||null}
 function persist(id,d){
  if(!available){storageStatus.textContent=gt('error');return false}
  const next={...drafts};if(d)next[id]=d;else delete next[id];
  try{const valid=I.validDrafts(next,data);if(d&&!valid[id])throw Error('queue limit');localStorage.setItem(storageKey,JSON.stringify(valid));drafts=valid;storageStatus.textContent=t('saved');return true}catch{storageStatus.textContent=gt('error');return false}
 }
 function reviewControls(id,statusEl){
  const wrap=e('div','li35-review'),box=e('textarea');box.maxLength=600;box.rows=2;box.placeholder=t('note');box.value=draftFor(id)?.note||'';box.setAttribute('aria-label',t('note'));
  const actions=e('div','li35-actions'),saveState=state=>{if(persist(id,{status:state,note:box.value,updated:new Date().toISOString()})){statusEl.textContent=t(state);updateTabs();if(tab==='queue')render()}};
  actions.append(btn(t('queueAdd'),()=>saveState('queued')),btn(t('defer'),()=>saveState('deferred')),btn(t('remove'),()=>{if(persist(id,null)){statusEl.textContent='';box.value='';updateTabs();if(tab==='queue')render()}}));
  wrap.append(e('p','li35-note',t('taskNotice')),label(t('note'),box),actions,e('p','li35-note',t('localOnly')));if(!available)wrap.querySelectorAll('button,textarea').forEach(x=>x.disabled=true);
  return wrap;
 }
 function statusTag(id){const p=e('p','li35-draft',draftFor(id)?t(draftFor(id).status):'');p.setAttribute('aria-live','polite');return p}
 function details(id,body,st){const d=e('details','li35-details');d.append(e('summary','',t('inspect')),body,reviewControls(id,st));if(selectedId===id)d.open=true;d.ontoggle=()=>{if(d.open)selectedId=id};return d}
 function gapCard(g){
  const n=model.by.get(g.href),a=e('article','li35-card'),h=e('h3');h.append(link(g.href));const tags=e('div','li35-tags');
  for(const k of g.types)tags.append(e('span','',t(k)));
  const st=statusTag(g.id),body=e('div','li35-basis');body.append(e('p','',t('gapNotice')),e('p','',gt('degree')+' · '+fmt(n.degree)),e('p','',groupLabel(model.groupBy.get(n.cluster))),btn(t('map'),()=>showRecord(g.href)));
  a.append(h,tags,st,details(g.id,body,st));return a
 }
 function proposalBody(p,interactive=true){
  const box=e('div','li35-basis'),ends=e('div','li35-pair');ends.append(link(p.a),e('span','li35-separator','·'),link(p.b));
  box.append(ends,e('p','li35-warning',t('caveat')),e('p','',t('directMissing')),e('p','',t('domains')+': '+p.domains.map(d=>LG.domains[lang][d]||d).join(' · ')));
  box.append(e('h4','',t('basis')+' · '+fmt(p.bridges.length)));
  for(const br of p.bridges){
   const row=e('article','li35-bridge'),h=e('strong');h.append(link(br.href));row.append(h);
   for(const [id,kinds,key] of [[p.a,br.aKinds,br.aKey],[p.b,br.bKinds,br.bKey]]){const r=e('p');r.append(link(id),e('span','',' · '+kinds.map(gt).join(' · ')));if(interactive&&inspectEvidence&&window.LuxDotEvidence36Locales)r.append(btn(window.LuxDotEvidence36Locales.lookup(lang,'evidence'),()=>inspectEvidence(key)));row.append(r)}
   box.append(row);
  }
  box.append(e('p','',t('review')));if(interactive)box.append(btn(t('map'),()=>showPair(p.id),'li35-map'));if(interactive&&showCompare&&window.LuxDotCompare38Locales)box.append(btn(window.LuxDotCompare38Locales.lookup(lang,'title'),()=>showCompare(p.a,p.b)));
  return box;
 }
 function proposalCard(p){
  const a=e('article','li35-card li35-proposal'),h=e('h3','',nodeTitle(p.a)+' · '+nodeTitle(p.b)),st=statusTag(p.id),tag=e('div','li35-tags');
  tag.append(e('span','li35-amber',t('directMissing')),e('span','',fmt(p.bridges.length)+' · '+t('basis')));a.append(h,tag,st,details(p.id,proposalBody(p),st));return a
 }
 function coverageTable(s){
  const div=e('div','li35-tablewrap'),table=e('table'),thead=e('thead'),r=e('tr');
  for(const k of [gt('cluster'),gt('records'),t('internal'),t('cross'),t('unlinked'),t('unclassified'),t('awaiting'),t('scoped')]){const th=e('th','',k);th.scope='col';r.append(th)}thead.append(r);table.append(thead);const body=e('tbody');
  for(const g of s.coverage){const row=e('tr'),th=e('th','',groupLabel(model.groupBy.get(g.cluster)));th.scope='row';row.append(th);for(const n of [g.records,g.internal,g.cross,g.unlinked,g.unclassified,g.awaiting,g.scoped])row.append(e('td','',fmt(n)));body.append(row)}table.append(body);div.append(table);return div
 }
 function updateTabs(){for(const [k,b] of tabButtons){b.setAttribute('aria-pressed',String(tab===k));b.textContent=t(k)+(k==='queue'?' · '+fmt(Object.keys(drafts).length):'')}}
 function render(){
  const s=getData();renderMetrics(s);updateTabs();scope.disabled=tab==='queue';categoryLabel.hidden=tab!=='gaps';search.disabled=tab==='coverage';results.replaceChildren();let items=[],cards=[];
  if(tab==='gaps'){items=s.gaps.filter(g=>(!category.value||g.types.includes(category.value))&&matches([g.href]));cards=items.slice(0,limit).map(gapCard);status.textContent=fmt(items.length)+' / '+fmt(s.nodes.length)+' · '+t('gaps')+' · '+t('gapNotice')}
  else if(tab==='proposals'){items=s.proposals.filter(p=>matches([p.a,p.b,...p.bridges.map(b=>b.href)]));cards=items.slice(0,limit).map(proposalCard);status.textContent=fmt(items.length)+' · '+t('proposals')+' · '+t('caveat')}
  else if(tab==='coverage'){status.textContent=fmt(s.nodes.length)+' '+gt('records')+' · '+fmt(s.edges.length)+' '+gt('pairs')+' · '+fmt(s.crossPairs)+' '+t('cross');results.append(coverageTable(s));more.hidden=true;return}
  else {items=Object.keys(drafts).filter(id=>{const p=data.byProposal.get(id),g=data.byGap.get(id);return matches(p?[p.a,p.b]:g?[g.href]:[])}).sort((a,b)=>(drafts[b].updated||'').localeCompare(drafts[a].updated||''));status.textContent=fmt(items.length)+' · '+t('queue')+' · '+t('localOnly');results.append(exportButton);exportButton.disabled=!items.length;cards=items.slice(0,limit).map(id=>data.byProposal.has(id)?proposalCard(data.byProposal.get(id)):gapCard(data.byGap.get(id)))}
  if(!cards.length)results.append(e('p','li35-empty',tab==='proposals'&&!data.triageAvailable?t('unavailable'):t('empty')));else results.append(...cards);more.hidden=items.length<=limit;
 }
 function exportQueue(){
  if(!Object.keys(drafts).length)return;const entries=Object.entries(drafts).map(([id,d])=>({id,type:data.byProposal.has(id)?'comparison-proposal':'indexing-gap',status:d.status,note:d.note,updated:d.updated})),blob=new Blob([JSON.stringify({schema:'luxdot.local-research-review.v1',notice:'Local draft only; not verified research or a published relationship.',entries},null,2)],{type:'application/json'});
  const u=URL.createObjectURL(blob),a=e('a');a.href=u;a.download='LuxDot-review-queue.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),4000);
 }
 function open(id){
  if(id){scope.value='all';category.value='';search.value=id;tab=data.gaps.some(g=>g.href===id)?'gaps':'proposals';selectedId='gap:'+id;limit=24}
  render();section.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
 function reportFor(id){const p=data.byProposal.get(id);return p?proposalBody(p,false):null}
 render();return {section,open,render,reportFor,proposalBody};
}
window.LuxDotIntel35UI={mount};
})();
