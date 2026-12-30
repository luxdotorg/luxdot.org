(function(){
'use strict';
const X=window.LuxDotEnrichment41,L=window.LuxDotEnrichment41Locales,G=window.LuxDotGraph33,GL=window.LuxDotGraph33Locales,A=window.LuxDotArgument39Locales,E=window.LuxDotEvidence36Locales,Q=window.LuxDotGap40Locales,R=window.LuxDotLifecycle37Locales;
function mount({host,model,batch,quality,data,audit,lang,dir}){
 const t=k=>L.lookup(lang,k),gt=k=>GL.packs[lang]?.[k]||GL.packs.en[k]||k,et=k=>E.lookup(lang,k),qt=k=>Q.lookup(lang,k),rt=k=>R.lookup(lang,k),at=k=>A.lookup(lang,k);
 const i={ar:0,en:1,nl:2}[lang]??1,srcLang=['ar','en','nl'][i],fallback=srcLang!==lang;
 const fmt=n=>new Intl.NumberFormat(lang,{numberingSystem:'latn',maximumFractionDigits:0}).format(n);
 const el=(tag,cls='',txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a};
 const btn=(txt,fn,cls='')=>{const b=el('button',cls,txt);b.type='button';b.onclick=fn;return b};
 const name=id=>{const n=model.by.get(id),v=G.localizedTitle(n,lang);return (n.lki?n.lki+' · ':'')+v.text+(v.original?' · '+gt('original'):'')};
 function link(path,txt,args={},hash=''){const a=el('a','g40-link',txt),u=new URL('/'+path,location.origin);u.searchParams.set('lang',lang);for(const [k,v] of Object.entries(args))u.searchParams.set(k,v);a.href=u.pathname+u.search+hash;return a}
 function external(s){const a=el('a','g40-ref',s.title||s.url);const u=s.access_url||s.url;if(X.safeURL(u)){a.href=u;a.target='_blank';a.rel='noopener noreferrer'}return a}
 function tr(x){const p=el('p','',x[i]);p.lang=srcLang;p.dir=srcLang==='ar'?'rtl':'ltr';if(!fallback)return p;const d=el('div');d.append(el('small','g40-muted',et('original')+' · EN'),p);return d}
 const section=el('section','g40 e41');section.id='lx41';section.lang=lang;section.dir=dir;section.dataset.luxLocalized=lang;section.setAttribute('translate','no');section.setAttribute('aria-labelledby','lx41-title');const h=el('h2','',t('title'));h.id='lx41-title';section.append(h,el('p','g40-notice',t('notice')));host.append(section);
 const scroll=()=>section.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 const result=X.build(batch,quality,data,audit);
 if(!result){section.append(el('p','g40-notice',et('unavailable')));return {open:scroll}}
 const params=new URLSearchParams(location.search),requested=params.get('enrichRecord');let selected=result.by.has(requested)?requested:result.rows[0].id,active=params.get('enrich')==='1'||location.hash==='#lx41';
 const head=el('p','g40-summary',t('batch')+' · '+result.date),metrics=el('div','e41-metrics');
 for(const [n,k] of [[result.rows.length,gt('records')],[result.claims,t('claims')],[result.refs,t('references')],[result.remaining,t('outstanding')]]){const box=el('div','e41-metric');box.append(el('strong','',fmt(n)),el('span','',k));metrics.append(box)}
 const list=el('div','e41-list'),detail=el('article','g40-detail'),work=el('div','e41-work');work.append(list,detail);
 section.append(head,metrics,work,link('knowledge-graph.html',qt('title'),{gap:'1'},'#lx40'));
 function path(id){const u=new URL('/knowledge-graph.html',location.origin);u.searchParams.set('lang',lang);u.searchParams.set('enrich','1');u.searchParams.set('enrichRecord',id);u.hash='lx41';return u}
 function sync(){if(active){const u=path(selected);try{history.replaceState(null,'',u.pathname+u.search+u.hash)}catch{}}}
 function status(r){return qt(r.after.level)}
 function source(s){const box=el('div','e41-ref');box.append(external(s));const loc=el('small','g40-muted');loc.append(t('location')+' · ',el('bdi','',s.locator), ' · EN');box.append(loc);if(s.access_url&&s.access_url!==s.url){const a=el('a','g40-ref',s.url);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';box.append(el('small','g40-muted',et('exact')),a)}return box}
 function renderBody(r,interactive=true){const d=el('div','g40-body');d.append(el('h3','',name(r.id)),el('p','g40-priority',status(r)));
  const compare=el('div','e41-compare');for(const [key,val] of [['before',r.before],['after',r.after]]){const box=el('div','e41-state');box.append(el('h4','',t(key)),el('p','',at('claims')+' · '+fmt(val.claims)),el('p','',et('references')+' · '+fmt(val.sources)),el('p','',qt('unverified')+' · '+fmt(val.unverified)));compare.append(box)}d.append(compare);
  for(const [idx,c] of r.claims.entries()){const box=el('section','g40-task');box.append(el('h4','',et('claim')+' '+fmt(idx+1)),tr(c.claim),el('h4','',et('scope')),tr(c.scope));for(const s of c.sources)box.append(source(s));d.append(box)}
  const next=el('section','g40-task');next.append(el('h4','',t('nextQuestion')),tr(r.question),el('h4','',t('nextMethod')),tr(r.method));d.append(next);
  if(interactive){const nav=el('div','g40-actions');nav.append(link(r.id,gt('open')),link('knowledge-graph.html',at('title'),{argument:'1',argRecord:r.id},'#lx39'),link('knowledge-graph.html',qt('title'),{gap:'1',gapRecord:r.id},'#lx40'),link('institutional-memory.html',rt('title'),{review:'1',record:r.id},'#lx37'));d.append(nav)}
  return d
 }
 const print=btn('▤',()=>window.LuxDotReports?.report?.(print),'g40-square'),label=window.LuxDotResearchLocales29?.lookup(lang,'Print report')||'PDF';print.title=label;print.setAttribute('aria-label',label);
 print.__lxReportResolve=()=>{const r=result.by.get(selected);const root=el('section');root.lang=lang;root.dir=dir;root.append(el('h2','',t('title')+' · '+result.date),el('p','',t('notice')),renderBody(r,false));const u=path(r.id);return {root,title:t('title')+' · '+name(r.id),scope:t('title'),source:'https://luxdot.org'+u.pathname+u.search+u.hash}};
 function render(){list.replaceChildren();for(const r of result.rows){const b=btn('',()=>{selected=r.id;active=true;render();sync()},'g40-record');b.setAttribute('aria-pressed',String(r.id===selected));b.style.setProperty('--tone',r.after.level==='none'?'#8bc7ad':'#88b8d5');b.append(el('span','',name(r.id)),el('small','',fmt(r.claims.length)+' · '+at('claims')+'  |  '+status(r)));list.append(b)}
  detail.replaceChildren();const top=el('div','g40-detailhead');top.append(el('h3','',qt('detail')),print);detail.append(top,renderBody(result.by.get(selected)))}
 function open(id){active=true;if(id&&result.by.has(id)){selected=id;render()}sync();scroll()}
 render();return {open,has:id=>result.by.has(id)};
}
window.LuxDotEnrichment41UI={mount};
})();
