(function(){
'use strict';
const validLink=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}};
const text3=t=>Array.isArray(t)&&t.length===3&&t.every(s=>typeof s==='string'&&s.trim());
const allowedTowns={chaam:'NL',breda:'NL',alphen:'NL',hoogstraten:'BE'};
const isValid=p=>p&&/^[a-z0-9-]+$/.test(p.id)&&p.visibility==='public-institution'&&allowedTowns[p.town]===p.country&&['church','museum'].includes(p.kind)&&Number.isFinite(p.lat)&&p.lat>51.35&&p.lat<51.65&&Number.isFinite(p.lon)&&p.lon>4.65&&p.lon<5.05&&text3(p.name)&&text3(p.note)&&typeof p.address==='string'&&p.address.trim()&&Array.isArray(p.research)&&p.research.length>0&&p.research.every(r=>Array.isArray(r)&&/^[a-z0-9-]+\.html$/.test(r[0])&&text3(r[1]))&&Array.isArray(p.sources)&&['identity','coordinate'].every(role=>p.sources.some(s=>s.role===role&&validLink(s.url)&&s.title&&s.locator&&typeof s.locator==='string'))&&p.sources.every(s=>['identity','coordinate'].includes(s.role)&&validLink(s.url)&&s.title&&s.locator);
function build(d){if(d?.schema!=='luxdot.heritage-locations.v1'||!/^\d{4}-\d{2}-\d{2}$/.test(d.reviewed)||!Array.isArray(d.rows))return [];const seen=new Set();return d.rows.filter(p=>isValid(p)&&!seen.has(p.id)&&seen.add(p.id))}
function norm(s){return String(s||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().trim()}
function filter(rows,town,query){const q=norm(query);return rows.filter(p=>(!town||p.town===town)&&(!q||norm([p.address,p.town,...p.name,...p.sources.map(s=>s.title)].join(' ')).includes(q)))}
function clusters(points,project,radius=34){const groups=[];for(const p of points){const xy=project(p);let g=groups.find(g=>g.some(b=>Math.hypot(xy[0]-b.xy[0],xy[1]-b.xy[1])<radius));if(!g){g=[];groups.push(g)}g.push({p,xy})}return groups.map(g=>({members:g.map(x=>x.p),x:g.reduce((a,b)=>a+b.xy[0],0)/g.length,y:g.reduce((a,b)=>a+b.xy[1],0)/g.length}))}
const api={build,filter,clusters,isValid};if(typeof module==='object'&&module.exports)module.exports=api;else window.LuxHeritage43=api;
})();
