/* Local atlas geometry and privacy policy; no DOM and no new inferred relationships. */
(function(factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else window.LuxShaamVisual=api})(function(){
'use strict';
const W=218,H=60,STEP=248,ROW=80,PAD=24, center=[51.506,4.862];
function tree(nodes,mode='all',expanded=new Set(),rtl=false){
 const by=new Map(nodes.map(n=>[n.id,n])),children=new Map();
 for(const n of nodes){if(!children.has(n.p))children.set(n.p,[]);children.get(n.p).push(n)}
 const hits=new Set(nodes.filter(n=>mode==='doc'?n.s==='verified':mode==='hyp'?['hypothesis','open','pruned'].includes(n.s):true).map(n=>n.id)),allowed=new Set(hits);
 for(const id of hits){let p=by.get(id)?.p;while(p&&by.has(p)&&!allowed.has(p)){allowed.add(p);p=by.get(p).p}}
 const list=[],edges=[];let row=0;
 function visit(n,depth){const child=(children.get(n.id)||[]).filter(c=>allowed.has(c.id)),open=depth===0||expanded.has(n.id)||mode!=='all',visible=open?child:[],a={...n,depth,childCount:child.length,open,context:!hits.has(n.id),x:PAD+depth*STEP,y:0};list.push(a);
  if(visible.length){const cs=visible.map(c=>visit(c,depth+1));a.y=(cs[0].y+cs.at(-1).y)/2;for(const c of cs)edges.push({from:a,to:c})}else a.y=PAD+(row++)*ROW;
  return a;
 }
 const root=nodes.find(n=>n.p===null);if(root&&allowed.has(root.id))visit(root,0);
 const maxDepth=Math.max(1,...list.map(n=>n.depth)),width=PAD*2+W+STEP*maxDepth,height=Math.max(PAD*2+H,PAD*2+ROW*Math.max(0,row-1)+H);
 if(rtl)for(const n of list)n.x=width-n.x-W;
 return {nodes:list,edges,width,height,matchCount:hits.size,W,H};
}
const canPin=p=>p?.mapPin===true&&p.status==='reviewed'&&p.privacy==='Public'&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&Math.abs(p.lat)<=85&&Math.abs(p.lon)<=180;
function distance(p){if(!canPin(p))return null;const r=Math.PI/180,a=Math.sin((p.lat-center[0])*r/2)**2+Math.cos(center[0]*r)*Math.cos(p.lat*r)*Math.sin((p.lon-center[1])*r/2)**2;return 6371*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a))}
function mercator(lat,lon,z){const d=256*2**z,s=Math.sin(Math.max(-85.0511,Math.min(85.0511,lat))*Math.PI/180);return [(lon+180)/360*d,(.5-Math.log((1+s)/(1-s))/(4*Math.PI))*d]}
function unproject(x,y,z){const d=256*2**z;return [180/Math.PI*Math.atan(Math.sinh(Math.PI*(1-2*y/d))),x/d*360-180]}
function filterCare(points,group='',town='',query='',lang='en',label=p=>p.group){let q=query.toLocaleLowerCase().trim();return points.filter(p=>(!group||p.group===group)&&(!town||p.town===town)&&(!q||[p.name,p.town,label(p),p.category,p.description?.[lang]||p.description?.en].some(x=>String(x||'').toLocaleLowerCase().includes(q))))}
function timeline(events,model){const legacy=events.map((e,i)=>({key:'legacy-'+i,year:Number(e[0].match(/\d+/)?.[0]||0)*(e[0].includes('th')?100:1)-(e[0].includes('th')?100:0),period:e[0],title:e[1],descriptions:[e[2],e[3],e[4]],legacy:true}));const reviewed=model?model.timeline.map(e=>({key:e.id+':'+e.index,year:e.year,period:e.period,title:model.by.get(e.id).title,descriptions:e.evidence.claim,scope:e.evidence.scope,sources:e.evidence.sources,city:e.city,id:e.id,index:e.index,legacy:false})):[];return [...legacy,...reviewed].sort((a,b)=>a.year-b.year||Number(a.legacy)-Number(b.legacy)||a.key.localeCompare(b.key))}
return {tree,canPin,distance,mercator,unproject,filterCare,timeline,center,W,H};
});
