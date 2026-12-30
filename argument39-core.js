/* LX39: provenance tree derived only from Stage 36 checked claim scopes and explicitly
 * recorded comparison roles. This is a structure map, not a scientific inference graph. */
(function(factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else window.LuxDotArgument39=api})(function(){
'use strict';
const kinds=['root','claimGroup','claim','scope','claimSource','question','context','counterNote','test','supportGroup','supportSource','counterGroup','counterSource','inventoryGroup','inventorySource'];
const tr=x=>Array.isArray(x)&&x.length===3&&x.every(y=>typeof y==='string'&&y.trim());
const safeURL=x=>{if(typeof x!=='string')return false;try{const u=new URL(x);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password}catch{return false}};
const dispositions=['historical-context','open','limited','contradicted','unsupported'];
const dims={w:220,h:82,dx:280,dy:98,pad:20};
function sourceStatus(r,url){const s=r.listed.get(url);return !s?'unregistered':s.review==='checked-for-scoped-claim'&&r.bySource.get(url)?.length?'checked':s.review==='context-reviewed'?'context':'unverified'}
function build(data,id){
 if(!data?.model?.by?.has(id)||!data.evidence?.records?.has(id))return null;
 if(data.blocked.has(id))return {id,restricted:data.blocked.get(id)};
 if(!data.allowed.some(n=>n.href===id))return null;
 const r=data.evidence.records.get(id),nodes=[],by=new Map(),edges=[],used=new Set();
 const add=(id,kind,parent,extra={})=>{if(!kinds.includes(kind)||by.has(id)||parent&&!by.has(parent))throw Error('invalid argument node');const n={id,kind,parent,...extra,children:[]};nodes.push(n);by.set(id,n);if(parent){by.get(parent).children.push(id);edges.push({from:parent,to:id,kind})}return id};
 add('root','root','',{date:r.date,registered:r.registered});
 function source(id,parent,kind,s){if(!safeURL(s.url))return;used.add(s.url);add(id,kind,parent,{url:s.url,label:s.title||s.label||s.url,status:sourceStatus(r,s.url)})}
 if(r.claims.length){add('claims','claimGroup','root');for(const [i,c] of r.claims.entries()){const id='claim-'+(i+1);add(id,'claim','claims',{text:c.claim,claimId:c.id,status:c.status});add(id+'-scope','scope',id,{text:c.scope});const seen=new Set();for(const [j,s] of c.sources.entries()){if(seen.has(s.url))continue;seen.add(s.url);source(id+'-source-'+(j+1),id,'claimSource',s)}}}
 const c=r.comparison;
 if(c){add('question','question','root',{text:c.question,disposition:dispositions.includes(c.disposition)?c.disposition:'unrecorded'});if(tr(c.context))add('context','context','question',{text:c.context});add('counter-note','counterNote','question',{text:c.counter});add('test','test','question',{text:c.test});
  for(const [role,gkind,skind] of [['support','supportGroup','supportSource'],['counter','counterGroup','counterSource']]){const raw=Array.isArray(c[role+'_sources'])?c[role+'_sources']:[],seen=new Set(),refs=raw.filter(s=>safeURL(s?.url)&&!seen.has(s.url)&&seen.add(s.url));if(refs.length){add(role,gkind,'question');for(const [i,s] of refs.entries())source(role+'-source-'+(i+1),role,skind,s)}}
 }
 const inventory=[...r.listed.values()].filter(s=>!used.has(s.url));if(inventory.length){add('inventory','inventoryGroup','root');for(const [i,s] of inventory.entries())source('inventory-'+(i+1),'inventory','inventorySource',s)}
 return {id,nodes,edges,by,claims:r.claims.length,comparison:!!c,inventory:r.listed.size,registered:r.registered,date:r.date,unassigned:inventory.length,structured:!!(r.claims.length||c)};
}
function stats(data){if(!data)return null;const allowed=data.allowed.map(n=>build(data,n.href));return {records:allowed.length,structured:allowed.filter(r=>r.structured).length,inventoryOnly:allowed.filter(r=>!r.structured).length,claims:allowed.reduce((x,r)=>x+r.claims,0),comparisons:allowed.filter(r=>r.comparison).length,restricted:data.blocked.size}}
function layout(tree,collapsed=new Set(),rtl=false){
 if(!tree?.by?.has('root'))return {nodes:[],edges:[],by:new Map(),width:0,height:0};
 let row=0,maxDepth=0;const out=[],by=new Map(),edges=[];
 function walk(id,depth){const n=tree.by.get(id);maxDepth=Math.max(maxDepth,depth);const children=collapsed.has(id)?[]:n.children;const points=children.map(c=>walk(c,depth+1));const y=points.length?(points[0].y+points.at(-1).y)/2:dims.pad+dims.h/2+dims.dy*row++;
  const p={...n,depth,x:dims.pad+dims.w/2+dims.dx*depth,y};out.push(p);by.set(id,p);for(const q of points)edges.push({from:id,to:q.id,kind:q.kind});return p}
 walk('root',0);const width=dims.pad*2+dims.w+dims.dx*maxDepth,height=dims.pad*2+dims.h+dims.dy*Math.max(0,row-1);if(rtl)for(const p of out)p.x=width-p.x;out.sort((a,b)=>a.depth-b.depth||a.y-b.y);return {nodes:out,edges,by,width,height};
}
function fit(layout,w,h){const k=Math.max(.035,Math.min(1.05,(w-24)/Math.max(1,layout.width),(h-24)/Math.max(1,layout.height)));return {k,x:(w-layout.width*k)/2,y:(h-layout.height*k)/2}}
function zoom(view,mult,px,py,min=.035,max=3){const k=Math.max(min,Math.min(max,view.k*mult));return {k,x:px-(px-view.x)*k/view.k,y:py-(py-view.y)*k/view.k}}
function center(view,p,w,h,k=Math.max(.8,view.k)){k=Math.max(.035,Math.min(3,k));return {k,x:w/2-p.x*k,y:h/2-p.y*k}}
return {build,stats,layout,fit,zoom,center,dims,kinds,safeURL}
});
