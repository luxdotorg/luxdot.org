/* LX40 — observed documentation gaps, not evidence strength and not research conclusions. */
(function(factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else window.LuxDotGap40=api})(function(){
'use strict';
const kinds=['inventory','scope','unverified','role','unassigned','comparison'];
const levels=['foundation','provenance','refinement','none','restricted','tool'];
// The graph's tools cluster also contains a real Charles Darwin dossier. Only explicitly audited navigation/service pages qualify.
const toolPages=new Set('academy civilization-transformers-atlas common-ground cos knowledge-explorer knowledge-timeline library luxdot-method luxicon music-galaxy research-quality sls-spectrum sls-system world-knowledge-atlas'.split(' ').map(x=>x+'.html'));
const required=['inventory','scope','unverified','role','unassigned'];
const priority=g=>g.some(x=>['inventory','scope'].includes(x.kind))?'foundation':g.some(x=>['unverified','role'].includes(x.kind))?'provenance':g.some(x=>x.kind==='unassigned')?'refinement':'none';
function build(data,A){
 if(!data?.model?.nodes||!data?.blocked||!data?.evidence?.records||!A?.build)return null;
 const records=[];
 for(const n of data.model.nodes){
  const tree=A.build(data,n.href),r=data.evidence.records.get(n.href);
  if(!tree||!r)return null;
  if(tree.restricted){records.push({href:n.href,cluster:n.cluster,level:'restricted',restriction:tree.restricted,gaps:[]});continue}
  if(toolPages.has(n.href)&&n.cluster==='tools'&&!r.registered){records.push({href:n.href,cluster:n.cluster,level:'tool',gaps:[]});continue}
  const gaps=[],add=(kind,count,refs=[],nodes=[])=>gaps.push({kind,count,refs,nodes});
  const inventory=[...r.listed.values()], unverified=inventory.filter(s=>s.review==='unverified').map(s=>({url:s.url,label:s.label}));
  const unassigned=tree.nodes.filter(x=>x.kind==='inventorySource').map(x=>({url:x.url,label:x.label,node:x.id}));
  const issueRoles=[];
  if(!inventory.length)add('inventory',1);
  if(!tree.claims)add('scope',1);
  if(unverified.length)add('unverified',unverified.length,unverified);
  if(tree.comparison){
   for(const kind of ['supportSource','counterSource']){
    const refs=tree.nodes.filter(x=>x.kind===kind);
    if(!refs.length)issueRoles.push({kind,node:'question'});
    for(const x of refs.filter(x=>x.status==='unregistered'))issueRoles.push({kind,node:x.id,url:x.url,label:x.label});
   }
   if(issueRoles.length)add('role',issueRoles.length,issueRoles.filter(x=>x.url),issueRoles.map(x=>x.node));
  }
  if(unassigned.length)add('unassigned',unassigned.length,unassigned);
  // Comparison absence is a separate optional observation, not an automatic priority.
  if(!tree.comparison)add('comparison',1);
  records.push({href:n.href,cluster:n.cluster,level:priority(gaps),gaps,counts:{claims:tree.claims,references:inventory.length,comparison:Number(tree.comparison)},date:r.date});
 }
 const by=new Map(records.map(r=>[r.href,r]));
 if(by.size!==data.model.nodes.length)return null;
 return {records,by,counts:summary(records)};
}
function summary(records){
 const byKind=Object.fromEntries(kinds.map(k=>[k,records.filter(r=>r.gaps.some(g=>g.kind===k)).length]));
 const byLevel=Object.fromEntries(levels.map(k=>[k,records.filter(r=>r.level===k).length]));
 return {total:records.length,actionable:records.filter(r=>r.gaps.some(g=>required.includes(g.kind))).length,byKind,byLevel};
}
function filter(data,{ids,kind='',level='',cluster=''}={}){
 if(!data)return [];
 return data.records.filter(r=>(!ids||ids.has(r.href))&&(!kind||r.gaps.some(g=>g.kind===kind))&&(!level||r.level===level)&&(!cluster||r.cluster===cluster)).sort((a,b)=>levels.indexOf(a.level)-levels.indexOf(b.level)||a.href.localeCompare(b.href,'en'));
}
return {build,summary,filter,kinds,levels,required,toolPages};
});
