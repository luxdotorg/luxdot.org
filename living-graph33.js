/* LX33 · real, fixed-layout relationship map. Canvas is paired with an accessible record list. */
(async()=>{
'use strict';
const root=document.getElementById('lx33');if(!root)return;
const G=window.LuxDotGraph33,L=window.LuxDotGraph33Locales,V=window.LuxDotLenses34,VL=window.LuxDotLenses34Locales,I=window.LuxDotIntel35,IL=window.LuxDotIntel35Locales,E36=window.LuxDotEvidence36,EL=window.LuxDotEvidence36Locales,RL=window.LuxDotLifecycle37Locales,C38=window.LuxDotCompare38,CL=window.LuxDotCompare38Locales,A39=window.LuxDotArgument39,AL=window.LuxDotArgument39Locales,X40=window.LuxDotGap40,XL=window.LuxDotGap40Locales,Y41=window.LuxDotEnrichment41,YL=window.LuxDotEnrichment41Locales;
const params=new URLSearchParams(location.search),requested=params.get('lang')||window.LuxLang?.get?.()||document.documentElement.lang;
const lang=L?.languages.includes(requested)?requested:'en',dir=['ar','he','fa'].includes(lang)?'rtl':'ltr';
const et=k=>EL?.lookup(lang,k)||k,it=k=>IL?.lookup(lang,k)||k,v=k=>VL.lookup(lang,k),t=k=>L?.packs[lang]?.[k]||L?.packs.en[k]||k,local=k=>window.LuxDotResearchLocales29?.lookup(lang,k)||k;
const archive=document.getElementById('lx33-archive'),archiveLabel=document.getElementById('lx33-archive-label');
root.lang=lang;root.dir=dir;root.dataset.luxLocalized=lang;root.setAttribute('translate','no');archiveLabel.textContent=t('archive');archiveLabel.lang=lang;archiveLabel.dir=dir;
const openArchive=()=>{if(['#explore','#paths','#enrichment','#questions'].includes(location.hash)){archive.open=true;requestAnimationFrame(()=>document.querySelector(location.hash)?.scrollIntoView())}};
openArchive();window.addEventListener('hashchange',openArchive);
const e=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a};
const button=(txt,fn,cls='',label=txt)=>{const b=e('button',cls,txt);b.type='button';b.title=label;b.setAttribute('aria-label',label);b.onclick=fn;return b};
const safeLink=(path,txt)=>{const a=e('a','',txt);const u=new URL(path.startsWith('/')?path:'/'+path,location.origin);u.searchParams.set('lang',lang);a.href=u.pathname+u.search;return a};
const reviewLink=id=>{const a=e('a','lg-intel-link',RL.lookup(lang,'title'));const u=new URL('/institutional-memory.html',location.origin);u.searchParams.set('review','1');u.searchParams.set('lang',lang);if(id)u.searchParams.set('record',id);u.hash='lx37';a.href=u.pathname+u.search+u.hash;return a};
const sourceLink=s=>{const a=e('a','',s.label||s.url);try{const u=new URL(s.url);if(['https:','http:'].includes(u.protocol)){a.href=u.href;a.target='_blank';a.rel='noopener noreferrer'}}catch{}return a};
const fmt=n=>new Intl.NumberFormat(lang,{numberingSystem:'latn',maximumFractionDigits:0}).format(n);
const colors={sources:'#79d4a0',editorial:'#85aee0',questions:'#e0acd6',navigation:'#a0afa7'};
const kindOf=(edge,active)=>active!=='all'&&edge.kinds.includes(active)?active:edge.kinds[0];
const groupLabel=g=>g.filter==='domain'?L.domains[lang][g.id]||g.id:g.id==='untagged'?v('untagged'):g.id==='tools'?t('tools'):(local(g.name[1])===g.name[1]?(g.name[{ar:0,en:1,nl:2}[lang]??1]):local(g.name[1]));
let model,triage=null,intelData=null,intel=null,evidenceData=null,evidence=null,cmpData=null,cmp=null,argMap=null,gapMap=null,enrichMap=null,batchDoc=null,qualitySnapshot=null;
try{
 const get=async path=>{const r=await fetch(path);if(!r.ok)throw Error(r.status);return r.json()};
 const [db,structure,manifest,editions,triageDoc,qualityDoc,enrichmentDoc]=await Promise.all([get('/data/semantic-network.json?v=42'),get('/data/luxdot-2-clusters.json'),get('/research-manifest.json'),get('/data/research-excerpts29.json?v=32').catch(()=>({records:{}})),get('/data/review-triage.json?v=35').catch(()=>null),get('/data/research-quality.json?v=42').catch(()=>null),get('/data/research-enrichment41.json?v=41').catch(()=>null)]);
 batchDoc=enrichmentDoc;qualitySnapshot=qualityDoc;
 triage=triageDoc?.schema==='luxdot.review-triage.v1'&&triageDoc.records&&Object.keys(triageDoc.records).length?triageDoc.records:null;
 model=G.build(db,structure,manifest,editions.records);if(!model.nodes.length)throw Error('empty');if(I)intelData=I.build(model,triage);if(E36)evidenceData=E36.build(model,qualityDoc);if(C38)cmpData=C38.build(model,evidenceData,triage);
}catch(err){document.getElementById('lx33-loading').textContent=t('error');archive.open=true;console.warn('LX33',err);return}
let incoming={};try{const raw=params.get('lg');if(raw&&raw.length<14000){const parsed=JSON.parse(raw);if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))incoming=parsed}}catch{}
const deep=params.get('focus')||params.get('record'),deepNode=deep?(model.by.has(deep)?deep:model.nodes.find(n=>n.lki===deep.toUpperCase()||n.legacy_lki===deep.toUpperCase())?.href):null;
if(!incoming.focus&&deepNode)incoming.focus=deepNode;
if(params.has('lens'))incoming.lens=V.valid(params.get('lens'));
if(!('cluster' in incoming)&&params.has('cluster'))incoming.cluster=params.get('cluster');
if(!('domain' in incoming)&&params.has('domain'))incoming.domain=params.get('domain');
if(!('collection' in incoming)&&params.has('collection'))incoming.collection=params.get('collection');
if((incoming.cluster||incoming.domain||incoming.collection)&&!incoming.mode)incoming.mode='clusters';
let syncTimer=0;let state=G.validateScene(incoming,model),view=G.visible(model,state),camera=null,w=1,h=1,dpr=1,selected=state.focus||'',selectedEdge=model.edges.find(e=>G.pairKey(e)===state.edge)||null,hover=null,route=null,routeKeys=new Set(),trail=state.trail,limit=20,raf=0,controlsOpen=true,drag=null,pointers=new Map(),pinch=null,panMoved=false;
let edgeGeometry=new Map(),proposalContext=null,proposalKeys=new Set(),proposalNodes=new Set();
function proposalState(){
 const p=intelData?.byProposal.get(state.proposal);
 if(!p||state.mode!=='all'||state.cluster||state.domain||state.collection||state.kind!=='all'||selected||selectedEdge){state.proposal='';proposalContext=null;proposalKeys.clear();proposalNodes.clear();return}
 proposalContext=p;proposalKeys=new Set(p.bridges.flatMap(b=>[b.aKey,b.bKey]));proposalNodes=new Set([p.a,p.b,...p.bridges.map(b=>b.href)]);
}
proposalState();
function dropProposal(){state.proposal='';proposalState();updateProposalBanner();}
function showProposal(id){
 if(!intelData?.byProposal.has(id))return;state.mode='all';state.cluster=state.domain=state.collection=state.q='';state.kind='all';selected='';selectedEdge=null;state.proposal=id;proposalState();inspector.hidden=true;
 camera=G.fit(w,h,[...proposalNodes].map(x=>model.by.get(x)));apply(false);area.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
function showGap(id){state.mode='all';state.cluster=state.domain=state.collection=state.q='';state.kind='all';dropProposal();apply(false);selectNode(id,true);area.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}

function showEvidenceEdge(id){const ed=model.edges.find(e=>G.pairKey(e)===id);if(!ed)return;state.mode='all';state.cluster=state.domain=state.collection=state.q='';state.kind='all';dropProposal();apply(false);selectEdge(ed);camera=G.fit(w,h,[model.by.get(ed.a),model.by.get(ed.b)]);settle();frame();sync();area.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
function geometry(){V.apply(model,state.lens);edgeGeometry=new Map(model.edges.map(ed=>[ed,V.edgePoints(model.by.get(ed.a),model.by.get(ed.b),state.lens)]));root.dataset.lens=state.lens}
geometry();
const displayGroups=()=>model.displayGroups||model.groups;
const showEmptyDomains=()=>state.lens==='spectrum'&&view.nodes.length===model.nodes.length;
const titleOf=n=>G.localizedTitle(n,lang).text;
const nodeTitle=n=>{const b=e('bdi','',titleOf(n));return b};
const labelFor=n=>titleOf(n)+(G.localizedTitle(n,lang).original?' · '+t('original'):'');
const worldBounds=()=>G.fit(w,h);
const minZoom=()=>Math.max(.06,worldBounds().k*.55);
const settle=()=>{camera.x=G.clamp(camera.x,-1000,G.W+1000);camera.y=G.clamp(camera.y,-1000,G.H+1000);camera.k=G.clamp(camera.k,minZoom(),7)};
function snapshot(){return {...state,focus:selected,edge:selectedEdge?G.pairKey(selectedEdge):'',trail:trail.slice(-20),camera:camera?{x:+camera.x.toFixed(2),y:+camera.y.toFixed(2),k:+camera.k.toFixed(4)}:null}}
function sceneURL(publicLink=false){const u=new URL(location.href);u.searchParams.set('lang',lang);u.searchParams.set('lens',state.lens);u.searchParams.delete('cluster');u.searchParams.delete('domain');u.searchParams.delete('collection');if(publicLink){u.searchParams.delete('intel');u.searchParams.delete('evidence');u.searchParams.delete('compare');u.searchParams.delete('cmpA');u.searchParams.delete('cmpB');u.searchParams.delete('argument');u.searchParams.delete('argRecord');u.searchParams.delete('argNode');for(const k of ['gap','gapRecord','gapKind','gapLevel','gapCluster','gapQuery','enrich','enrichRecord'])u.searchParams.delete(k);}u.searchParams.set('lg',JSON.stringify(snapshot()));if(selected)u.searchParams.set('focus',selected);else u.searchParams.delete('focus');u.searchParams.delete('record');if(publicLink)u.searchParams.delete('luxembed');u.hash='';return u}
function sync(){try{const u=sceneURL();history.replaceState(null,'',u.pathname+u.search+(location.hash||''))}catch{}}
function syncSoon(){clearTimeout(syncTimer);syncTimer=setTimeout(sync,180)}
function frame(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw()})}
function focusCamera(n,k){if(!n||!camera)return;camera={x:n.x,y:n.y,k:G.clamp(k||Math.max(camera.k,worldBounds().k*3.1),minZoom(),7)};settle();frame();sync()}
const header=e('header','lg-head'),heading=e('div'),h1=e('h1','',''+t('title'));h1.id='lx33-title';heading.append(h1,safeLink('research.html',local('Living research')));
function leaveArgument(hash){try{const u=new URL(location.href);if(u.searchParams.has('argument')||u.hash==='#lx39'||u.searchParams.has('gap')||u.hash==='#lx40'||u.searchParams.has('enrich')||u.hash==='#lx41'){for(const k of ['argument','argRecord','argNode','gap','gapRecord','gapKind','gapLevel','gapCluster','gapQuery','enrich','enrichRecord'])u.searchParams.delete(k);u.hash=hash;history.replaceState(null,'',u.pathname+u.search+u.hash)}}catch{}}
const intelLink=e('a','lg-intel-link',it('title'));intelLink.href='#lx35';intelLink.onclick=ev=>{if(intel){ev.preventDefault();leaveArgument('lx35');intel.open()}};if(intelData)heading.append(intelLink);
const evidenceLink=e('a','lg-intel-link',et('title'));evidenceLink.href='#lx36';evidenceLink.onclick=ev=>{if(evidence){ev.preventDefault();leaveArgument('lx36');evidence.open()}};if(E36)heading.append(evidenceLink);if(RL)heading.append(reviewLink());if(CL){const a=e('a','lg-intel-link',CL.lookup(lang,'title'));a.href='#lx38';a.onclick=ev=>{if(cmp){ev.preventDefault();cmp.open()}};heading.append(a)}if(AL){const a=e('a','lg-intel-link',AL.lookup(lang,'title'));a.href='#lx39';a.onclick=ev=>{if(argMap){ev.preventDefault();argMap.open()}};heading.append(a)}if(XL){const a=e('a','lg-intel-link',XL.lookup(lang,'title'));a.href='#lx40';a.onclick=ev=>{if(gapMap){ev.preventDefault();gapMap.open()}};heading.append(a)}if(YL){const a=e('a','lg-intel-link',YL.lookup(lang,'title'));a.href='#lx41';a.onclick=ev=>{if(enrichMap){ev.preventDefault();enrichMap.open()}};heading.append(a)}
const stats=e('div','lg-stats'),stat=(name,val)=>{const box=e('div','lg-stat'),v=e('strong','',fmt(val));box.append(v,e('span','',name));stats.append(box);return v};
const recordStat=stat(t('records'),model.nodes.length),pairStat=stat(t('pairs'),model.edges.length),totalUnlinked=model.nodes.filter(n=>!n.degree).length,unlinkedStat=stat(t('unlinked'),totalUnlinked);
const atlas42=window.LuxDotLocalAtlas42Locales,atlas42Core=window.LuxDotLocalAtlas42;
function atlasLink(id){const a=safeLink('shaam-breda.html',atlas42.lookup(lang,'title'));a.className='lg-intel-link';const u=new URL(a.href);if(id)u.searchParams.set('atlasRecord',id);u.hash='lx42';a.href=u.pathname+u.search+u.hash;return a}
if(atlas42)heading.append(atlasLink());
header.append(heading,stats);
const work=e('section','lg-workspace'),stage=e('div','lg-stage'),toolbar=e('div','lg-toolbar'),zoomText=e('span','lg-zoom','100%');
const lensBar=e('nav','lg-lenses'),lensButtons=new Map();lensBar.setAttribute('aria-label',v('lenses'));
for(const key of V.lenses){const b=button(v(key),()=>switchLens(key),'lg-lens');lensButtons.set(key,b);lensBar.append(b)}
const lensNotice=e('p','lg-lensnote',v('metaphor'));
const proposalBanner=e('div','lg-proposal-banner');proposalBanner.hidden=true;
function updateProposalBanner(){proposalBanner.hidden=!proposalContext;if(!proposalContext)return;proposalBanner.replaceChildren(e('span','',it('proposals')+' · '+titleOf(model.by.get(proposalContext.a))+' · '+titleOf(model.by.get(proposalContext.b))+' — '+it('directMissing')),button(t('clear'),()=>{dropProposal();frame();sync()}));}

