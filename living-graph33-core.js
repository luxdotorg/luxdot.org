/* LX33: deterministic research map. Coordinates are a visual layout, not evidence. */
(function(factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else window.LuxDotGraph33=api})(function(){
'use strict';
const kinds=['sources','editorial','questions','navigation'], W=1800,H=1350;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const normalize=s=>String(s??'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[^\p{L}\p{N}\s]/gu,' ').trim();
const pairKey=e=>[e.a,e.b].sort().join('|');
const groupColors=['#78c5a2','#c9a34e','#b3a5dc','#ba926d','#87b4d6','#aabbe9','#8bb7a0','#4bb8bd','#d0a6a0','#95bd77','#d6b87b','#e19fbd','#a4b8aa'];
function build(db,structure,manifest,excerpts){
 const index=new Map(structure.records.filter(r=>!r.aliasOf).map(r=>[r.id,r]));
 const groups=structure.clusters.map((c,i)=>({...c,color:groupColors[i]})).concat([{id:'tools',name:['أدوات وسجلات أخرى','Knowledge tools & other records','Kennisinstrumenten en overige dossiers'],color:groupColors[12]}]);
 const map=new Map(db.nodes.map(n=>[n.href,{...n,cluster:index.get(n.href)?.primary||'tools',indexed:true}]));
 for(const [id,r] of index){if(!map.has(id)){const m=manifest[id]||{};map.set(id,{href:id,title:m.title||id,labels:[],lki:r.lki||m.lki||'',domains:[],cluster:r.primary,indexed:false})}}
 const by=map, nodes=[...map.values()];for(const n of nodes)n.collection=index.get(n.href)?.legacyCluster||manifest[n.href]?.cluster||'';const collections=[...new Set(nodes.map(n=>n.collection).filter(Boolean))].sort();const edges=db.edges.filter(e=>by.has(e.a)&&by.has(e.b)),adj=new Map(nodes.map(n=>[n.href,[]]));
 for(const e of edges){adj.get(e.a).push({href:e.b,edge:e});adj.get(e.b).push({href:e.a,edge:e})}
 const domainBy=new Map(db.domains.map(d=>[d.id,d]));
 const groupBy=new Map(groups.map((g,i)=>[g.id,{...g,cx:235+(i%4)*445+(Math.floor(i/4)%2)*35,cy:185+Math.floor(i/4)*340,nodes:[]}]));
 // Place the 13th group in the middle of the bottom row.
 const last=groupBy.get('tools');last.cx=900;last.cy=1190;
 for(const n of nodes){n.degree=adj.get(n.href).length;n.color=domainBy.get(n.domains[0])?.color||groupBy.get(n.cluster)?.color||'#9db7a5';n.excerpt=excerpts?.[n.href]||null;(groupBy.get(n.cluster)||last).nodes.push(n)}
 for(const g of groupBy.values()){
  g.nodes.sort((a,b)=>b.degree-a.degree||a.href.localeCompare(b.href));
  g.radius=Math.max(65,Math.sqrt(g.nodes.length)*17+23);
  g.nodes.forEach((n,i)=>{const a=i*2.399963229728653;const r=i===0?0:Math.sqrt(i)*17;n.x=g.cx+Math.cos(a)*r;n.y=g.cy+Math.sin(a)*r*.9;n.r=clamp(3.2+Math.sqrt(n.degree)*.9,3.8,11)});
 }
 return {nodes,edges,by,adj,groups:[...groupBy.values()],groupBy,collections,domains:db.domains,domainBy,stats:db.stats};
}
function localizedTitle(n,lang){
 const x=n.excerpt?.translations?.[lang]?.[0];if(x)return {text:x,original:false};
 const i={ar:0,en:1,nl:2}[lang];if(i!==undefined&&n.labels[i])return {text:n.labels[i],original:lang==='ar'&&!/[\u0600-\u06ff]/u.test(n.labels[i])};
 return {text:n.labels[1]||n.title||n.href,original:true};
}
function search(model,q,lang,subset=model.nodes){
 const terms=normalize(q).split(/\s+/).filter(Boolean);
 return subset.filter(n=>terms.every(t=>normalize([n.href,n.title,n.lki,n.legacy_lki,...n.labels,localizedTitle(n,lang).text].join(' ')).includes(t))).sort((a,b)=>Number(normalize(b.lki)===normalize(q)&&!!q)-Number(normalize(a.lki)===normalize(q)&&!!q)||b.degree-a.degree||a.href.localeCompare(b.href));
}
function visible(model,{cluster='',domain='',collection='',kind='all',mode='all'}={}){
 const effective=mode==='sources'?'sources':mode==='questions'?'questions':kind;
 let nodes=model.nodes.filter(n=>(!cluster||n.cluster===cluster)&&(!domain||n.domains.includes(domain))&&(!collection||n.collection===collection));
 let ids=new Set(nodes.map(n=>n.href)),edges=model.edges.filter(e=>ids.has(e.a)&&ids.has(e.b)&&(effective==='all'||e.kinds.includes(effective)));
 if(mode==='sources'||mode==='questions'){
  ids=new Set(edges.flatMap(e=>[e.a,e.b]));nodes=nodes.filter(n=>ids.has(n.href));
 }
 return {nodes,edges,ids:new Set(nodes.map(n=>n.href)),effective};
}
function shortest(edges,from,to,max=12){
 if(from===to)return [];
 const adj=new Map();for(const e of edges)for(const [a,b] of [[e.a,e.b],[e.b,e.a]]){if(!adj.has(a))adj.set(a,[]);adj.get(a).push({href:b,edge:e})}
 const q=[{node:from,steps:[]}],seen=new Set([from]);
 for(let i=0;i<q.length;i++){const {node,steps}=q[i];if(steps.length>=max)continue;for(const n of adj.get(node)||[]){if(seen.has(n.href))continue;const path=steps.concat([{from:node,to:n.href,edge:n.edge}]);if(n.href===to)return path;seen.add(n.href);q.push({node:n.href,steps:path})}}return null;
}
function fit(width,height,nodes=null){
 if(!nodes||!nodes.length)return {x:W/2,y:H/2,k:Math.min(width/W,height/H)*.96};
 const minX=Math.min(...nodes.map(n=>n.x)),maxX=Math.max(...nodes.map(n=>n.x)),minY=Math.min(...nodes.map(n=>n.y)),maxY=Math.max(...nodes.map(n=>n.y));
 const k=Math.min(width/Math.max(200,maxX-minX+160),height/Math.max(180,maxY-minY+160),3.2);return {x:(minX+maxX)/2,y:(minY+maxY)/2,k};
}
function screen(cam,x,y,w,h){return {x:w/2+(x-cam.x)*cam.k,y:h/2+(y-cam.y)*cam.k}}
function world(cam,x,y,w,h){return {x:cam.x+(x-w/2)/cam.k,y:cam.y+(y-h/2)/cam.k}}
function zoom(cam,factor,px,py,w,h,min=.08,max=7){const p=world(cam,px,py,w,h),k=clamp(cam.k*factor,min,max);return {x:p.x-(px-w/2)/k,y:p.y-(py-h/2)/k,k}}
function validateScene(raw,model){
 const keys=new Set(['all','clusters','path','sources','questions']),modes=keys;
 const val=(v,ok,d='')=>ok(v)?v:d,number=(v,lo,hi)=>typeof v==='number'&&Number.isFinite(v)&&v>=lo&&v<=hi;
 const p=raw||{},node=v=>model.by.has(v);
 return {proposal:val(p.proposal,v=>typeof v==='string'&&v.length<500&&v.split('|').length===2&&v.split('|').every(node)&&!model.edges.some(e=>pairKey(e)===v)),lens:val(p.lens,v=>['clusters','sky','universe','neural','motherboard','spectrum'].includes(v),'clusters'),mode:val(p.mode,v=>modes.has(v),'all'),cluster:val(p.cluster,v=>model.groupBy.has(v)),domain:val(p.domain,v=>model.domainBy.has(v)),collection:val(p.collection,v=>model.collections.includes(v)),kind:val(p.kind,v=>kinds.includes(v)||v==='all','all'),focus:val(p.focus,node),edge:val(p.edge,v=>model.edges.some(e=>pairKey(e)===v)),from:val(p.from,node),to:val(p.to,node),q:typeof p.q==='string'?p.q.slice(0,160):'',camera:p.camera&&number(p.camera.x,-5000,6800)&&number(p.camera.y,-5000,6350)&&number(p.camera.k,.06,7)?p.camera:null,trail:Array.isArray(p.trail)?p.trail.filter(node).slice(-20):[]};
}
return {kinds,W,H,clamp,normalize,pairKey,build,localizedTitle,search,visible,shortest,fit,screen,world,zoom,validateScene};
});
