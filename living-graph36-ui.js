/* LX36 · evidence register. Read only; the graph is not changed by browsing or printing. */
(function(){
'use strict';
const E=window.LuxDotEvidence36,L=window.LuxDotEvidence36Locales,G=window.LuxDotGraph33,GL=window.LuxDotGraph33Locales,IL=window.LuxDotIntel35Locales;
function mount({host,model,data,lang,dir,getView,showEdge,showRecord,showCompare,showArgument,showGaps}){
 const t=k=>L.lookup(lang,k),gt=k=>GL.packs[lang]?.[k]||GL.packs.en[k]||k,it=k=>IL.lookup(lang,k),fmt=n=>new Intl.NumberFormat(lang,{numberingSystem:'latn',maximumFractionDigits:0}).format(n);
 const i={ar:0,en:1,nl:2}[lang]??1,sourceLang=['ar','en','nl'][i],fallback=sourceLang!==lang;
 const el=(tag,cls='',text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text!==undefined)a.textContent=text;return a};
 const btn=(txt,fn,cls='')=>{const b=el('button',cls,txt);b.type='button';b.onclick=fn;return b};
 const recordTitle=id=>{const n=model.by.get(id),v=G.localizedTitle(n,lang);return (n.lki?n.lki+' · ':'')+v.text+(v.original?' · '+gt('original'):'')};
 function link(id){const a=el('a','',recordTitle(id));const u=new URL('/'+id,location.origin);u.searchParams.set('lang',lang);a.href=u.pathname+u.search;return a}
 function external(s){const a=el('a','le36-source',s.label||s.title||s.url);if(E.url(s.url)){a.href=s.url;a.target='_blank';a.rel='noopener noreferrer'}return a}
 function sourceClass(s){const x=el('small','le36-muted',s.class||'');x.lang='en';x.dir='ltr';return x}
 function translated(x){const p=el('p','le36-text',x[i]);p.lang=sourceLang;p.dir=i===0?'rtl':'ltr';if(fallback){const note=el('small','le36-fallback',t('original')+' · EN');const d=el('div');d.append(note,p);return d}return p}
 const review=s=>s?.review==='checked-for-scoped-claim'?t('checked'):s?.review==='context-reviewed'?t('context'):t('unverified');
 const section=el('section','le36');section.id='lx36';section.lang=lang;section.dir=dir;section.dataset.luxLocalized=lang;section.setAttribute('translate','no');section.setAttribute('aria-labelledby','lx36-title');const h=el('h2','',t('title'));h.id='lx36-title';section.append(h,el('p','le36-warning',t('caveat')));
 host.append(section);
 if(!data){section.append(el('p','le36-warning',t('unavailable')));return {open:()=>section.scrollIntoView(),render(){},reportPair(){return el('p','',t('unavailable'))},reportRecord(){return el('p','',t('unavailable'))}}}
 const metrics=el('div','le36-metrics'),tabs=el('div','le36-tabs'),tools=el('div','le36-tools'),status=el('p','le36-status'),results=el('div','le36-results');
 status.setAttribute('role','status');
 let tab='register',limit=18,chosen='',filter='',query='',scope='all';
 const choices=new Map(),metricBtns=new Map();
 for(const k of E.categories){const n=el('strong'),b=btn('',()=>{tab='register';filter=k;query=search.value='';chosen='';limit=18;render()},'le36-metric');b.append(n,el('span','',t(k)));metrics.append(b);metricBtns.set(k,n)}
 for(const k of ['register','references','dossiers']){const b=btn(t(k),()=>{tab=k;filter='';query=search.value='';chosen='';limit=18;render()},'le36-tab');choices.set(k,b);tabs.append(b)}
 const select=el('select'),sc=el('select'),search=el('input');search.type='search';search.placeholder=gt('search');search.maxLength=180;
 const opt=(v,s)=>{const o=el('option','',s);o.value=v;return o};
 select.append(opt('',gt('all')),...E.categories.map(k=>opt(k,t(k))));sc.append(opt('all',it('allScope')),opt('current',it('currentScope')));
 function label(txt,c){const x=el('label');x.append(el('span','',txt),c);return x}
 const filterLabel=label(gt('relation'),select);
 sc.onchange=()=>{scope=sc.value;chosen='';limit=18;render()};select.onchange=()=>{filter=select.value;chosen='';limit=18;render()};search.oninput=()=>{query=search.value;chosen='';limit=18;render()};
 tools.append(label(it('coverage'),sc),label(gt('search'),search),filterLabel,btn(it('reset'),()=>{tab='register';scope=sc.value='all';filter=select.value='';query=search.value='';chosen='';limit=18;render()}));
 const more=btn(gt('more'),()=>{limit+=30;render()});more.textContent=gt('more');
 const method=el('details','le36-method');method.append(el('summary','',t('limitation')),el('p','',t('exact')),el('p','',t('caveat')),el('p','',it('gapNotice')));
 section.append(metrics,tabs,tools,status,results,more,method);
 function getScope(){const v=getView();return scope==='current'?E.scope(data,v.ids,v.edges):E.scope(data)}
 const match=(...v)=>G.normalize(v.join(' ')).includes(G.normalize(query));
 const idmatch=id=>match(id,recordTitle(id),model.by.get(id).title,...model.by.get(id).labels);
 function block(title,content){const d=el('section','le36-block');d.append(el('h4','',title),content);return d}
 function claim(c,date){const a=el('article','le36-claim');a.append(el('strong','',c.status==='documented-interpretation'?t('interpretation'):t('claim')),translated(c.claim),block(t('scope'),translated(c.scope)));if(date)a.append(el('small','',t('date')+' · '+date));const refs=el('ul','le36-ref-list');for(const s of c.sources){const li=el('li');li.append(external(s));if(s.class)li.append(sourceClass(s));refs.append(li)}a.append(refs);return a}
 function restriction(r){if(!r?.triage||r.triage.state==='scoped')return null;const p=el('div','le36-restriction');p.append(el('strong','',t('limitation')),translated(r.triage.reason),translated(r.triage.action));return p}
 function comparison(r){if(!r?.comparison)return null;const c=r.comparison,d=el('div','le36-counter');d.append(el('h4','',t('counter')),translated(c.question),translated(c.counter),block(t('test'),translated(c.test)));for(const k of ['support_sources','counter_sources']){const refs=el('ul','le36-ref-list');for(const s of Array.isArray(c[k])?c[k]:[]){if(!E.url(s?.url))continue;const li=el('li');li.append(external(s));if(s.class)li.append(sourceClass(s));refs.append(li)}if(refs.children.length)d.append(block(k==='counter_sources'?t('counter'):t('references'),refs))}return d}
 function endpointInfo(id,claims,s){const r=data.records.get(id),d=el('section','le36-endpoint'),heading=el('h4');heading.append(link(id));d.append(heading,el('span','le36-pill',review(s)));if(s?.class)d.append(sourceClass(s));if(!claims.length)d.append(el('p','le36-muted',t('noClaim')));else for(const c of claims)d.append(claim(c,r.date));return d}
 function pairBody(p,interactive=false){const d=el('div','le36-detail');const title=el('h3');title.append(link(p.a),el('span','',' · '),link(p.b));d.append(title,el('p','le36-warning',t('caveat')),el('p','le36-pill',t(p.category)));
 for(const x of p.triage){const w=restriction(data.records.get(x));if(w){w.prepend(link(x));d.append(w)}}
 for(const s of p.shared){const x=el('section','le36-shared'),h=el('h4');h.append(external(s));x.append(h,el('small','le36-muted',s.url));const endpoints=el('div','le36-endpoints');endpoints.append(endpointInfo(p.a,s.aClaims,s.a),endpointInfo(p.b,s.bClaims,s.b));x.append(endpoints);d.append(x)}
 if(!p.shared.length)d.append(el('p','le36-muted',t('other')));
 if(p.edge.editorial?.length){const list=el('ul','le36-ref-list');for(const x of p.edge.editorial){const li=el('li');li.append(link(x.from),el('span','',' → '),link(x.to),el('small','le36-muted',gt('editorial')+' · '+x.relationship));list.append(li)}d.append(block(gt('editorial'),list))}
 if(p.edge.questions?.length){const z=el('div');for(const x of p.edge.questions){if(Array.isArray(x.question)&&Array.isArray(x.method))z.append(translated(x.question),block(t('test'),translated(x.method)))}d.append(block(gt('questions'),z))}
 if(p.edge.navigation?.length){const z=el('div');for(const x of p.edge.navigation){const r=el('p');r.append(link(x.parent),el('span','',' / '),link(x.child));z.append(r)}d.append(block(gt('navigation'),z))}
 if(interactive&&showCompare&&window.LuxDotCompare38Locales)d.append(btn(window.LuxDotCompare38Locales.lookup(lang,'title'),()=>showCompare(p.a,p.b)));
 if(interactive)d.append(btn(it('map'),()=>showEdge(p.id)),btn(t('dossier')+' · '+recordTitle(p.a),()=>openRecord(p.a)),btn(t('dossier')+' · '+recordTitle(p.b),()=>openRecord(p.b)));
 return d}
 function recordBody(r,interactive=false){const d=el('div','le36-detail'),h=el('h3');h.append(link(r.href));d.append(h,el('p','le36-warning',t('caveat')));if(interactive&&showArgument&&window.LuxDotArgument39Locales)d.append(btn(window.LuxDotArgument39Locales.lookup(lang,'title'),()=>showArgument(r.href)));if(interactive&&showGaps&&window.LuxDotGap40Locales)d.append(btn(window.LuxDotGap40Locales.lookup(lang,'title'),()=>showGaps(r.href)));if(r.date)d.append(el('p','le36-muted',t('date')+' · '+r.date));const rest=restriction(r);if(rest)d.append(rest);for(const c of r.claims)d.append(claim(c,r.date));if(!r.claims.length)d.append(el('p','le36-muted',r.registered?it('unscoped'):it('noRegister')));const comp=comparison(r);if(comp)d.append(comp);
 const l=el('ul','le36-ref-list');for(const s of r.listed.values()){const li=el('li');li.append(external(s),el('small','le36-muted',review(s)));if(s.class)li.append(sourceClass(s));l.append(li)}d.append(block(t('references')+' · '+fmt(r.listed.size),l));if(!r.registered)d.append(el('p','le36-muted',it('gapNotice')));if(interactive)d.append(btn(it('map'),()=>showRecord(r.href)));return d}
 function sourceBody(s,interactive=false){const d=el('div','le36-detail'),h=el('h3');h.append(external(s));d.append(h,el('p','le36-muted',s.url),el('p','le36-warning',t('caveat')),el('p','',fmt(s.occurrences.length)+' · '+t('sourceOccurrences')));
 for(const o of s.occurrences){const x=endpointInfo(o.href,o.claims,o);if(interactive)x.append(btn(t('dossier'),()=>openRecord(o.href)));d.append(x)}return d}
 function reportButton(title,body){const b=btn('▤',()=>window.LuxDotReports?.report?.(b),'le36-print');const txt=window.LuxDotResearchLocales29?.lookup(lang,'Print report')||'PDF';b.setAttribute('aria-label',txt);b.title=txt;b.__lxReportResolve=()=>({root:body(),title:t('title')+' · '+title,scope:'index',source:'https://luxdot.org/knowledge-graph.html'});return b}
 function card(id,title,content,labelText){const a=el('article','le36-card'),head=el('div','le36-card-head'),h=el('h3');h.append(typeof title==='string'?document.createTextNode(title):title);head.append(h,reportButton(typeof title==='string'?title:title.textContent,()=>content(false)));a.append(head,el('span','le36-pill',labelText));const d=el('details');d.append(el('summary','',it('inspect')));const load=()=>{if(d.open&&d.children.length===1){d.append(content(true));chosen=id}};d.ontoggle=load;if(chosen===id){d.open=true;load()}a.append(d);return a}
 function render(){const s=getScope();for(const k of E.categories)metricBtns.get(k).textContent=fmt(s.counts[k]);for(const [k,b] of choices)b.setAttribute('aria-pressed',String(tab===k));filterLabel.hidden=tab!=='register';select.value=filter;results.replaceChildren();let items=[];
 if(tab==='register'){items=s.pairs.filter(p=>(!filter||p.category===filter)&&(!query||idmatch(p.a)||idmatch(p.b)||match(p.id,...p.shared.flatMap(x=>[x.label,x.url]))));status.textContent=fmt(items.length)+' / '+fmt(s.pairs.length)+' · '+t('register');for(const p of items.slice(0,limit))results.append(card(p.id,recordTitle(p.a)+' · '+recordTitle(p.b),interactive=>pairBody(p,interactive),t(p.category)))}
 else if(tab==='dossiers'){items=s.records.filter(r=>!query||idmatch(r.href));status.textContent=fmt(items.length)+' / '+fmt(s.records.length)+' · '+t('dossiers')+' · '+fmt(s.claims)+' '+t('claim');for(const r of items.slice(0,limit))results.append(card(r.href,link(r.href),interactive=>recordBody(r,interactive),fmt(r.claims.length)+' · '+t('claim')+' / '+fmt(r.listed.size)+' · '+t('references')))}
 else{items=s.sources.filter(r=>!query||match(r.label,r.url)||r.occurrences.some(o=>idmatch(o.href)));status.textContent=fmt(items.length)+' / '+fmt(s.sources.length)+' · '+t('references');for(const r of items.slice(0,limit))results.append(card(r.url,external(r),interactive=>sourceBody(r,interactive),fmt(r.occurrences.length)+' · '+t('sourceOccurrences')))}
 if(!items.length)results.append(el('p','le36-muted',it('empty')));more.hidden=items.length<=limit
 }
 function scroll(){section.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
 function openPair(id){if(!data.byPair.has(id))return;tab='register';scope=sc.value='all';filter='';query=search.value=id;chosen=id;limit=18;render();scroll()}
 function openRecord(id){if(!data.records.has(id))return;tab='dossiers';scope=sc.value='all';filter='';query=search.value=id;chosen=id;limit=18;render();scroll()}
 function open(){render();scroll()}
 render();return {open,openPair,openRecord,render,reportPair:id=>data.byPair.has(id)?pairBody(data.byPair.get(id),false):null,reportRecord:id=>data.records.has(id)?recordBody(data.records.get(id),false):null}
}
window.LuxDotEvidence36UI={mount};
})();
