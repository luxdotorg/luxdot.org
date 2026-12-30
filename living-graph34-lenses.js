/* LX34 · shared knowledge model, alternate deterministic layouts only.
   No lens adds, removes, infers or ranks relationships. */
(function(factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else window.LuxDotLenses34=api})(function(){
'use strict';
const lenses=['clusters','sky','universe','neural','motherboard','spectrum'], W=1800,H=1350, tau=Math.PI*2;
const valid=v=>lenses.includes(v)?v:'clusters';
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const order=(a,b)=>b.degree-a.degree||a.href.localeCompare(b.href);
const base=new WeakMap();
function original(model){
 if(!base.has(model))base.set(model,{nodes:new Map(model.nodes.map(n=>[n.href,{x:n.x,y:n.y,r:n.r}])),groups:model.groups.map(g=>({...g,nodes:[...g.nodes],filter:'cluster'}))});
 return base.get(model);
}
function scatter(g,style,index){
 const ns=[...g.nodes].sort(order),n=ns.length, radius=g.radius;
 ns.forEach((v,i)=>{
  let x=0,y=0;
  if(style==='motherboard'||style==='spectrum'){
   const cols=Math.max(1,Math.ceil(Math.sqrt(n*1.35))),rows=Math.ceil(n/cols), step=Math.min(style==='spectrum'?24:28,(style==='spectrum'?250:300)/Math.max(cols,rows,1));
   x=(i%cols-(Math.min(cols,n)-1)/2)*step;y=(Math.floor(i/cols)-(rows-1)/2)*step;
  }else if(style==='universe'){
   const r=i===0?0:Math.min(radius*.86,Math.sqrt(i)*Math.min(17,radius*.81/Math.sqrt(Math.max(1,n-1))));
   const a=i*2.399963229728653+index*.8; x=Math.cos(a)*r;y=Math.sin(a)*r*.78;
  }else{
   const a=i*2.399963229728653+index*.71,r=i===0?0:Math.sqrt(i)*Math.min(17,radius*.85/Math.sqrt(Math.max(1,n-1)));
   const jitter=style==='sky'?.83+(hash(v.href)%37)/100:1;
   x=Math.cos(a)*r*jitter;y=Math.sin(a)*r*(style==='neural'?.82:1)*jitter;
  }
  v.x=g.cx+x;v.y=g.cy+y;
 });
}
function apply(model,value){
 const lens=valid(value),src=original(model);let groups=src.groups.map(g=>({...g,nodes:[...g.nodes]}));
 for(const n of model.nodes){Object.assign(n,src.nodes.get(n.href))}
 if(lens==='clusters'){model.displayGroups=groups;model.lens=lens;return groups}
 if(lens==='spectrum'){
  groups=model.domains.map(d=>({id:d.id,color:d.color,nodes:[],filter:'domain'})).concat([{id:'untagged',color:'#9aabb0',nodes:[],filter:null}]);
  const by=new Map(groups.map(g=>[g.id,g]));
  for(const n of model.nodes)(by.get(n.domains[0])||by.get('untagged')).nodes.push(n);
  groups.forEach((g,i)=>{g.cx=160+(i%6)*295;g.cy=190+Math.floor(i/6)*315;g.radius=140;g.labelY=g.cy-140;scatter(g,lens,i)});
 }else if(lens==='universe'){
  groups.forEach((g,i)=>{const a=-Math.PI/2+i/12*tau;g.cx=i===12?900:900+Math.cos(a)*655;g.cy=i===12?675:675+Math.sin(a)*495;g.radius=i===12?170:Math.min(141,Math.max(65,Math.sqrt(g.nodes.length)*15+15));g.labelY=g.cy-g.radius*.82-16;scatter(g,lens,i)});
 }else if(lens==='neural'){
  // Two lobes are a conceptual metaphor, not anatomical or causal data.
  const positions=[[400,230],[760,220],[275,550],[700,555],[410,865],[710,1030],[1040,220],[1390,230],[1115,540],[1520,550],[1120,955],[1450,900],[900,665]];
  groups.forEach((g,i)=>{[g.cx,g.cy]=positions[i];g.radius=Math.min(158,Math.max(76,Math.sqrt(g.nodes.length)*17+17));g.labelY=g.cy-g.radius*.84-18;scatter(g,lens,i)});
 }else if(lens==='motherboard'){
  groups.forEach((g,i)=>{g.cx=235+(i%4)*445;g.cy=180+Math.floor(i/4)*340;if(i===12){g.cx=900;g.cy=1190}g.radius=140;g.labelY=g.cy-133;scatter(g,lens,i)});
 }else{
  const positions=[[220,230],[640,165],[1100,230],[1530,180],[340,560],[810,525],[1290,570],[1650,520],[200,920],[650,940],[1140,890],[1560,970],[890,1190]];
  groups.forEach((g,i)=>{[g.cx,g.cy]=positions[i];g.radius=Math.min(168,Math.max(65,Math.sqrt(g.nodes.length)*17+20));g.labelY=g.cy-g.radius-12;scatter(g,lens,i)});
 }
 model.displayGroups=groups;model.lens=lens;return groups;
}
function edgePoints(a,b,lens){
 if(lens==='motherboard'){const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;return Math.abs(b.x-a.x)>=Math.abs(b.y-a.y)?[[a.x,a.y],[mx,a.y],[mx,b.y],[b.x,b.y]]:[[a.x,a.y],[a.x,my],[b.x,my],[b.x,b.y]]}
 if(lens==='neural'||lens==='universe'){
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,sign=hash(a.href+'|'+b.href)%2?1:-1,bend=Math.min(lens==='neural'?100:65,d*.2)*sign,cx=(a.x+b.x)/2-dy/d*bend,cy=(a.y+b.y)/2+dx/d*bend,pts=[];
  for(let i=0;i<=10;i++){const t=i/10,u=1-t;pts.push([u*u*a.x+2*u*t*cx+t*t*b.x,u*u*a.y+2*u*t*cy+t*t*b.y])}return pts;
 }
 return [[a.x,a.y],[b.x,b.y]];
}
function pointDistance(p,pts){
 let best=Infinity;for(let i=1;i<pts.length;i++){const [ax,ay]=pts[i-1],[bx,by]=pts[i],dx=bx-ax,dy=by-ay,d=dx*dx+dy*dy,t=d?Math.max(0,Math.min(1,((p.x-ax)*dx+(p.y-ay)*dy)/d)):0;best=Math.min(best,Math.hypot(p.x-ax-t*dx,p.y-ay-t*dy))}return best;
}
return {lenses,valid,apply,edgePoints,pointDistance};
});
