/* LX40 — filterable audit of actual documented gaps. Plans are descriptive; no status writes. */
(function(){
'use strict';
const X=window.LuxDotGap40,L=window.LuxDotGap40Locales,G=window.LuxDotGraph33,GL=window.LuxDotGraph33Locales,C=window.LuxDotCompare38,A=window.LuxDotArgument39,AL=window.LuxDotArgument39Locales,E=window.LuxDotEvidence36Locales,R=window.LuxDotLifecycle37Locales;
function mount({host,model,data,lang,dir,groupLabel}){
 const t=k=>L.lookup(lang,k),gt=k=>GL.packs[lang]?.[k]||GL.packs.en[k]||k,et=k=>E.lookup(lang,k),rt=k=>R.lookup(lang,k),fmt=n=>new Intl.NumberFormat(lang,{numberingSystem:'latn',maximumFractionDigits:0}).format(n);
 const i={ar:0,en:1,nl:2}[lang]??1,srcLang=['ar','en','nl'][i],fallback=srcLang!==lang;
 const el=(tag,cls='',txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a};
 const btn=(txt,fn,cls='')=>{const b=el('button',cls,txt);b.type='button';b.onclick=fn;return b};
 const opt=(value,txt)=>{const o=el('option','',txt);o.value=value;return o};
 const lab=(txt,input)=>{const l=el('label');l.append(el('span','',txt),input);return l};
 const title=id=>{const n=model.by.get(id),v=G.localizedTitle(n,lang);return (n.lki?n.lki+' · ':'')+v.text+(v.original?' · '+gt('original'):'')};
 function link(path,txt,args={},hash=''){const a=el('a','g40-link',txt),u=new URL('/'+path,location.origin);u.searchParams.set('lang',lang);for(const [k,v] of Object.entries(args))u.searchParams.set(k,v);a.href=u.pathname+u.search+hash;return a}
 const section=el('section','g40');section.id='lx40';section.lang=lang;section.dir=dir;section.dataset.luxLocalized=lang;section.setAttribute('translate','no');section.setAttribute('aria-labelledby','lx40-title');
 const h=el('h2','',t('title'));h.id='lx40-title';section.append(h,el('p','g40-notice',t('notice')));host.append(section);
 const scroll=()=>section.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 const audit=X.build(data,A);if(!audit){section.append(el('p','g40-notice',et('unavailable')));return {open:scroll}}
 const params=new URLSearchParams(location.search),narrow=(key,values)=>values.includes(params.get(key))?params.get(key):'';
 let active=params.get('gap')==='1'||location.hash==='#lx40',chosen=C.resolve(data,params.get('gapRecord')),kind=narrow('gapKind',X.kinds),level=narrow('gapLevel',X.levels),cluster=narrow('gapCluster',model.groups.map(g=>g.id)),limit=18;
 const search=el('input');search.type='search';search.placeholder=gt('search');search.maxLength=180;search.autocomplete='off';search.value=(params.get('gapQuery')||'').slice(0,180);
 const kindSelect=el('select'),levelSelect=el('select'),clusterSelect=el('select'),filters=el('div','g40-filters'),cards=el('div','g40-metrics'),distribution=el('div','g40-distribution'),list=el('div','g40-list'),detail=el('article','g40-detail'),status=el('p','g40-muted'),more=btn(gt('more'),()=>{limit+=30;render(false)}),print=btn('▤',()=>window.LuxDotReports?.report?.(print),'g40-square'),printLabel=window.LuxDotResearchLocales29?.lookup(lang,'Print report')||'PDF';
 print.title=printLabel;print.setAttribute('aria-label',printLabel);status.setAttribute('role','status');
 const lev=k=>k==='restricted'?rt('restricted'):t(k), gapLabel=k=>t(k)+(k==='comparison'?' · '+t('optional'):'');
 const mood={foundation:'#dcb47a',provenance:'#88b8d5',refinement:'#8bc7ad',none:'#a9c5ac',restricted:'#c5a5d6',tool:'#a5b3bb'};
 const makeMetric=(k,n,label)=>{const b=btn('',()=>{kind='';level=k;cluster='';search.value='';chosen='';changed()},'g40-metric');b.style.setProperty('--tone',mood[k]||'#e4cb91');b.append(el('strong','',fmt(n)),el('span','',label));b.dataset.level=k;return b};
 cards.append(makeMetric('',audit.counts.total,gt('records')), ...X.levels.map(k=>makeMetric(k,audit.counts.byLevel[k],lev(k))));
 kindSelect.append(opt('',gt('all')),...X.kinds.map(k=>opt(k,gapLabel(k))));levelSelect.append(opt('',gt('all')),...X.levels.map(k=>opt(k,lev(k))));clusterSelect.append(opt('',gt('all')),...model.groups.map(g=>opt(g.id,groupLabel(g))));
 const kinds=el('div','g40-kindgrid');
 for(const k of X.kinds){const b=btn('',()=>{kind=kind===k?'':k;level='';cluster='';search.value='';chosen='';changed()},'g40-kind');b.dataset.kind=k;b.append(el('span','',gapLabel(k)),el('strong','',fmt(audit.counts.byKind[k])));kinds.append(b)}
 const globalSummary=el('p','g40-summary',fmt(audit.counts.actionable)+' · '+t('actionable'));
 const reset=btn(gt('clear'),()=>{kind=level=cluster=chosen='';search.value='';changed()});
 filters.append(lab(gt('search'),search),lab(t('filter'),kindSelect),lab(t('priority'),levelSelect),lab(gt('cluster'),clusterSelect),reset);
 search.oninput=()=>{chosen='';changed()};kindSelect.onchange=()=>{kind=kindSelect.value;chosen='';changed()};levelSelect.onchange=()=>{level=levelSelect.value;chosen='';changed()};clusterSelect.onchange=()=>{cluster=clusterSelect.value;chosen='';changed()};
 const side=el('div','g40-side');side.append(status,list,more);const work=el('div','g40-work');work.append(side,detail);
 section.append(globalSummary,cards,kinds,filters,distribution,work);
 function urlFor(id=chosen){const u=new URL('/knowledge-graph.html',location.origin);u.searchParams.set('lang',lang);u.searchParams.set('gap','1');for(const [k,v] of [['gapRecord',id],['gapKind',kind],['gapLevel',level],['gapCluster',cluster],['gapQuery',search.value]])if(v)u.searchParams.set(k,v);u.hash='lx40';return u}
 function sync(){if(active){const u=urlFor();try{history.replaceState(null,'',u.pathname+u.search+u.hash)}catch{}}}
 function changed(){active=true;limit=18;render();sync()}
 function textOriginal(x){const p=el('p','',x?.[i]||'');p.lang=srcLang;p.dir=srcLang==='ar'?'rtl':'ltr';if(fallback){const d=el('div');d.append(el('small','g40-muted',et('original')+' · EN'),p);return d}return p}
 function ext(s){const a=el('a','g40-ref',s.label||s.url);if(A.safeURL(s.url)){a.href=s.url;a.target='_blank';a.rel='noopener noreferrer'}return a}
 function renderDetail(r,interactive=true){
  const d=el('div','g40-body');if(!r){d.append(el('p','g40-muted',t('empty')));return d}
  d.append(el('h3','',title(r.href)),el('p','g40-priority',lev(r.level)));
  if(r.restriction){d.append(el('p','g40-notice',AL.lookup(lang,'restricted')),textOriginal(r.restriction.reason),textOriginal(r.restriction.action));if(interactive)d.append(link('corrections.html',et('limitation')));return d}
  if(r.level==='tool'){d.append(el('p','g40-notice',t('toolNote')));if(interactive)d.append(link(r.href,gt('open')));return d}
  d.append(el('p','g40-muted',AL.lookup(lang,'claims')+' · '+fmt(r.counts.claims)+'  |  '+et('references')+' · '+fmt(r.counts.references)+'  |  '+AL.lookup(lang,'comparisons')+' · '+fmt(r.counts.comparison)));
  if(r.date)d.append(el('p','g40-muted',et('date')+' · '+r.date));
  if(!r.gaps.length)d.append(el('p','',t('none')));
  for(const g of r.gaps){const box=el('section','g40-task'),label=el('h4','',gapLabel(g.kind)+(g.refs.length||g.kind==='role'?' · '+fmt(g.count):''));box.append(label,el('p','',t('plan'+g.kind[0].toUpperCase()+g.kind.slice(1))));
   if(g.refs.length){const fold=el('details');if(!interactive)fold.open=true;fold.append(el('summary','',et('references')+' · '+fmt(g.refs.length)));const rows=el('ul');for(const ref of g.refs){const li=el('li');li.append(ext(ref));if(interactive&&ref.node)li.append(link('knowledge-graph.html',AL.lookup(lang,'title'),{argument:'1',argRecord:r.href,argNode:ref.node},'#lx39'));rows.append(li)}fold.append(rows);box.append(fold)}
   if(interactive&&g.kind==='role')for(const node of [...new Set(g.nodes)])box.append(link('knowledge-graph.html',AL.lookup(lang,'title'),{argument:'1',argRecord:r.href,argNode:node},'#lx39'));
   d.append(box)}
  if(interactive){const nav=el('div','g40-actions');nav.append(link(r.href,gt('open')),link('knowledge-graph.html',AL.lookup(lang,'title'),{argument:'1',argRecord:r.href},'#lx39'),link('knowledge-graph.html',et('title'),{evidence:'1',record:r.href},'#lx36'),link('institutional-memory.html',rt('title'),{review:'1',record:r.href},'#lx37'));d.append(nav)}
  return d
 }
 function renderDistribution(){distribution.replaceChildren(el('h3','',gt('cluster')+' · '+t('actionable')));const grid=el('div','g40-bars');
  for(const g of model.groups){const rs=audit.records.filter(r=>r.cluster===g.id),sum=X.summary(rs);if(!rs.length)continue;const b=btn('',()=>{cluster=cluster===g.id?'':g.id;chosen='';changed()},'g40-bar');b.setAttribute('aria-pressed',String(g.id===cluster));const row=el('span','g40-barrow');row.append(el('span','',groupLabel(g)),el('strong','',fmt(sum.actionable)+' / '+fmt(sum.total)));const track=el('span','g40-track'),fill=el('span','g40-fill');fill.style.width=(sum.actionable/sum.total*100)+'%';fill.style.background=g.color||'#91bfaa';track.append(fill);b.append(row,track);grid.append(b)}distribution.append(grid)
 }
 function render(refreshDetail=true){kindSelect.value=kind;levelSelect.value=level;clusterSelect.value=cluster;for(const b of cards.children)b.setAttribute('aria-pressed',String(b.dataset.level===level));for(const b of kinds.children)b.setAttribute('aria-pressed',String(b.dataset.kind===kind));renderDistribution();
  const ids=new Set(G.search(model,search.value,lang).map(n=>n.href)),rows=X.filter(audit,{ids,kind,level,cluster});status.textContent=fmt(rows.length)+' / '+fmt(audit.records.length)+' · '+gt('records');
  if(!rows.some(r=>r.href===chosen))chosen=rows[0]?.href||'';
  list.replaceChildren();for(const r of rows.slice(0,limit)){const b=btn('',()=>{chosen=r.href;active=true;render();sync()},'g40-record');b.setAttribute('aria-pressed',String(r.href===chosen));b.style.setProperty('--tone',mood[r.level]);b.append(el('span','',title(r.href)),el('small','',lev(r.level)+(['restricted','tool'].includes(r.level)?'':' · '+fmt(r.gaps.filter(g=>g.kind!=='comparison').length))));list.append(b)}
  if(!rows.length)list.append(el('p','',t('empty')));more.hidden=rows.length<=limit;
  if(refreshDetail){detail.replaceChildren();const head=el('div','g40-detailhead');head.append(el('h3','',t('detail')));if(chosen&&!['restricted','tool'].includes(audit.by.get(chosen)?.level))head.append(print);detail.append(head,renderDetail(audit.by.get(chosen)))}
 }
 print.__lxReportResolve=()=>{const r=audit.by.get(chosen);if(!r||r.restriction||r.level==='tool')return null;const root=el('section');root.lang=lang;root.dir=dir;root.append(el('h2','',t('title')),el('p','',t('notice')),renderDetail(r,false));const u=urlFor(r.href);return {root,title:t('title')+' · '+title(r.href),scope:t('title'),source:'https://luxdot.org'+u.pathname+u.search+u.hash}};
 function open(id){active=true;if(id){chosen=C.resolve(data,id);kind=level=cluster='';search.value='';limit=18;render()}sync();scroll()}
 // A direct selected dossier must remain selectable even when outside the first page.
 if(chosen){const index=X.filter(audit,{ids:new Set(G.search(model,search.value,lang).map(n=>n.href)),kind,level,cluster}).findIndex(r=>r.href===chosen);if(index>=limit)limit=index+1}
 render();return {open};
}
window.LuxDotGap40UI={mount};
})();
