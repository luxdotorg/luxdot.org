/* LX39. Interactive tree of recorded argument metadata; viewport is independent of the graph camera. */
(function(){
'use strict';
const A=window.LuxDotArgument39,L=window.LuxDotArgument39Locales,C=window.LuxDotCompare38,CL=window.LuxDotCompare38Locales,G=window.LuxDotGraph33,GL=window.LuxDotGraph33Locales,E=window.LuxDotEvidence36Locales,I=window.LuxDotIntel35Locales,R=window.LuxDotLifecycle37Locales;
function mount({host,model,data,lang,dir}){
 const t=k=>L.lookup(lang,k),ct=k=>CL.lookup(lang,k),gt=k=>GL.packs[lang]?.[k]||GL.packs.en[k]||k,et=k=>E.lookup(lang,k),it=k=>I.lookup(lang,k),rt=k=>R.lookup(lang,k),fmt=n=>new Intl.NumberFormat(lang,{numberingSystem:'latn',maximumFractionDigits:0}).format(n);
 const i={ar:0,en:1,nl:2}[lang]??1,srcLang=['ar','en','nl'][i],fallback=srcLang!==lang;
 const el=(tag,cls='',txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a};
 const btn=(txt,fn,cls='')=>{const b=el('button',cls,txt);b.type='button';b.onclick=fn;return b};
 const lab=(txt,input)=>{const l=el('label');l.append(el('span','',txt),input);return l};
 const opt=(value,txt)=>{const o=el('option','',txt);o.value=value;return o};
 const name=id=>{const n=model.by.get(id),v=G.localizedTitle(n,lang);return (n.lki?n.lki+' · ':'')+v.text+(v.original?' · '+gt('original'):'')};
 function link(path,txt,args={}){const a=el('a','a39-link',txt),u=new URL('/'+path,location.origin);u.searchParams.set('lang',lang);for(const [k,v] of Object.entries(args))u.searchParams.set(k,v);a.href=u.pathname+u.search;return a}
 function external(n){const a=el('a','a39-ref',n.label||n.url);if(A.safeURL(n.url)){a.href=n.url;a.target='_blank';a.rel='noopener noreferrer'}return a}
 function translated(x){const d=el('div','a39-text');if(!Array.isArray(x)||typeof x[i]!=='string')return d;if(fallback)d.append(el('small','a39-muted',et('original')+' · EN'));const p=el('p','',x[i]);p.lang=srcLang;p.dir=i===0?'rtl':'ltr';d.append(p);return d}
 const section=el('section','a39');section.id='lx39';section.lang=lang;section.dir=dir;section.dataset.luxLocalized=lang;section.setAttribute('translate','no');section.setAttribute('aria-labelledby','lx39-title');
 const h=el('h2','',t('title'));h.id='lx39-title';section.append(h,el('p','a39-notice',t('notice')));host.append(section);
 const scroll=()=>section.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 if(!data){section.append(el('p','a39-notice',et('unavailable')));return {open:scroll}}
 const stats=A.stats(data),params=new URLSearchParams(location.search);
 let record=C.resolve(data,params.get('argRecord')),selected=params.get('argNode')||'root',active=params.get('argument')==='1'||location.hash==='#lx39',tree=null,layout=null,view={k:1,x:0,y:0},collapsed=new Set(),pendingFrame=0,lastSize={w:0,h:0},cards=new Map();
 const metrics=el('div','a39-metrics');
 for(const [n,txt] of [[stats.structured,t('structured')],[stats.inventoryOnly,t('inventoryOnly')],[stats.claims,t('claims')],[stats.comparisons,t('comparisons')],[stats.restricted,rt('restricted')]]){const d=el('div','a39-metric');d.append(el('strong','',fmt(n)),el('span','',txt));metrics.append(d)}
 const tools=el('div','a39-tools'),search=el('input'),choice=el('select'),count=el('small','a39-muted'),control=el('div','a39-actions'),dashboard=el('div','a39-dashboard'),empty=el('div','a39-empty',t('empty')),restrictedPanel=el('div','a39-restriction');
 search.type='search';search.placeholder=gt('search');search.maxLength=180;search.autocomplete='off';count.setAttribute('role','status');
 const eligible=data.allowed,example=eligible.find(n=>n.href==='abraham-maimonides-sufi-bridge.html')?.href||eligible.find(n=>A.build(data,n.href)?.structured)?.href||eligible[0]?.href;
 function refreshChoices(){let matches=G.search(model,search.value,lang,eligible);if(!search.value)matches.sort((x,y)=>name(x.href).localeCompare(name(y.href)));count.textContent=fmt(matches.length)+' '+gt('records');choice.replaceChildren(opt('',ct('choose')));if(record&&!matches.some(n=>n.href===record))choice.append(opt(record,name(record)+(data.blocked.has(record)?' · '+rt('restricted'):'')));for(const n of matches)choice.append(opt(n.href,name(n.href)));choice.value=record}
 search.oninput=refreshChoices;choice.onchange=()=>openRecord(choice.value,false);
 tools.append(lab(gt('search'),search),lab(t('root'),choice),btn(ct('example'),()=>open(example)),count);
 const box=el('div','a39-mapbox'),toolbar=el('div','a39-toolbar'),zoomStatus=el('span','a39-zoom','100%'),visible=el('span','a39-muted'),viewport=el('div','a39-viewport'),canvas=el('canvas'),layer=el('div','a39-layer');
 viewport.tabIndex=0;viewport.setAttribute('role','region');viewport.setAttribute('aria-label',t('wheelHelp'));viewport.dir='ltr';canvas.setAttribute('aria-hidden','true');layer.dir='ltr';viewport.append(canvas,layer);
 const ctx=canvas.getContext('2d'),jump=el('select'),inspector=el('article','a39-detail'),nav=el('div','a39-detailnav'),warning=el('p','a39-note',t('noStructured')),hint=el('p','a39-muted',t('wheelHelp'));
 const plus=btn('+',()=>zoomBy(1.25), 'a39-square'),minus=btn('−',()=>zoomBy(.8),'a39-square'),fitButton=btn(gt('fit'),()=>fit()),centerButton=btn(gt('focus'),()=>focus(selected));
 plus.title=gt('zoomIn');plus.setAttribute('aria-label',gt('zoomIn'));minus.title=gt('zoomOut');minus.setAttribute('aria-label',gt('zoomOut'));
 const color={root:'#d8bd78',claimGroup:'#8bc7ad',claim:'#8bc7ad',scope:'#8caecb',claimSource:'#8bc7ad',question:'#d8bd78',context:'#93b5c5',counterNote:'#d2a27b',test:'#c2b9e8',supportGroup:'#92c2b2',supportSource:'#92c2b2',counterGroup:'#d2a27b',counterSource:'#d2a27b',inventoryGroup:'#a3b2a7',inventorySource:'#a3b2a7'};
 const statusLabel=s=>s==='unregistered'?ct('unregistered'):s==='supported-in-source'?et('claim'):s==='documented-interpretation'?et('interpretation'):et(s);
 function kindLabel(n){return ({root:t('root'),claimGroup:t('claims'),claim:n.status==='documented-interpretation'?et('interpretation'):et('claim'),scope:et('scope'),claimSource:t('claimSource'),question:rt('question'),context:t('context'),counterNote:et('counter'),test:et('test'),supportGroup:ct('support'),supportSource:t('supportSource'),counterGroup:ct('counterRefs'),counterSource:t('counterSource'),inventoryGroup:t('inventoryGroup'),inventorySource:t('inventorySource')})[n.kind]}
 function title(n){if(n.kind==='root')return name(record);if(n.text)return n.text[i];if(n.label)return n.label;return kindLabel(n)}
 function summary(n){return n.kind==='root'?name(record):n.text?n.text[i]:n.label?n.label:kindLabel(n)}
 toolbar.append(plus,minus,fitButton,centerButton,zoomStatus,visible);box.append(toolbar,viewport,hint);
 const jumpLabel=lab(t('jump'),jump);jump.onchange=()=>{if(tree?.by.has(jump.value))select(jump.value,true)};
 const legend=el('div','a39-legend');for(const kind of ['claim','scope','question','supportSource','counterSource','test','inventorySource']){const d=el('span','');const sw=el('i');sw.style.background=color[kind];d.append(sw,kindLabel({kind}));legend.append(d)}
 nav.append(jumpLabel);dashboard.append(warning,control,legend,box,nav,inspector,el('p','a39-note',t('roleNotice')));
 const shareField=el('input','a39-share');shareField.type='text';shareField.readOnly=true;shareField.hidden=true;shareField.setAttribute('aria-label',t('share'));
 const feedback=el('p','a39-muted');feedback.setAttribute('role','status');
 const share=btn(t('share'),async()=>{const u=shareURL();try{await navigator.clipboard.writeText(u.href);feedback.textContent=t('copied')}catch{shareField.value=u.href;shareField.hidden=false;shareField.select()}});
 const print=btn('▤',()=>window.LuxDotReports?.report?.(print),'a39-square a39-print');const printLabel=window.LuxDotResearchLocales29?.lookup(lang,'Print report')||'PDF';print.title=printLabel;print.setAttribute('aria-label',printLabel);
 control.append(share,print,shareField,feedback);
 section.append(metrics,tools,empty,restrictedPanel,dashboard);
 function shareURL(){const u=new URL('/knowledge-graph.html',location.origin);u.searchParams.set('lang',lang);u.searchParams.set('argument','1');u.searchParams.set('argRecord',record);if(selected)u.searchParams.set('argNode',selected);u.hash='lx39';return u}
 function sync(){if(!active)return;try{const u=new URL(location.href);u.searchParams.set('argument','1');if(record)u.searchParams.set('argRecord',record);else u.searchParams.delete('argRecord');if(selected&&tree?.by?.has(selected))u.searchParams.set('argNode',selected);else u.searchParams.delete('argNode');for(const k of ['compare','cmpA','cmpB','intel','evidence','gap','gapRecord','gapKind','gapLevel','gapCluster','gapQuery','enrich','enrichRecord'])u.searchParams.delete(k);u.hash='lx39';history.replaceState(null,'',u.pathname+u.search+u.hash)}catch{}}
 function dims(){return {w:viewport.clientWidth,h:viewport.clientHeight}}
 function fit(){if(!layout)return;const {w,h}=dims();if(w&&h){view=A.fit(layout,w,h);schedule()}}
 function focus(id,k){if(!layout?.by.has(id))return;const {w,h}=dims();if(w&&h){view=A.center(view,layout.by.get(id),w,h,k);schedule()}}
 function zoomBy(n,px,py){if(!layout)return;const {w,h}=dims();view=A.zoom(view,n,px??w/2,py??h/2);schedule()}
 function schedule(){if(!pendingFrame)pendingFrame=requestAnimationFrame(draw)}
 function draw(){pendingFrame=0;if(!layout||dashboard.hidden)return;const {w,h}=dims();if(!w||!h)return;const dpr=Math.min(2,window.devicePixelRatio||1);if(lastSize.w!==w||lastSize.h!==h||canvas.width!==Math.round(w*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+'px';canvas.style.height=h+'px';lastSize={w,h}}
  layer.style.transform='translate('+view.x+'px,'+view.y+'px) scale('+view.k+')';zoomStatus.textContent=Math.round(view.k*100)+'%';
  if(!ctx)return;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.translate(view.x,view.y);ctx.scale(view.k,view.k);
  const ancestor=new Set();let n=tree.by.get(selected);while(n){ancestor.add(n.id);n=tree.by.get(n.parent)}
  for(const edge of layout.edges){const a=layout.by.get(edge.from),b=layout.by.get(edge.to),sign=dir==='rtl'?-1:1,x1=a.x+sign*A.dims.w/2,x2=b.x-sign*A.dims.w/2,mid=(x1+x2)/2;ctx.strokeStyle=color[edge.kind]||'#658572';ctx.globalAlpha=(ancestor.has(edge.from)&&ancestor.has(edge.to)) ? 0.95 : 0.46;ctx.lineWidth=(ancestor.has(edge.from)&&ancestor.has(edge.to)?2.4:1.55)/Math.max(.5,Math.min(1.4,view.k));ctx.beginPath();ctx.moveTo(x1,a.y);ctx.bezierCurveTo(mid,a.y,mid,b.y,x2,b.y);ctx.stroke()}
  ctx.globalAlpha=1;
 }
 function rebuild(keep=false){if(!tree?.by)return;layout=A.layout(tree,collapsed,dir==='rtl');layer.style.width=layout.width+'px';layer.style.height=layout.height+'px';cards=new Map();const frag=document.createDocumentFragment();
  for(const n of layout.nodes){const b=btn('',()=>select(n.id,false),'a39-card');b.dir=dir;b.style.setProperty('--tone',color[n.kind]);b.style.left=(n.x-A.dims.w/2)+'px';b.style.top=(n.y-A.dims.h/2)+'px';b.style.width=A.dims.w+'px';b.style.height=A.dims.h+'px';b.setAttribute('aria-pressed',String(n.id===selected));b.setAttribute('aria-label',kindLabel(n)+' · '+title(n));const kind=el('small','a39-kind',(!n.text&&!n.label&&n.kind!=='root'&&n.children.length?fmt(n.children.length)+' · '+t('nodes'):kindLabel(n))+(n.text&&fallback?' · EN':'')),text=el('span','a39-card-label',summary(n));if(n.text){text.lang=srcLang;text.dir=i===0?'rtl':'ltr'}else if(n.url){text.dir='auto'}b.append(kind,text);if(n.children.length){const chip=el('small','a39-child',fmt(n.children.length)+(collapsed.has(n.id)?' · +':''));chip.title=collapsed.has(n.id)?t('collapsed'):t('nodes');b.append(chip)}
   b.onfocus=()=>{const {w,h}=dims(),px=view.x+n.x*view.k,py=view.y+n.y*view.k;if(px<20||px>w-20||py<20||py>h-20)focus(n.id,view.k)};
   cards.set(n.id,b);frag.append(b)}
  layer.replaceChildren(frag);visible.textContent=fmt(layout.nodes.length)+' / '+fmt(tree.nodes.length)+' · '+t('visible');if(!keep)fit();else schedule();
 }
 function expandAncestors(id){let n=tree.by.get(id),changed=false;while(n?.parent){if(collapsed.delete(n.parent))changed=true;n=tree.by.get(n.parent)}return changed}
 function select(id,centerIt=false){if(!tree?.by?.has(id))return;selected=id;const change=expandAncestors(id);if(change)rebuild(true);for(const [k,b] of cards)b.setAttribute('aria-pressed',String(k===selected));jump.value=id;renderDetail();if(centerIt)focus(id);sync();schedule()}
 function detailNode(n,interactive){const d=el('div','a39-info'),h=el('h3','',kindLabel(n));d.append(h);if(n.kind==='root')d.append(el('p','',name(record)));else if(n.text)d.append(translated(n.text));else if(n.url){d.append(external(n));const exact=el('small','a39-exact',n.url);exact.dir='ltr';d.append(exact)}else if(n.children.length)d.append(el('p','a39-muted',fmt(n.children.length)+' · '+t('nodes')));
  if(n.status)d.append(el('p','a39-pill',statusLabel(n.status)));if(n.disposition)d.append(el('p','a39-pill',ct('disposition')+' · '+ct(n.disposition)));if(n.kind==='root'&&tree.date)d.append(el('p','a39-muted',et('date')+' · '+tree.date));if(n.kind==='root'&&!tree.registered)d.append(el('p','a39-muted',it('noRegister')));
  if(interactive&&n.children.length)d.append(btn(collapsed.has(n.id)?t('expand'):t('collapse'),()=>{if(collapsed.has(n.id))collapsed.delete(n.id);else collapsed.add(n.id);rebuild(true);renderDetail();if(layout.by.has(n.id))focus(n.id,view.k)}));
  return d
 }
 function renderDetail(){inspector.replaceChildren();if(!tree?.by)return;const n=tree.by.get(selected)||tree.by.get('root'),crumb=el('div','a39-path');let chain=[];let x=n;while(x){chain.unshift(x);x=tree.by.get(x.parent)}for(const z of chain){const b=btn(kindLabel(z),()=>select(z.id,true));if(z.id===n.id)b.setAttribute('aria-current','true');crumb.append(b)}
  inspector.append(crumb,detailNode(n,true));const nav=el('div','a39-actions');nav.append(link(record,gt('open')),link('knowledge-graph.html',et('title'),{evidence:'1',record}),link('institutional-memory.html',rt('title'),{review:'1',record}),link('knowledge-graph.html',ct('title'),{compare:'1',cmpA:record}));if(window.LuxDotGap40Locales)nav.append(link('knowledge-graph.html',window.LuxDotGap40Locales.lookup(lang,'title'),{gap:'1',gapRecord:record}));inspector.append(nav)
 }
 function showRestricted(){restrictedPanel.replaceChildren(el('h3','',t('restricted')),el('p','',name(record)),translated(tree.restricted.reason),translated(tree.restricted.action),link('corrections.html',et('limitation')))}
 function openRecord(id,doScroll=true,node='root'){record=C.resolve(data,id);selected=node;active=true;refreshChoices();renderRecord();if(doScroll)scroll()}
 function renderRecord(){tree=record?A.build(data,record):null;empty.hidden=!!tree;restrictedPanel.hidden=!tree?.restricted;dashboard.hidden=!tree||!!tree.restricted;feedback.textContent='';shareField.hidden=true;
  if(!tree||tree.restricted){layout=null;layer.replaceChildren();if(tree?.restricted)showRestricted();sync();return}
  warning.hidden=tree.structured;collapsed=new Set(tree.by.has('inventory')?['inventory']:[]);if(!tree.by.has(selected))selected='root';expandAncestors(selected);
  jump.replaceChildren(...tree.nodes.map(n=>opt(n.id,kindLabel(n)+' · '+String(title(n)).slice(0,90))));jump.value=selected;
  rebuild();renderDetail();sync();requestAnimationFrame(()=>{fit();if(selected!=='root')focus(selected,Math.max(.8,view.k))});
 }
 print.__lxReportResolve=()=>{const d=el('section');d.lang=lang;d.dir=dir;d.append(el('h2','',t('title')+' · '+name(record)),el('p','',t('notice')),el('p','',t('roleNotice')));if(tree&&!tree.restricted){if(!tree.structured)d.append(el('p','',t('noStructured')));for(const n of tree.nodes){if(n.parent)d.append(el('p','',kindLabel(tree.by.get(n.parent))+' · '+String(title(tree.by.get(n.parent))).slice(0,140)));d.append(detailNode(n,false))}}return {root:d,title:t('title')+' · '+name(record),scope:t('title'),source:'https://luxdot.org'+shareURL().pathname+shareURL().search+'#lx39'}};
 // Pointer capture on the blank map, not on accessible card buttons.
 const points=new Map();function localPoint(e){const rect=viewport.getBoundingClientRect();return {x:e.clientX-rect.left,y:e.clientY-rect.top}}
 viewport.addEventListener('wheel',e=>{if(!layout)return;e.preventDefault();const p=localPoint(e);zoomBy(Math.exp(-Math.max(-260,Math.min(260,e.deltaY))*.002),p.x,p.y)},{passive:false});
 viewport.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button!==0&&e.pointerType==='mouse')return;points.set(e.pointerId,localPoint(e));try{viewport.setPointerCapture(e.pointerId)}catch{}viewport.classList.add('a39-dragging')});
 viewport.addEventListener('pointermove',e=>{if(!points.has(e.pointerId))return;const old=points.get(e.pointerId),next=localPoint(e);if(points.size===1){view.x+=next.x-old.x;view.y+=next.y-old.y;points.set(e.pointerId,next)}else if(points.size===2){const other=[...points.entries()].find(([id])=>id!==e.pointerId)[1],d0=Math.hypot(old.x-other.x,old.y-other.y),d1=Math.hypot(next.x-other.x,next.y-other.y),cx=(old.x+other.x)/2,cy=(old.y+other.y)/2;points.set(e.pointerId,next);if(d0>3&&d1>3)view=A.zoom(view,d1/d0,cx,cy);view.x+=(next.x-old.x)/2;view.y+=(next.y-old.y)/2}else points.set(e.pointerId,next);schedule()});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])viewport.addEventListener(event,e=>{points.delete(e.pointerId);if(!points.size)viewport.classList.remove('a39-dragging')});
 viewport.addEventListener('keydown',e=>{if(e.target!==viewport||!layout)return;const deltas={ArrowLeft:[35,0],ArrowRight:[-35,0],ArrowUp:[0,35],ArrowDown:[0,-35]};if(deltas[e.key]){e.preventDefault();view.x+=deltas[e.key][0];view.y+=deltas[e.key][1];schedule()}else if(['+','=','-','0'].includes(e.key)){e.preventDefault();e.key==='0'?fit():zoomBy(e.key==='-'?.8:1.25)}});
 if(typeof ResizeObserver==='function')new ResizeObserver(()=>{if(layout&&!dashboard.hidden)fit()}).observe(viewport);
 function open(id){active=true;if(id!==undefined||!record)openRecord(id||example,false);else sync();scroll()}
 refreshChoices();renderRecord();return {open}
}
window.LuxDotArgument39UI={mount};
})();
