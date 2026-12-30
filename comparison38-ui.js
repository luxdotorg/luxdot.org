/* LX38: a side-by-side lens over the published register, not a new scientific verdict. */
(function(){
'use strict';
const C=window.LuxDotCompare38,L=window.LuxDotCompare38Locales,G=window.LuxDotGraph33,GL=window.LuxDotGraph33Locales,E=window.LuxDotEvidence36Locales,I=window.LuxDotIntel35Locales,R=window.LuxDotLifecycle37Locales;
function mount({host,model,data,lang,dir,showEvidence}){
 const t=k=>L.lookup(lang,k),gt=k=>GL.packs[lang]?.[k]||GL.packs.en[k]||k,et=k=>E.lookup(lang,k),it=k=>I.lookup(lang,k),rt=k=>R.lookup(lang,k),fmt=n=>new Intl.NumberFormat(lang,{numberingSystem:'latn',maximumFractionDigits:0}).format(n);
 const i={ar:0,en:1,nl:2}[lang]??1,sourceLang=['ar','en','nl'][i],fallback=sourceLang!==lang;
 const el=(tag,cls='',txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a};
 const btn=(txt,fn,cls='')=>{const b=el('button',cls,txt);b.type='button';b.onclick=fn;return b};
 const lab=(txt,input)=>{const label=el('label');label.append(el('span','',txt),input);return label};
 const opt=(value,txt)=>{const o=el('option','',txt);o.value=value;return o};
 const name=id=>{const n=model.by.get(id),v=G.localizedTitle(n,lang);return (n.lki?n.lki+' · ':'')+v.text+(v.original?' · '+gt('original'):'')};
 function link(path,txt,args={}){const a=el('a','c38-link',txt),u=new URL('/'+path,location.origin);u.searchParams.set('lang',lang);for(const [k,v] of Object.entries(args))u.searchParams.set(k,v);a.href=u.pathname+u.search;return a}
 function external(s){const a=el('a','c38-ref',s.label||s.title||s.url);if(C.url(s.url)){a.href=s.url;a.target='_blank';a.rel='noopener noreferrer'}return a}
 function translated(x){const d=el('div','c38-text');if(!Array.isArray(x)||typeof x[i]!=='string'||!x[i].trim())return d;if(fallback)d.append(el('small','c38-muted',et('original')+' · EN'));const p=el('p','',x[i]);p.lang=sourceLang;p.dir=i===0?'rtl':'ltr';d.append(p);return d}
 const block=(title,body)=>{const d=el('section','c38-block');d.append(el('h4','',title),body);return d};
 const sourceStatus=s=>s==='unregistered'?t('unregistered'):et(s);
 const section=el('section','c38');section.id='lx38';section.lang=lang;section.dir=dir;section.dataset.luxLocalized=lang;section.setAttribute('translate','no');section.setAttribute('aria-labelledby','lx38-title');
 const h=el('h2','',t('title'));h.id='lx38-title';section.append(h,el('p','c38-notice',t('overlapNote')));host.append(section);
 const scroll=()=>section.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 if(!data){section.append(el('p','c38-notice',et('unavailable')));return {open:scroll}}
 const params=new URLSearchParams(location.search);
 let a=C.resolve(data,params.get('cmpA')),b=C.resolve(data,params.get('cmpB')),active=params.get('compare')==='1'||location.hash==='#lx38';if(a===b)b='';
 const tools=el('div','c38-pickers'),actions=el('div','c38-actions'),result=el('div','c38-result'),status=el('p','c38-muted'),shareField=el('input','c38-share-field');
 status.setAttribute('role','status');shareField.type='text';shareField.readOnly=true;shareField.hidden=true;shareField.setAttribute('aria-label',t('share'));
 const pickers=[];
 function createPicker(side){
  const d=el('div','c38-picker'),search=el('input'),s=el('select'),label=side===0?t('first'):t('second');
  search.type='search';search.placeholder=gt('search');search.autocomplete='off';search.maxLength=180;
  const count=el('p','c38-muted');count.setAttribute('role','status');d.append(el('h3','',label),lab(gt('search')+' · '+label,search),lab(label,s),count);
  function refresh(){const id=side===0?a:b,other=side===0?b:a;
   let options=G.search(model,search.value,lang,data.allowed).filter(n=>n.href!==other);
   if(!search.value)options.sort((x,y)=>name(x.href).localeCompare(name(y.href)));
   count.textContent=fmt(options.length)+' '+gt('records');s.replaceChildren(opt('',t('choose')));
   if(id&&!options.some(n=>n.href===id)){const o=opt(id,name(id)+(data.blocked.has(id)?' · '+rt('restricted'):''));s.append(o)}
   for(const n of options)s.append(opt(n.href,name(n.href)));s.value=id||'';
  }
  search.oninput=refresh;s.onchange=()=>{if(side===0)a=s.value;else b=s.value;active=true;render()};pickers.push({refresh,search});return d
 }
 tools.append(createPicker(0),createPicker(1));
 const clear=btn(gt('clear'),()=>{a=b='';for(const p of pickers)p.search.value='';active=true;render()});
 const swap=btn(t('swap'),()=>{[a,b]=[b,a];for(const p of pickers)p.search.value='';active=true;render()});
 const example=btn(t('example'),()=>open(...data.example));example.disabled=data.example.length!==2;
 function shareURL(){const u=new URL('/knowledge-graph.html',location.origin);u.searchParams.set('lang',lang);u.searchParams.set('compare','1');u.searchParams.set('cmpA',a);u.searchParams.set('cmpB',b);u.hash='lx38';return u}
 const share=btn(t('share'),async()=>{const u=shareURL();try{await navigator.clipboard.writeText(u.href);status.textContent=t('copied')}catch{shareField.value=u.href;shareField.hidden=false;shareField.select()}});
 const print=btn('▤',()=>window.LuxDotReports?.report?.(print),'c38-print');const printLabel=window.LuxDotResearchLocales29?.lookup(lang,'Print report')||'PDF';print.title=printLabel;print.setAttribute('aria-label',printLabel);
 print.__lxReportResolve=()=>{const p=C.compare(data,a,b),d=el('section');d.lang=lang;d.dir=dir;d.append(el('h2','',t('title')),el('p','',t('overlapNote')),el('p','',t('roleNote')));if(p&&!p.restricted)d.append(comparisonBody(p,false));return {root:d,title:t('title')+' · '+name(a)+' / '+name(b),scope:t('title'),source:'https://luxdot.org'+shareURL().pathname+shareURL().search+'#lx38'}};
 actions.append(swap,example,clear,share,print);section.append(tools,actions,shareField,status,result,el('p','c38-note',t('roleNote')));
 function updateURL(){if(!active)return;try{const u=new URL(location.href);u.searchParams.set('compare','1');if(a)u.searchParams.set('cmpA',a);else u.searchParams.delete('cmpA');if(b)u.searchParams.set('cmpB',b);else u.searchParams.delete('cmpB');u.searchParams.delete('evidence');u.searchParams.delete('intel');for(const k of ['argument','argRecord','argNode','gap','gapRecord','gapKind','gapLevel','gapCluster','gapQuery','enrich','enrichRecord'])u.searchParams.delete(k);if(['#lx36','#lx35','#lx39'].includes(u.hash))u.hash='lx38';history.replaceState(null,'',u.pathname+u.search+u.hash)}catch{}}
 function refs(items){const list=el('ul','c38-refs');for(const s of items){const li=el('li');li.append(external(s));if(s.reviewStatus||s.review)li.append(el('small','c38-pill',sourceStatus(s.reviewStatus||s.review)));list.append(li)}if(!items.length)list.append(el('li','c38-muted',t('noSource')));return list}
 function claim(c,date){const d=el('article','c38-claim');d.append(el('strong','',c.status==='documented-interpretation'?et('interpretation'):et('claim')),translated(c.claim),block(et('scope'),translated(c.scope)),refs(c.sources));if(date)d.append(el('small','c38-muted',et('date')+' · '+date));return d}
 function sideHeader(s,interactive){const r=s.record,d=el('article','c38-side'),h=el('h3','',name(r.href));d.append(h,el('p','c38-pill',r.registered?et('date')+' · '+(r.date||t('unrecorded')):it('noRegister')));
  if(interactive){const nav=el('div','c38-actions');nav.append(link(r.href,gt('open')),link('institutional-memory.html',rt('title'),{review:'1',record:r.href}));if(window.LuxDotArgument39Locales)nav.append(link('knowledge-graph.html',window.LuxDotArgument39Locales.lookup(lang,'title'),{argument:'1',argRecord:r.href}));d.append(nav)}
  d.append(el('p','c38-counts',fmt(r.claims.length)+' · '+et('claim')+'  |  '+fmt(r.listed.size)+' · '+et('references')));return d}
 function listClaims(s){const r=s.record,d=el('div','c38-stack');for(const c of r.claims)d.append(claim(c,r.date));if(!r.claims.length)d.append(el('p','c38-muted',r.registered?it('unscoped'):it('noRegister')));return d}
 function review(s){const r=s.record,d=el('div','c38-stack'),c=r.comparison;if(!c){d.append(el('p','c38-muted',t('noComparison')));return d}
  d.append(el('p','c38-disposition',t('disposition')+' · '+t(s.disposition)),block(rt('question'),translated(c.question)));
  if(Array.isArray(c.context))d.append(block(et('context'),translated(c.context)));
  d.append(block(et('counter'),translated(c.counter)),block(et('test'),translated(c.test)),block(t('support'),refs(s.support)),block(t('counterRefs'),refs(s.counter)));return d}
 function duplex(title,one,two,p,interactive,open=true){const d=el(interactive?'details':'section','c38-duplex');if(interactive){d.open=open;d.append(el('summary','',title))}else d.append(el('h3','',title));const row=el('div','c38-columns');for(const [x,side,label] of [[one,p.a,t('first')],[two,p.b,t('second')]]){const cell=el('div','c38-cell');cell.append(el('h4','c38-cell-name',label+' · '+name(side.record.href)),x);row.append(cell)}d.append(row);return d}
 function shared(p){const d=el('section','c38-shared');d.append(el('h3','',t('shared')+' · '+fmt(p.shared.length)),el('p','c38-muted',et('exact')));
  const stats=el('div','c38-overlap');for(const [n,txt] of [[p.shared.length,t('shared')],[p.onlyA,t('onlyFirst')],[p.onlyB,t('onlySecond')]]){const x=el('div','c38-stat');x.append(el('strong','',fmt(n)),el('span','',txt));stats.append(x)}d.append(stats);
  if(!p.shared.length){d.append(el('p','c38-muted',t('noSource')));return d}
  const table=el('table','c38-table'),head=el('thead'),row=el('tr');for(const x of [et('references'),t('first'),t('second')]){const th=el('th','',x);th.scope='col';row.append(th)}head.append(row);const body=el('tbody');for(const s of p.shared){const tr=el('tr'),ref=el('td');ref.append(external(s));const exact=el('small','c38-muted',s.url);exact.dir='ltr';ref.append(exact);tr.append(ref);for(const [st,claims] of [[s.a,s.aClaims],[s.b,s.bClaims]]){const td=el('td');td.append(el('strong','',sourceStatus(st)),el('small','c38-muted',fmt(claims.length)+' · '+et('claim')));tr.append(td)}body.append(tr)}table.append(head,body);const wrap=el('div','c38-scroll');wrap.append(table);d.append(wrap);return d
 }
 function comparisonBody(p,interactive){const d=el('div','c38-body'),pairHeading=el('div','c38-columns');pairHeading.append(sideHeader(p.a,interactive),sideHeader(p.b,interactive));d.append(pairHeading);
  const relation=el('section','c38-relation');relation.append(el('h3','',p.edge?t('recorded'):t('noLink')));
  if(p.edge){relation.append(el('p','c38-muted',p.edge.kinds.map(gt).join(' · ')));if(interactive&&showEvidence)relation.append(btn(et('title'),()=>showEvidence(C.pair(a,b))));for(const q of p.edge.questions||[]){relation.append(block(t('recordedQuestion'),translated(q.question)),block(et('test'),translated(q.method)))}}
  d.append(relation,shared(p),duplex(et('claim'),listClaims(p.a),listClaims(p.b),p,interactive,true),duplex(t('disposition'),review(p.a),review(p.b),p,interactive,true),duplex(et('references'),refs(p.a.inventory),refs(p.b.inventory),p,interactive,false));return d
 }
 function render(){for(const p of pickers)p.refresh();updateURL();result.replaceChildren();shareField.hidden=true;status.textContent='';swap.disabled=!a||!b;const restricted=[a,b].filter(id=>data.blocked.has(id));
  if(restricted.length){share.hidden=print.hidden=true;const d=el('div','c38-restriction');d.append(el('h3','',t('restricted')));for(const id of restricted){const item=data.blocked.get(id);d.append(el('h4','',name(id)),translated(item.reason),translated(item.action),link('corrections.html',et('limitation')))}result.append(d);return}
  const p=C.compare(data,a,b);share.hidden=print.hidden=!p;if(!p){result.append(el('p','c38-empty',t('chooseTwo')));return}result.append(comparisonBody(p,true));status.textContent=fmt(p.shared.length)+' · '+t('shared')
 }
 function open(x,y){if(x!==undefined){a=C.resolve(data,x);if(y!==undefined)b=C.resolve(data,y);if(a===b)b='';for(const p of pickers)p.search.value=''}active=true;render();scroll()}
 render();return {open}
}
window.LuxDotCompare38UI={mount};
})();