function switchLens(key){
 if(state.lens===key)return;state.lens=V.valid(key);geometry();hover=null;tip.hidden=true;
 if(selected&&model.by.has(selected)){const n=model.by.get(selected);camera={x:n.x,y:n.y,k:Math.max(camera?.k||0,worldBounds().k*2.7)}}
 else if(proposalContext){camera=G.fit(w,h,[...proposalNodes].map(id=>model.by.get(id)))}
 else if(route?.length){camera=G.fit(w,h,[model.by.get(route[0].from),...route.map(r=>model.by.get(r.to))])}
 else if(selectedEdge){camera=G.fit(w,h,[model.by.get(selectedEdge.a),model.by.get(selectedEdge.b)])}
 else camera=state.cluster||state.domain||state.collection||view.nodes.length!==model.nodes.length?G.fit(w,h,view.nodes):worldBounds();
 apply(false);settle();frame();sync();
}
const icon=(text,key,fn)=>button(text,fn,'lg-icon',t(key));
const zoomAt=(factor,x=w/2,y=h/2)=>{if(!camera)return;camera=G.zoom(camera,factor,x,y,w,h,minZoom(),7);settle();frame()};
const fitButton=button(t('fit'),()=>{if(view.nodes.length!==model.nodes.length)fitVisible();else{camera=worldBounds();frame();sync()}});
const fitVisible=()=>{camera=G.fit(w,h,view.nodes);settle();frame();sync()};
const controlButton=icon('☷','controls',()=>toggleControls());controlButton.setAttribute('aria-expanded','true');
const fullButton=icon('⛶','fullscreen',()=>toggleFullscreen());
toolbar.append(icon('−','zoomOut',()=>{zoomAt(1/1.3);sync()}),zoomText,icon('+','zoomIn',()=>{zoomAt(1.3);sync()}),fitButton,fullButton,controlButton);
const actions=e('div','lg-actions');
const reportButton=icon('▤','image',()=>{});reportButton.title=local('Print report');reportButton.setAttribute('aria-label',local('Print report'));
reportButton.onclick=()=>{if(window.LuxDotReports?.report)window.LuxDotReports.report(reportButton);else feedback.textContent=t('error')};
const imageButton=button(t('image'),saveImage);
const shareButton=button(t('share'),share);
actions.append(imageButton,shareButton,reportButton);toolbar.append(actions);
const area=e('div','lg-view'),canvas=e('canvas','lg-map'),minimap=e('canvas','lg-mini'),hint=e('div','lg-hint',t('hint')),tip=e('div','lg-hover'),inspector=e('section','lg-inspector');
canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',t('title')+' · '+t('hint'));minimap.tabIndex=0;minimap.setAttribute('role','button');minimap.setAttribute('aria-label',t('minimap'));minimap.title=t('minimap');inspector.hidden=tip.hidden=true;
inspector.lang=lang;inspector.dir=dir;tip.lang=lang;tip.dir=dir;hint.dir=dir;
area.append(canvas,tip,inspector,minimap);
const footer=e('div','lg-footer'),legend=e('div','lg-legend'),trailBox=e('div','lg-trail'),feedback=e('div','lg-feedback');feedback.setAttribute('role','status');
for(const k of G.kinds){const span=e('span'),line=e('i','lg-line');line.style.setProperty('--edge',colors[k]);if(k==='questions'||k==='navigation')line.dataset.dash='true';span.append(line,e('span','',t(k)));legend.append(span)}
footer.append(hint,legend,trailBox,feedback);stage.append(lensBar,toolbar,proposalBanner,area,footer);
const panel=e('aside','lg-panel'),modeBox=e('div','lg-modes'),modeButtons=new Map();
for(const [mode,label] of [['all','overview'],['clusters','clusters'],['path','path'],['sources','sources'],['questions','questions']]){const b=button(t(label),()=>{state.mode=mode;state.kind='all';route=null;routeKeys.clear();if(mode==='all'){state.proposal='';state.cluster='';state.domain='';state.collection='';state.q='';selected='';selectedEdge=null;inspector.hidden=true;camera=worldBounds()}apply(true);if(mode==='path')fromSelect.focus()});modeButtons.set(mode,b);modeBox.append(b)}
const fields=e('div','lg-fields'),searchInput=e('input');searchInput.type='search';searchInput.placeholder=t('search');searchInput.maxLength=160;
function option(value,txt){const o=e('option','',txt);o.value=value;return o}
function field(key,control,host=fields){const l=e('label');l.append(e('span','',t(key)),control);host.append(l);return control}
const clusterSelect=e('select'),domainSelect=e('select'),kindSelect=e('select'),collectionSelect=e('select');
clusterSelect.append(option('',t('all')),...model.groups.map(g=>option(g.id,groupLabel(g))));domainSelect.append(option('',t('all')),...model.domains.map(d=>option(d.id,L.domains[lang][d.id])));kindSelect.append(option('all',t('all')),...G.kinds.map(k=>option(k,t(k))));
function collectionLabel(code){const n=model.nodes.find(n=>n.lki===code||n.legacy_lki===code);return n?code+' · '+labelFor(n):code}
collectionSelect.append(option('',t('all')),...model.collections.map(c=>option(c,collectionLabel(c))));
field('search',searchInput);field('cluster',clusterSelect);field('domain',domainSelect);const cl=e('label');cl.append(e('span','',v('collection')),collectionSelect);fields.append(cl);field('relation',kindSelect);
const pathForm=e('form','lg-pathform'),fromSelect=e('select'),toSelect=e('select'),pathResult=e('div','lg-pathresult');pathResult.setAttribute('role','status');
field('from',fromSelect,pathForm);field('to',toSelect,pathForm);
const find=e('button','lg-primary',t('find'));find.type='submit';pathForm.append(find,pathResult);pathForm.onsubmit=ev=>{ev.preventDefault();state.from=fromSelect.value;state.to=toSelect.value;findRoute(true);sync()};
const listStatus=e('p','lg-status'),results=e('div','lg-results'),more=button(t('more'),()=>{limit+=30;renderList()});
listStatus.setAttribute('role','status');
const save=button(t('save'),saveScene),restore=button(t('restore'),restoreScene);
const saveRow=e('div','lg-modes');saveRow.append(save,restore);
panel.append(e('h2','',t('controls')),modeBox,fields,pathForm,listStatus,results,more,saveRow);
work.append(stage,panel);
const scope=e('p','lg-notice',t('scope'));root.replaceChildren(header,work,lensNotice,scope);
if(Y41&&window.LuxDotEnrichment41UI)enrichMap=window.LuxDotEnrichment41UI.mount({host:root,model,batch:batchDoc,quality:qualitySnapshot,data:cmpData,audit:X40?.build(cmpData,A39),lang,dir});
if(X40&&window.LuxDotGap40UI)gapMap=window.LuxDotGap40UI.mount({host:root,model,data:cmpData,lang,dir,groupLabel});
if(A39&&window.LuxDotArgument39UI)argMap=window.LuxDotArgument39UI.mount({host:root,model,data:cmpData,lang,dir});
if(C38&&window.LuxDotCompare38UI)cmp=window.LuxDotCompare38UI.mount({host:root,model,data:cmpData,lang,dir,showEvidence:id=>{const u=new URL(location.href);u.searchParams.delete('compare');u.searchParams.delete('cmpA');u.searchParams.delete('cmpB');u.searchParams.set('evidence','1');u.hash='lx36';history.replaceState(null,'',u.pathname+u.search+u.hash);evidence?.openPair?.(id)}});
if(intelData&&window.LuxDotIntel35UI)intel=window.LuxDotIntel35UI.mount({host:root,model,data:intelData,lang,dir,getIds:()=>view.ids,groupLabel,showRecord:showGap,showPair:showProposal,inspectEvidence:id=>evidence?.openPair?.(id),showCompare:(a,b)=>cmp?.open?.(a,b)});
if(E36&&window.LuxDotEvidence36UI)evidence=window.LuxDotEvidence36UI.mount({host:root,model,data:evidenceData,lang,dir,getView:()=>view,showEdge:showEvidenceEdge,showRecord:showGap,showCompare:(a,b)=>cmp?.open?.(a,b),showArgument:id=>argMap?.open?.(id),showGaps:id=>gapMap?.open?.(id)});
document.title=t('title')+' · LuxDot';
const ctx=canvas.getContext('2d',{alpha:false}),mc=minimap.getContext('2d');
const info=()=>{recordStat.textContent=fmt(view.nodes.length)+(view.nodes.length!==model.nodes.length?' / '+fmt(model.nodes.length):'');pairStat.textContent=fmt(view.edges.length)+(view.edges.length!==model.edges.length?' / '+fmt(model.edges.length):'');const unlinked=view.nodes.filter(n=>!n.degree).length;unlinkedStat.textContent=fmt(unlinked)+(view.nodes.length!==model.nodes.length?' / '+fmt(totalUnlinked):'')};
function renderList(){
 const matches=G.search(model,state.q,lang,view.nodes);listStatus.textContent=fmt(matches.length)+' / '+fmt(view.nodes.length)+' · '+t('records');results.replaceChildren();
 for(const n of matches.slice(0,limit)){const b=button('',()=>selectNode(n.href,true), 'lg-result',labelFor(n));b.setAttribute('aria-current',String(n.href===selected));const dot=e('i','lg-dot');dot.style.setProperty('--node',n.color);const text=nodeTitle(n);b.append(dot,text,e('small','lg-code',n.lki||''));if(G.localizedTitle(n,lang).original){b.title=labelFor(n);const original=e('small','lg-original',t('original'));b.append(original)}results.append(b)}
 if(!matches.length)results.append(e('p','lg-status',local('No matching studies')));more.hidden=matches.length<=limit;
}
function renderPathOptions(){
 if(state.mode!=='path'){pathForm.hidden=true;return}
 pathForm.hidden=false;const sorted=[...view.nodes].sort((a,b)=>titleOf(a).localeCompare(titleOf(b),lang));
 for(const [sel,key] of [[fromSelect,'from'],[toSelect,'to']]){const prior=state[key];sel.replaceChildren(...sorted.map(n=>option(n.href,(n.lki?n.lki+' · ':'')+titleOf(n))));sel.value=view.ids.has(prior)?prior:(sel===fromSelect&&view.ids.has(selected)?selected:sorted[sel===toSelect&&sorted.length>1?1:0]?.href||'');state[key]=sel.value}
 find.disabled=!sorted.length;
}
function findRoute(doFit){
 pathResult.replaceChildren();route=G.shortest(view.edges,state.from,state.to,12);routeKeys=new Set();
 if(!state.from||!state.to||route===null){pathResult.append(e('p','',t('noPath')));frame();return}
 const ids=[state.from,...route.map(r=>r.to)];route.forEach(r=>routeKeys.add(G.pairKey(r.edge)));
 pathResult.append(e('p','',t('route')+' · '+fmt(route.length)),...ids.map((id,i)=>button((i+1)+'. '+titleOf(model.by.get(id)),()=>selectNode(id,true))));
 pathResult.append(e('p','lg-status',t('pathNotice')));if(doFit){camera=G.fit(w,h,ids.map(id=>model.by.get(id)));settle()}frame();
}
function apply(refit=false){
 view=G.visible(model,state);proposalState();updateProposalBanner();lensNotice.textContent=v('metaphor')+(state.lens==='spectrum'?' '+v('spectrumNote'):'');for(const [k,b] of lensButtons)b.setAttribute('aria-pressed',String(k===state.lens));limit=20;searchInput.value=state.q;clusterSelect.value=state.cluster;domainSelect.value=state.domain;collectionSelect.value=state.collection;kindSelect.value=state.kind;kindSelect.disabled=['sources','questions'].includes(state.mode);
 for(const [k,b] of modeButtons)b.setAttribute('aria-pressed',String(k===state.mode));
 if(selected&&!view.ids.has(selected)){selected='';selectedEdge=null;inspector.hidden=true}
 if(selectedEdge&&!view.edges.includes(selectedEdge)){selectedEdge=null;inspector.hidden=true}
 hover=null;tip.hidden=true;route=null;routeKeys.clear();renderPathOptions();if(state.mode==='path'&&state.from&&state.to)findRoute(false);
 if(refit&&(state.cluster||state.domain||state.collection||state.kind!=='all'||['sources','questions'].includes(state.mode)))fitVisible();
 info();renderList();renderTrail();intel?.render();evidence?.render();if(selected)renderNode(model.by.get(selected));else if(selectedEdge)selectEdge(selectedEdge);frame();sync();
}
searchInput.oninput=()=>{state.q=searchInput.value;limit=20;renderList();frame();sync()};
searchInput.onkeydown=ev=>{if(ev.key==='Enter'){const m=G.search(model,state.q,lang,view.nodes)[0];if(m)selectNode(m.href,true)}};
clusterSelect.onchange=()=>{state.cluster=clusterSelect.value;apply(true)};
domainSelect.onchange=()=>{state.domain=domainSelect.value;apply(true)};collectionSelect.onchange=()=>{state.collection=collectionSelect.value;apply(true)};
kindSelect.onchange=()=>{state.kind=kindSelect.value;apply(true)};
function renderTrail(){trailBox.replaceChildren(e('span','',t('trail')+' · '));if(!trail.length)return;trailBox.append(button('↶',back,'',t('back')));for(const id of trail){const n=model.by.get(id);if(n)trailBox.append(button(titleOf(n),()=>{if(!view.ids.has(id)){state.cluster='';state.domain='';state.collection='';state.kind='all';state.mode='all';apply(false)}selectNode(id,true,false)},'',labelFor(n)))}trailBox.scrollLeft=trailBox.scrollWidth}
function back(){if(trail.length<2){clear();return}trail.pop();const id=trail.at(-1);if(!view.ids.has(id)){state.cluster='';state.domain='';state.collection='';state.mode='all';state.kind='all';apply(false)}selectNode(id,true,false)}
function clear(){selected='';selectedEdge=null;dropProposal();hover=null;tip.hidden=inspector.hidden=true;renderList();frame();sync()}
function selectNode(id,center=false,appendTrail=true){
 const n=model.by.get(id);if(!n||!view.ids.has(id))return;selected=id;selectedEdge=null;dropProposal();if(appendTrail&&trail.at(-1)!==id){trail.push(id);trail=trail.slice(-20)}
 renderTrail();renderList();renderNode(n);if(center){focusCamera(n);if(matchMedia('(max-width:720px)').matches)area.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}frame();sync();
}
function detailHeader(txt){inspector.replaceChildren();inspector.hidden=false;const top=e('header'),h=e('h2');h.append(e('bdi','',txt));top.append(h,button('×',clear,'lg-close',t('close')));inspector.append(top)}
function renderNode(n){if(!n)return;detailHeader(titleOf(n));const original=G.localizedTitle(n,lang).original;
 const meta=e('p','',n.lki? n.lki+' · ': '');meta.append(e('span','',fmt(n.degree)+' '+t('degree')+(original?' · '+t('original'):'')));inspector.append(meta);
 const group=model.groupBy.get(n.cluster);if(group)inspector.append(e('p','',groupLabel(group)));
 for(const id of n.domains)inspector.append(e('span','lg-tag',L.domains[lang][id]||id));
 const controls=e('div','lg-buttons');controls.append(button(t('focus'),()=>focusCamera(n)),safeLink(n.href,t('open')));if(intel)controls.append(button(it('title'),()=>intel.open(n.href)));if(evidence?.openRecord)controls.append(button(et('title'),()=>evidence.openRecord(n.href)));if(RL)controls.append(reviewLink(n.href));if(atlas42&&atlas42Core&&Object.hasOwn(atlas42Core.ids,n.href))controls.append(atlasLink(n.href));if(cmp&&CL)controls.append(button(CL.lookup(lang,'title'),()=>cmp.open(n.href)));if(argMap&&AL)controls.append(button(AL.lookup(lang,'title'),()=>argMap.open(n.href)));if(gapMap&&XL)controls.append(button(XL.lookup(lang,'title'),()=>gapMap.open(n.href)));if(enrichMap?.has?.(n.href)&&YL)controls.append(button(YL.lookup(lang,'title'),()=>enrichMap.open(n.href)));
 if(state.mode==='path')controls.append(button(t('from'),()=>{state.from=n.href;fromSelect.value=n.href;findRoute(true);sync()}),button(t('to'),()=>{state.to=n.href;toSelect.value=n.href;findRoute(true);sync()}));
 inspector.append(controls);const excerpt=n.excerpt?.translations?.[lang];if(excerpt?.[1])inspector.append(e('p','lg-excerpt',excerpt[1]));
 const neighbors=(model.adj.get(n.href)||[]).filter(r=>view.edges.includes(r.edge));inspector.append(e('h3','',neighbors.length?fmt(neighbors.length)+' · '+t('degree'):t('unlinked')));
 const list=e('div','lg-buttons');for(const r of neighbors.slice(0,12)){const other=model.by.get(r.href);list.append(button(titleOf(other),()=>selectEdge(r.edge),'',titleOf(other)+' · '+t(kindOf(r.edge,view.effective))))}
 if(neighbors.length>12){const more=e('details');const sum=e('summary','',fmt(neighbors.length-12)+' +');more.append(sum);for(const r of neighbors.slice(12))more.append(button(titleOf(model.by.get(r.href)),()=>selectEdge(r.edge)));inspector.append(list,more)}else inspector.append(list);
}
function selectEdge(edge){
 if(!view.edges.includes(edge))return;selectedEdge=edge;selected='';dropProposal();renderList();tip.hidden=true;
 const a=model.by.get(edge.a),b=model.by.get(edge.b);detailHeader(titleOf(a)+' · '+titleOf(b));
 const buttons=e('div','lg-buttons');buttons.append(button(titleOf(a),()=>selectNode(a.href,true)),button(titleOf(b),()=>selectNode(b.href,true)));if(evidence?.openPair)buttons.append(button(et('title'),()=>evidence.openPair(G.pairKey(edge))));if(cmp&&CL)buttons.append(button(CL.lookup(lang,'title'),()=>cmp.open(edge.a,edge.b)));inspector.append(buttons);
 for(const k of edge.kinds)inspector.append(e('span','lg-tag',t(k)));
 if(edge.sources?.length){inspector.append(e('h3','',t('sources')));for(const s of edge.sources){const row=e('div','lg-source');row.append(sourceLink(s),e('small','',titleOf(a)+' · '+s.a_review),e('small','',titleOf(b)+' · '+s.b_review));inspector.append(row)}}
 if(edge.editorial?.length){inspector.append(e('h3','',t('editorial')));const list=e('ul');for(const r of edge.editorial){list.append(e('li','',titleOf(model.by.get(r.from))+' → '+titleOf(model.by.get(r.to))+' · '+r.relationship))}inspector.append(list)}
 if(edge.questions?.length){inspector.append(e('h3','',t('questions')));for(const q of edge.questions){const i={ar:0,en:1,nl:2}[lang]??1,p=e('p','',q.question[i]||q.question[1]),m=e('p','',q.method[i]||q.method[1]);p.lang=m.lang=['ar','en','nl'][i];p.dir=m.dir=i===0?'rtl':'ltr';if(!['ar','en','nl'].includes(lang))inspector.append(e('span','lg-tag','EN'));inspector.append(p,m)}}
 if(edge.navigation?.length){inspector.append(e('h3','',t('navigation')));for(const v of edge.navigation)inspector.append(e('p','',titleOf(model.by.get(v.parent))+' / '+titleOf(model.by.get(v.child))))}
 inspector.append(e('p','lg-status',t('scope')));frame();sync();
}
function toggleControls(){controlsOpen=!controlsOpen;panel.hidden=!controlsOpen;work.classList.toggle('lg-no-panel',!controlsOpen);controlButton.setAttribute('aria-expanded',String(controlsOpen));requestAnimationFrame(resize)}
async function toggleFullscreen(){try{if(document.fullscreenElement){await document.exitFullscreen()}else if(work.classList.contains('lg-expanded')){work.classList.remove('lg-expanded')}else if(work.requestFullscreen){await work.requestFullscreen()}else work.classList.add('lg-expanded')}catch{work.classList.toggle('lg-expanded')}requestAnimationFrame(resize)}
document.addEventListener('fullscreenchange',()=>requestAnimationFrame(resize));
function traceEdge(ed){
 const pts=edgeGeometry.get(ed);if(!pts?.length)return;
 pts.forEach(([x,y],i)=>{const p=G.screen(camera,x,y,w,h);if(i)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y)});
}
function pulse(ed,time){
 const pts=edgeGeometry.get(ed);if(!pts?.length)return;const u=(time/2400+(model.by.get(ed.a).degree%13)/13)%1*(pts.length-1),i=Math.min(pts.length-2,Math.floor(u)),f=u-i,a=pts[i],b=pts[i+1],p=G.screen(camera,a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,w,h);
 ctx.beginPath();ctx.arc(p.x,p.y,2.1,0,Math.PI*2);ctx.fillStyle='#efe2af';ctx.fill();
}
function draw(){
 if(!camera||w<2||h<2)return;settle();ctx.setTransform(dpr,0,0,dpr,0,0);const lens=state.lens;ctx.fillStyle=({sky:'#07111c',universe:'#090f1d',neural:'#0a211a',motherboard:'#092117',spectrum:'#101a15'})[lens]||'#07140e';ctx.fillRect(0,0,w,h);
 if(lens==='universe'||lens==='sky'){
   // No decorative points: every visible star is an indexed record.
   const p=G.screen(camera,900,675,w,h),gradient=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,Math.max(1,780*camera.k));gradient.addColorStop(0,'#1c344959');gradient.addColorStop(1,'#0a142900');ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
 }
 if(lens==='neural'){
   for(const cx of [555,1245]){const p=G.screen(camera,cx,670,w,h);ctx.save();ctx.translate(p.x,p.y);ctx.scale(camera.k,camera.k);const g=ctx.createRadialGradient(0,0,10,0,0,650);g.addColorStop(0,'#34795444');g.addColorStop(1,'#1a45302a');ctx.beginPath();ctx.ellipse(0,0,510,610,0,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#5c92784a';ctx.lineWidth=2/camera.k;ctx.stroke();ctx.restore()}
 }
 // Subtle measured grid; only actual data connections are drawn.
 ctx.strokeStyle='#183126';ctx.lineWidth=.6;const step=85*camera.k;if(step>18&&['clusters','motherboard','spectrum'].includes(lens)){const o=G.screen(camera,0,0,w,h);ctx.beginPath();for(let x=((o.x%step)+step)%step;x<w;x+=step){ctx.moveTo(x,0);ctx.lineTo(x,h)}for(let y=((o.y%step)+step)%step;y<h;y+=step){ctx.moveTo(0,y);ctx.lineTo(w,y)}ctx.stroke()}
 const k=camera.k,rel=k/worldBounds().k;zoomText.textContent=fmt(rel*100)+'%';
 const activeNode=hover?.node?.href||selected,highlight=new Set(activeNode?[activeNode,...(model.adj.get(activeNode)||[]).filter(r=>view.edges.includes(r.edge)).map(r=>r.href)]:[]);
 const activeEdge=hover?.edge||selectedEdge,routeActive=routeKeys.size>0||proposalKeys.size>0;
 const pts=new Map(view.nodes.map(n=>[n.href,G.screen(camera,n.x,n.y,w,h)]));
 for(const g of displayGroups()){const ns=g.nodes.filter(n=>view.ids.has(n.href));if(!ns.length&&!showEmptyDomains())continue;const p=G.screen(camera,g.cx,g.cy,w,h),r=g.radius*k;
  ctx.beginPath();if(lens==='motherboard'||lens==='spectrum'){ctx.roundRect(p.x-r,p.y-r*.89,r*2,r*1.78,Math.min(11,r*.12))}else ctx.ellipse(p.x,p.y,r,Math.max(10,r*(lens==='universe'?.8:.92)),0,0,Math.PI*2);
  ctx.fillStyle=g.color+(lens==='sky'?'06':lens==='neural'?'16':'0d');ctx.fill();ctx.strokeStyle=g.color+(lens==='spectrum'?'75':'37');ctx.lineWidth=1;ctx.setLineDash(lens==='motherboard'||lens==='spectrum'?[]:[4,7]);ctx.stroke();ctx.setLineDash([]);
  if(lens==='universe')for(const f of [.42,.72]){ctx.beginPath();ctx.ellipse(p.x,p.y,r*f,Math.max(5,r*f*.8),0,0,Math.PI*2);ctx.strokeStyle=g.color+'24';ctx.stroke()}
 }
 // Batch low-emphasis relations by type to minimize draw calls.
 for(const type of G.kinds){ctx.beginPath();for(const ed of view.edges){if(kindOf(ed,view.effective)!==type)continue;if(activeNode&&(ed.a===activeNode||ed.b===activeNode)||ed===activeEdge||routeKeys.has(G.pairKey(ed))||proposalKeys.has(G.pairKey(ed)))continue;if(pts.has(ed.a)&&pts.has(ed.b))traceEdge(ed)}ctx.strokeStyle=colors[type]+(activeNode||activeEdge||routeActive?'16':rel>2?'42':'35');ctx.lineWidth=rel>2?.9:.7;ctx.setLineDash(type==='questions'?[5,4]:type==='navigation'?[2,5]:[]);ctx.stroke();ctx.setLineDash([])}
 for(const ed of view.edges){const active=ed===activeEdge||routeKeys.has(G.pairKey(ed))||proposalKeys.has(G.pairKey(ed))||(activeNode&&(ed.a===activeNode||ed.b===activeNode));if(!active)continue;const a=pts.get(ed.a),b=pts.get(ed.b);if(!a||!b)continue;const type=kindOf(ed,view.effective);ctx.beginPath();traceEdge(ed);ctx.strokeStyle=ed===activeEdge?'#e7d59d':colors[type];ctx.lineWidth=ed===activeEdge?3:routeKeys.has(G.pairKey(ed))||proposalKeys.has(G.pairKey(ed))?2.3:1.6;ctx.setLineDash(type==='questions'?[5,4]:type==='navigation'?[2,5]:[]);ctx.stroke();ctx.setLineDash([])}
 const qMatches=state.q.trim()?new Set(G.search(model,state.q,lang,view.nodes).map(n=>n.href)):null;
 const routeNodes=new Set([...(route?.flatMap(r=>[r.from,r.to])||[]),...proposalNodes]);
 for(const n of view.nodes){const p=pts.get(n.href),r=G.clamp(n.r*k,2.1,13);if(p.x< -20||p.y< -20||p.x>w+20||p.y>h+20)continue;
  const bright=!activeNode&&!routeActive&&!activeEdge||highlight.has(n.href)||routeNodes.has(n.href)||activeEdge&&(activeEdge.a===n.href||activeEdge.b===n.href);
  ctx.globalAlpha=(bright?1:.27)*(qMatches&&!qMatches.has(n.href)?.45:1);
  ctx.beginPath();if(lens==='motherboard')ctx.roundRect(p.x-r,p.y-r*.72,r*2,r*1.44,Math.min(3,r*.25));else ctx.arc(p.x,p.y,r,0,Math.PI*2);
  if(n.indexed){if((lens==='neural'||lens==='universe'||lens==='sky')&&bright&&r>3){ctx.shadowBlur=Math.min(11,r*1.5);ctx.shadowColor=n.color}ctx.fillStyle=n.color;ctx.fill();ctx.shadowBlur=0}else{ctx.strokeStyle='#b7cbba';ctx.lineWidth=1.2;ctx.stroke()}
  if(n.href===selected||n.href===activeNode||routeNodes.has(n.href)||qMatches?.has(n.href)){ctx.strokeStyle=n.href===selected||proposalContext&&(n.href===proposalContext.a||n.href===proposalContext.b)?'#f2d794':n.color;ctx.lineWidth=n.href===selected?2:1.2;ctx.beginPath();ctx.arc(p.x,p.y,r+4,0,Math.PI*2);ctx.stroke()}
 }ctx.globalAlpha=1;
 // Label collisions are resolved in screen space; the node layout never moves.
 const occupied=[];function paintLabel(text,x,y,size,color,weight='500',max=225,wrap=false){
  ctx.font=weight+' '+size+'px '+(lang==='ar'?'"Noto Kufi Arabic","IBM Plex Sans Arabic",':'')+'system-ui,sans-serif';ctx.direction=dir;ctx.textAlign='center';ctx.textBaseline='middle';
  let lines=[text];if(wrap&&ctx.measureText(text).width>max){const words=text.split(' ');if(words.length>1){let first='',second='';for(const word of words){if(!second&&ctx.measureText((first+' '+word).trim()).width<=max)first=(first+' '+word).trim();else second=(second+' '+word).trim()}if(first&&second)lines=[first,second]}}
  lines=lines.map(s=>{while(ctx.measureText(s).width>max&&s.length>4)s=s.slice(0,-2)+'…';return s});const tw=Math.max(...lines.map(s=>ctx.measureText(s).width))+12,th=(size+3)*lines.length+5;
  const box={x:x-tw/2,y:y-th/2,w:tw,h:th};
  if(box.x<2||box.y<2||box.x+tw>w-2||box.y+th>h-2||occupied.some(b=>!(box.x+tw<b.x||b.x+b.w<box.x||box.y+th<b.y||b.y+b.h<box.y)))return;
  occupied.push(box);ctx.fillStyle='#07170ee8';ctx.fillRect(box.x,box.y,tw,th);ctx.fillStyle=color;lines.forEach((s,i)=>ctx.fillText(s,x,y+(i-(lines.length-1)/2)*(size+3)));
 }
 if(rel<2.8||state.mode==='clusters')for(const g of displayGroups()){const count=g.nodes.filter(n=>view.ids.has(n.href)).length;if(!count&&!showEmptyDomains())continue;const p=G.screen(camera,g.cx,g.labelY??(g.cy-g.radius*.96-15),w,h);paintLabel(groupLabel(g)+' · '+fmt(count),p.x,p.y,rel<1.4?12:13,g.color,'650',rel<1.4?Math.min(170,w/4-10):230,true)}
 const labelNodes=[...view.nodes].sort((a,b)=>Number(b.href===activeNode)-Number(a.href===activeNode)||Number(routeNodes.has(b.href))-Number(routeNodes.has(a.href))||b.degree-a.degree);
 for(const n of labelNodes){if(!(n.href===activeNode||routeNodes.has(n.href)||qMatches?.has(n.href)||rel>4.5||rel>2.2&&n.degree>=5||rel>1.3&&n.degree>=20))continue;const p=pts.get(n.href);if(!p)continue;paintLabel((n.lki?n.lki+' · ':'')+titleOf(n),p.x,p.y-G.clamp(n.r*k,3,14)-12,rel>3?13:12,n.href===activeNode?'#f3db9a':'#dcecdf',n.href===activeNode?'700':'500',230)}
 if(lens==='neural'&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.hidden&&(selected||selectedEdge||routeKeys.size)){
   const active=view.edges.filter(ed=>ed===selectedEdge||routeKeys.has(G.pairKey(ed))||selected&&(ed.a===selected||ed.b===selected));for(const ed of active.slice(0,24))pulse(ed,performance.now());if(active.length)frame();
 }
 drawMini();
}
function drawMini(){
 const mw=minimap.clientWidth,mh=minimap.clientHeight;if(!mw||!mh)return;const md=Math.min(devicePixelRatio||1,2);if(minimap.width!==Math.round(mw*md)||minimap.height!==Math.round(mh*md)){minimap.width=Math.round(mw*md);minimap.height=Math.round(mh*md)}
 mc.setTransform(md,0,0,md,0,0);mc.fillStyle='#0b2117';mc.fillRect(0,0,mw,mh);const k=Math.min(mw/G.W,mh/G.H)*.92,ox=(mw-G.W*k)/2,oy=(mh-G.H*k)/2;
 for(const n of view.nodes){mc.fillStyle=n.color;mc.fillRect(ox+n.x*k,oy+n.y*k,1.5,1.5)}
 const ww=w/camera.k*k,hh=h/camera.k*k;mc.strokeStyle='#f0d496';mc.lineWidth=1;mc.strokeRect(ox+camera.x*k-ww/2,oy+camera.y*k-hh/2,ww,hh);
}
function resize(){const rect=area.getBoundingClientRect();const nw=Math.max(1,rect.width),nh=Math.max(1,rect.height);if(Math.abs(nw-w)<.5&&Math.abs(nh-h)<.5&&dpr===Math.min(devicePixelRatio||1,2))return;
 w=nw;h=nh;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 if(!camera){camera=state.camera||(proposalContext?G.fit(w,h,[...proposalNodes].map(id=>model.by.get(id))):null)||((state.cluster||state.domain||state.collection||view.nodes.length!==model.nodes.length)?G.fit(w,h,view.nodes):worldBounds());if(!state.camera&&selected&&model.by.has(selected)){const n=model.by.get(selected);camera={x:n.x,y:n.y,k:worldBounds().k*3.1}}}settle();frame();
}
new ResizeObserver(resize).observe(area);
const actionsAt=(ev)=>{const r=canvas.getBoundingClientRect();return {x:ev.clientX-r.left,y:ev.clientY-r.top}};
function hit(p){
 let match=null,best=Infinity;for(const n of view.nodes){const a=G.screen(camera,n.x,n.y,w,h),d=Math.hypot(p.x-a.x,p.y-a.y),r=G.clamp(n.r*camera.k,4,13)+5;if(d<r&&d<best){best=d;match={node:n}}}if(match)return match;
 const rel=camera.k/worldBounds().k;
 if(rel<2.4||state.mode==='clusters'){for(const g of displayGroups()){if(!g.filter||(!g.nodes.some(n=>view.ids.has(n.href))&&!showEmptyDomains()))continue;const a=G.screen(camera,g.cx,g.labelY??(g.cy-g.radius*.96-15),w,h);if(Math.abs(p.x-a.x)<Math.min(110,Math.max(40,g.radius*camera.k))&&Math.abs(p.y-a.y)<14)return {group:g}}}
 // Edge hit testing is in screen pixels and ignores distant lines.
 const wp=G.world(camera,p.x,p.y,w,h);for(const ed of view.edges){const d=V.pointDistance(wp,edgeGeometry.get(ed))*camera.k;if(d<4.2&&d<best){best=d;match={edge:ed}}}return match;
}
function hoverAt(p){hover=hit(p);tip.hidden=!hover;canvas.classList.toggle('lg-hit',!!hover);if(!hover){frame();return}
 const label=hover.node?titleOf(hover.node):hover.group?groupLabel(hover.group):titleOf(model.by.get(hover.edge.a))+' · '+titleOf(model.by.get(hover.edge.b));
 const sub=hover.node?(hover.node.lki?hover.node.lki+' · ':'')+fmt(hover.node.degree)+' '+t('degree')+(G.localizedTitle(hover.node,lang).original?' · '+t('original'):''):hover.group?t(hover.group.filter==='domain'?'domain':'cluster'):hover.edge.kinds.map(t).join(' · ');
 tip.replaceChildren(e('strong','',label),e('small','',sub));if(hover.node?.excerpt?.translations?.[lang]?.[1])tip.append(e('small','',hover.node.excerpt.translations[lang][1]));tip.style.left=Math.max(8,Math.min(w-tip.offsetWidth-8,p.x+15))+'px';tip.style.top=Math.max(8,Math.min(h-tip.offsetHeight-8,p.y+14))+'px';frame();
}
function activate(p){const a=hit(p);if(!a){clear();return}if(a.node)selectNode(a.node.href);else if(a.edge)selectEdge(a.edge);else if(a.group){state[a.group.filter]=a.group.id;state.mode='clusters';apply(true)}}
canvas.addEventListener('wheel',ev=>{ev.preventDefault();const p=actionsAt(ev),d=ev.deltaY*(ev.deltaMode===1?16:ev.deltaMode===2?h:1);zoomAt(Math.exp(-G.clamp(d,-180,180)*.0024),p.x,p.y);hover=null;tip.hidden=true;syncSoon()},{passive:false});
canvas.addEventListener('pointerdown',ev=>{if(ev.button!==0&&ev.pointerType==='mouse')return;const p=actionsAt(ev);canvas.setPointerCapture(ev.pointerId);pointers.set(ev.pointerId,p);hover=null;tip.hidden=true;canvas.classList.add('lg-drag');if(pointers.size===1){drag={start:p,last:p};panMoved=false}else if(pointers.size===2){const [a,b]=[...pointers.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2};panMoved=true}frame()});
canvas.addEventListener('pointermove',ev=>{const p=actionsAt(ev);if(!pointers.has(ev.pointerId)){if(ev.pointerType==='mouse')hoverAt(p);return}pointers.set(ev.pointerId,p);
 if(pointers.size>=2&&pinch){const [a,b]=[...pointers.values()],d=Math.hypot(a.x-b.x,a.y-b.y),x=(a.x+b.x)/2,y=(a.y+b.y)/2;if(pinch.d>2&&d>2){camera.x-=(x-pinch.x)/camera.k;camera.y-=(y-pinch.y)/camera.k;zoomAt(d/pinch.d,x,y)}pinch={d,x,y};panMoved=true}
 else if(drag){if(Math.hypot(p.x-drag.start.x,p.y-drag.start.y)>5)panMoved=true;if(panMoved){camera.x-=(p.x-drag.last.x)/camera.k;camera.y-=(p.y-drag.last.y)/camera.k;settle();frame()}drag.last=p}
});
function endPointer(ev){if(!pointers.has(ev.pointerId))return;const p=actionsAt(ev);pointers.delete(ev.pointerId);if(pointers.size){pinch=null;const a=[...pointers.values()][0];drag={start:a,last:a};panMoved=true;return}canvas.classList.remove('lg-drag');if(!panMoved&&ev.type==='pointerup')activate(p);drag=pinch=null;sync()}
canvas.addEventListener('pointerup',endPointer);canvas.addEventListener('pointercancel',endPointer);
canvas.addEventListener('pointerleave',()=>{if(!pointers.size){hover=null;tip.hidden=true;canvas.classList.remove('lg-hit');frame()}});
canvas.addEventListener('dblclick',ev=>{const a=hit(actionsAt(ev));if(a?.node)selectNode(a.node.href,true);else{const p=actionsAt(ev);zoomAt(1.6,p.x,p.y);sync()}});
canvas.addEventListener('keydown',ev=>{let handled=true;switch(ev.key){case '+':case '=':zoomAt(1.3);break;case '-':zoomAt(1/1.3);break;case 'Home':camera=view.nodes.length===model.nodes.length?worldBounds():G.fit(w,h,view.nodes);break;case 'ArrowLeft':camera.x-=90/camera.k;break;case 'ArrowRight':camera.x+=90/camera.k;break;case 'ArrowUp':camera.y-=90/camera.k;break;case 'ArrowDown':camera.y+=90/camera.k;break;case 'Escape':clear();break;case 'Enter':if(selected)focusCamera(model.by.get(selected));else searchInput.focus();break;default:handled=false}if(handled){ev.preventDefault();settle();frame();sync()}});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!document.querySelector('.lux-report-dialog[open]')){if(work.classList.contains('lg-expanded')){work.classList.remove('lg-expanded');resize()}else if(!inspector.hidden){clear()}}});
minimap.onclick=ev=>{const r=minimap.getBoundingClientRect(),k=Math.min(r.width/G.W,r.height/G.H)*.92;camera.x=(ev.clientX-r.left-(r.width-G.W*k)/2)/k;camera.y=(ev.clientY-r.top-(r.height-G.H*k)/2)/k;settle();frame();sync()};
minimap.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();camera=worldBounds();frame();sync()}};
function saveScene(){try{localStorage.setItem('luxdot.graph33.scene',JSON.stringify(snapshot()));restore.disabled=false;feedback.textContent=t('saved')}catch{feedback.textContent=t('error')}}
function restoreScene(){try{const raw=JSON.parse(localStorage.getItem('luxdot.graph33.scene')||'null');if(!raw)return;state=G.validateScene(raw,model);geometry();selected=state.focus;selectedEdge=model.edges.find(e=>G.pairKey(e)===state.edge)||null;proposalState();camera=state.camera||(proposalContext?G.fit(w,h,[...proposalNodes].map(id=>model.by.get(id))):worldBounds());trail=state.trail;inspector.hidden=true;apply(false);feedback.textContent=t('restore')}catch{feedback.textContent=t('error')}}
try{restore.disabled=!localStorage.getItem('luxdot.graph33.scene')}catch{restore.disabled=true;save.disabled=true}
async function share(){const url=sceneURL(true).href;sync();try{await navigator.clipboard.writeText(url);feedback.textContent=t('copied')}catch{feedback.replaceChildren();const copy=e('input','lg-copy');copy.readOnly=true;copy.value=url;copy.setAttribute('aria-label',t('share'));feedback.append(copy);copy.select()}}
function saveImage(){draw();const out=document.createElement('canvas'),strip=86*dpr;out.width=canvas.width;out.height=canvas.height+strip;const c=out.getContext('2d');c.fillStyle='#081910';c.fillRect(0,0,out.width,out.height);c.drawImage(canvas,0,strip);c.fillStyle='#e7d39a';c.font=(19*dpr)+'px system-ui';c.textBaseline='top';c.direction=dir;c.textAlign=dir==='rtl'?'right':'left';const x=dir==='rtl'?out.width-16*dpr:16*dpr;c.fillText('LuxDot · '+t('title')+' · '+v(state.lens),x,10*dpr,out.width-32*dpr);c.font=(12*dpr)+'px system-ui';c.fillStyle='#d3e6d7';const msg=fmt(view.nodes.length)+' '+t('records')+' · '+fmt(view.edges.length)+' '+t('pairs');c.fillText(msg,x,38*dpr);c.fillText(proposalContext?it('caveat'):t('scope'),x,57*dpr,out.width-32*dpr);out.toBlob(blob=>{if(!blob)return;const u=URL.createObjectURL(blob),a=e('a');a.href=u;a.download='LuxDot-Knowledge-Graph-'+state.lens+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),4000)},'image/png')}
reportButton.__lxReportResolve=()=>{const r=e('section');r.lang=lang;r.dir=dir;r.append(e('h2','',t('title')+' · '+v(state.lens)),e('p','',v('metaphor')+(state.lens==='spectrum'?' '+v('spectrumNote'):'')),e('p','',t('scope')),e('p','',fmt(view.nodes.length)+' '+t('records')+' · '+fmt(view.edges.length)+' '+t('pairs')));if(state.cluster)r.append(e('p','',t('cluster')+' · '+groupLabel(model.groupBy.get(state.cluster))));if(state.domain)r.append(e('p','',t('domain')+' · '+L.domains[lang][state.domain]));if(state.collection)r.append(e('p','',v('collection')+' · '+collectionLabel(state.collection)));if(view.effective!=='all')r.append(e('p','',t('relation')+' · '+t(view.effective)));
 if(proposalContext&&intel){r.append(e('h3','',it('proposals')),intel.reportFor(proposalContext.id));}
 else if(selectedEdge){if(evidenceData&&evidence?.reportPair){r.append(evidence.reportPair(G.pairKey(selectedEdge)))}else{r.append(e('h3','',titleOf(model.by.get(selectedEdge.a))+' · '+titleOf(model.by.get(selectedEdge.b))));r.append(e('p','',selectedEdge.kinds.map(t).join(' · ')));for(const s of selectedEdge.sources||[]){const p=e('p');p.append(sourceLink(s),e('span','',' · '+s.a_review+' / '+s.b_review));r.append(p)}for(const x of selectedEdge.editorial||[])r.append(e('p','',titleOf(model.by.get(x.from))+' → '+titleOf(model.by.get(x.to))+' · '+x.relationship));for(const q of selectedEdge.questions||[]){const i={ar:0,en:1,nl:2}[lang]??1;r.append(e('p','',q.question[i]),e('p','',q.method[i]))}for(const x of selectedEdge.navigation||[])r.append(e('p','',titleOf(model.by.get(x.parent))+' / '+titleOf(model.by.get(x.child))))}}
 else if(selected){const n=model.by.get(selected);r.append(e('h3','',labelFor(n)),safeLink(n.href,t('open')),e('p','',fmt(n.degree)+' '+t('degree')));const list=e('ul');for(const rel of model.adj.get(n.href)||[]){if(!view.edges.includes(rel.edge))continue;const li=e('li');li.append(safeLink(rel.href,titleOf(model.by.get(rel.href))),e('span','',' · '+rel.edge.kinds.map(t).join(' · ')));list.append(li)}r.append(list)}
 else if(route?.length){r.append(e('h3','',t('route')),e('p','',t('pathNotice')));for(const id of [route[0].from,...route.map(x=>x.to)]){const p=e('p');p.append(safeLink(id,titleOf(model.by.get(id))));r.append(p)}}
 else{for(const g of displayGroups()){const count=g.nodes.filter(n=>view.ids.has(n.href)).length;if(count)r.append(e('p','',groupLabel(g)+' · '+fmt(count)))}}
 return {root:r,title:t('title')+' · '+v(state.lens)+(proposalContext?' · '+it('proposals'):''),scope:'index',source:'https://luxdot.org/knowledge-graph.html'}};
resize();apply(false);if(selected){renderNode(model.by.get(selected));if(trail.at(-1)!==selected)trail.push(selected);renderTrail()}if(state.mode==='path'&&state.from&&state.to)findRoute(false);frame();if(enrichMap&&(params.get('enrich')==='1'||location.hash==='#lx41'))requestAnimationFrame(()=>enrichMap.open());else if(gapMap&&(params.get('gap')==='1'||location.hash==='#lx40'))requestAnimationFrame(()=>gapMap.open());else if(argMap&&(params.get('argument')==='1'||location.hash==='#lx39'))requestAnimationFrame(()=>argMap.open());else if(cmp&&(params.get('compare')==='1'||location.hash==='#lx38'))requestAnimationFrame(()=>cmp.open());else if(evidence&&(params.get('evidence')==='1'||location.hash==='#lx36'))requestAnimationFrame(()=>deepNode?evidence.openRecord(deepNode):evidence.open());else if(intel&&(params.get('intel')==='1'||location.hash==='#lx35'))requestAnimationFrame(()=>intel.open());
})();
