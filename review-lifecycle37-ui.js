/* LX37. Read-only published metadata + device-local editorial work. */
(async()=>{
'use strict';
const host=document.getElementById('lx37');if(!host)return;
const G=window.LuxDotGraph33,L=window.LuxDotGraph33Locales,C=window.LuxDotLifecycle37,R=window.LuxDotLifecycle37Locales,I=window.LuxDotIntel35Locales,E=window.LuxDotEvidence36Locales;
const p=new URLSearchParams(location.search),requested=p.get('lang')||window.LuxLang?.get?.()||document.documentElement.lang,lang=R.languages.includes(requested)?requested:'en',dir=['ar','he','fa'].includes(lang)?'rtl':'ltr';
host.lang=lang;host.dir=dir;host.dataset.luxLocalized=lang;host.setAttribute('translate','no');
const t=k=>R.lookup(lang,k),g=k=>L.packs[lang]?.[k]||L.packs.en[k],i=k=>I.lookup(lang,k),e36=k=>E.lookup(lang,k),num=n=>new Intl.NumberFormat(lang,{numberingSystem:'latn'}).format(n);
const el=(tag,txt,cls)=>{const a=document.createElement(tag);if(txt!==undefined)a.textContent=txt;if(cls)a.className=cls;return a};
const button=(txt,fn,cls)=>{const b=el('button',txt,cls);b.type='button';b.onclick=fn;return b};
const link=(path,txt,args={})=>{const a=el('a',txt);const u=new URL('/'+path,location.origin);u.searchParams.set('lang',lang);Object.entries(args).forEach(([k,v])=>u.searchParams.set(k,v));a.href=u.pathname+u.search;return a};
const info=(name,value)=>{const d=el('div',undefined,'rl37-fact');d.append(el('small',name),el('strong',value));return d};
const code=x=>{const c=el('code',x);c.dir='ltr';return c};
const date=x=>{const c=el('time',x);c.dir='ltr';return c};
const title=n=>G.localizedTitle(n,lang).text;
const titleNode=n=>{const l=G.localizedTitle(n,lang),b=el('bdi',l.text);if(l.original){b.title=g('original');b.lang='en'}return b};
const get=async path=>{const r=await fetch(path);if(!r.ok)throw Error(r.status);return r.json()};
const intro=el('div',undefined,'rl37-title');intro.append(el('h2',t('title')),el('p',t('limit')));host.setAttribute('aria-label',t('title'));host.replaceChildren(intro,el('p',g('loading')));
let model,data;
try{const [db,clusters,manifest,editions,ledger,quality,memory]=await Promise.all([get('/data/semantic-network.json?v=42'),get('/data/luxdot-2-clusters.json'),get('/research-manifest.json'),get('/data/research-excerpts29.json?v=32'),get('/data/research-lifecycle.json?v=42'),get('/data/research-quality.json?v=42'),get('/data/institutional-memory.json?v=42')]);model=G.build(db,clusters,manifest,editions.records);data=C.build(model,ledger,quality,memory);if(!data)throw Error('metadata mismatch')}catch(err){host.replaceChildren(intro,el('p',t('unavailable'),'im-notice'));console.warn('LX37',err);return}
let drafts={},storage=true;const key='luxdot.lifecycle37.drafts';try{drafts=C.loadDrafts(JSON.parse(localStorage.getItem(key)||'{}'),data)}catch{storage=false}
const metrics=el('div',undefined,'rl37-metrics'),filters=el('div',undefined,'rl37-filters'),query=el('input'),category=el('select'),count=el('p',undefined,'im-caption'),list=el('div',undefined,'rl37-list'),pager=el('div',undefined,'rl37-actions'),detail=el('article',undefined,'rl37-detail'),wrapper=el('div',undefined,'rl37-grid'),catalog=el('div',undefined,'rl37-catalog');
let page=0,selected='',currentCategory='';
const lab=(txt,input)=>{const l=el('label');l.append(el('span',txt),input);return l};
function opt(k,name){const o=el('option',name);o.value=k;category.append(o)}
opt('',g('all'));for(const c of C.categories){opt(c,t(c));const b=button('',()=>{currentCategory=c;category.value=c;page=0;renderCatalog()});b.dataset.category=c;b.append(el('strong',num(data.counts[c])),el('span',t(c)));metrics.append(b)}
query.type='search';query.placeholder=g('search');query.autocomplete='off';query.oninput=()=>{page=0;renderCatalog()};category.onchange=()=>{currentCategory=category.value;page=0;renderCatalog()};
count.setAttribute('role','status');filters.append(lab(g('search'),query),lab(t('reviewStatus'),category));
catalog.append(filters,count,list,pager);wrapper.append(catalog,detail);
const meta=el('p',undefined,'rl37-meta');meta.append(t('currentDate')+' ',date(data.today),' · '+t('baseline')+' ',date(data.snapshot),' · ',num(data.records.length)+' '+g('records'));
const scope=el('p',t('policy'),'im-notice');host.replaceChildren(intro,meta,metrics,scope,wrapper);
function renderCatalog(){
 for(const b of metrics.children)b.setAttribute('aria-pressed',String(b.dataset.category===currentCategory));
 const found=G.search(model,query.value,lang).map(n=>data.by.get(n.href)).filter(r=>r&&(!currentCategory||r.category===currentCategory));
 found.sort((a,b)=>C.categories.indexOf(a.category)-C.categories.indexOf(b.category)||(a.due||'9999').localeCompare(b.due||'9999')||title(model.by.get(a.href)).localeCompare(title(model.by.get(b.href)),lang==='ku'?'en':lang));
 const pages=Math.max(1,Math.ceil(found.length/20));page=Math.min(page,pages-1);list.replaceChildren();pager.replaceChildren();count.textContent=num(found.length)+' '+g('records')+' · '+num(page+1)+' / '+num(pages);
 for(const r of found.slice(page*20,page*20+20)){const n=model.by.get(r.href),b=button('',()=>select(r.href),'rl37-row');b.setAttribute('aria-current',r.href===selected?'true':'false');b.append(titleNode(n),el('small',(n.lki?n.lki+' · ':'')+t(r.category)+(r.due?' · '+r.due:'')+(G.localizedTitle(n,lang).original?' · '+g('original'):'')));list.append(b)}
 if(!found.length)list.append(el('p',i('empty'),'im-caption'));
 const prev=button(t('previous'),()=>{page--;renderCatalog()});prev.title=t('previous');prev.disabled=page===0;const next=button(t('next'),()=>{page++;renderCatalog()});next.title=t('next');next.disabled=page>=pages-1;pager.append(prev,el('span',num(page+1)+' / '+num(pages)),next);
}
function select(id){selected=id;renderCatalog();renderDetail()}
function localized(arr){const x={ar:0,en:1,nl:2}[lang]??1,p=el('p',arr?.[x]||arr?.[1]||'');if(!['ar','en','nl'].includes(lang)){p.lang='en';p.dir='ltr';p.append(' · '+e36('original'))}return p}
function renderDetail(){
 detail.replaceChildren();const r=data.by.get(selected);if(!r){detail.append(el('p',g('select')));return}
 const n=model.by.get(selected),head=el('h3');head.append(titleNode(n));if(G.localizedTitle(n,lang).original)head.append(el('small',' · '+g('original'),'rl37-original'));const nav=el('div',undefined,'rl37-actions');nav.append(link(r.href,g('open')),link('knowledge-graph.html',e36('title'),{evidence:'1',record:r.href}));
 const facts=el('div',undefined,'rl37-facts');facts.append(info(t('reviewStatus'),t(r.category)),info(t('nextReview'),r.due||'—'),info(e36('date'),r.current.reviewed_on||'—'),info(e36('references'),num(r.current.references)),info(e36('claim'),num(r.current.claims)));
 detail.append(head,nav,facts);
 const fp=el('details',undefined,'rl37-disclosure');fp.append(el('summary',t('fingerprint')+' · '+r.fingerprint.slice(0,12)+'…'),code(r.fingerprint));detail.append(fp);
 const hist=el('details',undefined,'rl37-disclosure');hist.append(el('summary',t('history')+' · '+num(r.history.length)));for(const v of [...r.history].reverse()){const row=el('div',undefined,'rl37-history');row.append(date(v.date),el('span',v.kind==='baseline'?t('baseline'):t('history')),code(v.fingerprint),code(v.revision));hist.append(row)}detail.append(hist);
 const src=el('details',undefined,'rl37-disclosure'),ev=r.memory?.events||[];src.append(el('summary',t('sourceHistory')+' · '+num(ev.length)));if(!ev.length)src.append(el('p',t('noHistory')));for(const v of [...ev].reverse()){const row=el('div',undefined,'rl37-history');row.append(date(v.time),el('span',v.scope==='official'?t('officialSource'):t('reviewSnapshot')),code(v.commit),code(v.sha256));src.append(row)}detail.append(src);
 if(r.category==='restricted'){detail.append(el('h4',t('restricted')),localized(r.triage?.reason),localized(r.triage?.action),localized(r.triage?.trigger),link('corrections.html',i('review')));return}
 renderDraft(r);
}
function renderDraft(r){
 const pane=el('section',undefined,'rl37-draft'),draft=drafts[r.href],last=draft?.events?.at(-1),state=last?.state||'draft',stale=!!last&&last.base!==r.fingerprint;
 pane.append(el('h4',last?t(state):t('begin')),el('p',t('localOnly'),'im-caption'));if(stale)pane.append(el('p',t('stale'),'im-notice'));if(!storage)pane.append(el('p',t('unavailable'),'im-notice'));
 const steps=el('div',undefined,'rl37-steps');for(const s of ['draft','reviewing','comparison','packet']){const a=el('span',t(s));if(state===s)a.dataset.active='true';steps.append(a)}if(state==='revision')steps.append(el('span',t('revision'),'rl37-revision'));pane.append(steps);
 const fields={},form=el('div',undefined,'rl37-form'),labels={question:t('question'),source:e36('references')+' (URL)',scope:t('reviewScope'),counter:t('counter'),decision:t('decision')};
 for(const k of Object.keys(labels)){const input=el(k==='source'?'input':'textarea');if(k==='source')input.type='url';else input.rows=2;input.maxLength={question:600,source:700,scope:1000,counter:1000,decision:800}[k];input.value=last?.fields[k]||'';input.disabled=state==='packet'||stale||!storage;fields[k]=input;form.append(lab(labels[k],input))}
 const current=()=>C.cleanFields(Object.fromEntries(Object.entries(fields).map(([k,x])=>[k,x.value]))),actions=el('div',undefined,'rl37-actions'),feedback=el('p',undefined,'im-caption');feedback.setAttribute('role','status');
 const commits=[];
 function write(to){const next=C.advance(r,draft,to,current());if(!next){feedback.textContent=t('unavailable');return}const all={...drafts,[r.href]:next};try{localStorage.setItem(key,JSON.stringify(all));drafts=all;renderDetail();detail.querySelector('[data-feedback]').textContent=i('saved')}catch{feedback.textContent=t('unavailable')}}
 if(!stale&&state!=='packet'&&storage){const allowed=[state,...(last?C.transitions[state]:[])];for(const to of allowed){const b=button(to===state?t('save'):t('advance')+' · '+t(to),()=>write(to),to===state?'im-primary':'');commits.push([b,to]);actions.append(b)}}
 const validate=()=>{const f=current();for(const [b,to] of commits)b.disabled=!C.fieldsValid(f,to)};for(const x of Object.values(fields))x.oninput=validate;validate();
 if(last){actions.append(button(t('export'),()=>{const pkg={schema:'luxdot.local-review-package.v1',record:r.href,lki:model.by.get(r.href).lki,local_only:true,scientific_approval:false,baseline_fingerprint:last.base,current_fingerprint:r.fingerprint,stale,events:draft.events};const u=URL.createObjectURL(new Blob([JSON.stringify(pkg,null,2)],{type:'application/json'})),a=el('a');a.href=u;a.download='luxdot-review-'+r.href.replace(/[^a-z0-9_-]/gi,'-')+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}))}
 feedback.dataset.feedback='true';pane.append(form,actions,feedback);
 if(last){const journal=el('details',undefined,'rl37-disclosure');journal.append(el('summary',t('journal')+' · '+num(draft.events.length)));for(const v of [...draft.events].reverse()){const row=el('div',undefined,'rl37-history');row.append(date(v.time),el('strong',t(v.state)),el('p',v.fields.question));journal.append(row)}pane.append(journal)}
 detail.append(pane)
}
const deep=p.get('record'),node=deep&&(model.by.get(deep)||model.nodes.find(n=>n.lki===deep.toUpperCase()||n.legacy_lki===deep.toUpperCase()));selected=node?.href||data.records.find(r=>r.category==='unscoped')?.href||data.records[0]?.href;renderCatalog();renderDetail();if(p.get('review')==='1'||location.hash==='#lx37')requestAnimationFrame(()=>host.scrollIntoView({block:'start'}));
})();
