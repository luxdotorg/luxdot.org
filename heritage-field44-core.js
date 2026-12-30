/* Local, versioned draft. The atlas register defines every allowed landmark. */
(function(){
'use strict';
const KEY='luxdot.heritage-field44.v1',checks=['source','access','observed'],MAX_NOTE=1200;
const prompts={
ledevaert:['أي أجزاء من المبنى الحالي يمكن تمييزها عن أعمال إعادة البناء؟ ما المصادر التي توثق ذلك؟','Which parts of the present building can be distinguished from reconstruction? What sources document the distinction?','Welke delen van het huidige gebouw zijn van de wederopbouw te onderscheiden? Welke bronnen documenteren dat?'],
grotekerk:['كيف يمكن مقارنة تفاصيل العمارة والذاكرة التذكارية بسجلات الكنيسة، دون استنتاج علاقة غير موثقة؟','How can the architecture and commemorative features be compared with church records, without inferring an undocumented relationship?','Hoe kunnen architectuur en gedenktekens met kerkarchieven worden vergeleken, zonder een ongedocumenteerd verband af te leiden?'],
waalse:['ما الأدلة المرئية وما الوثائق التي تميّز المبنى الحالي عن وصف المصلى التاريخي؟','Which visible features and documents distinguish the present building from descriptions of the historical chapel?','Welke zichtbare kenmerken en documenten onderscheiden het huidige gebouw van beschrijvingen van de historische kapel?'],
alphenmuseum:['كيف يوضح فهرس المتحف مكان العثور على كل قطعة وزمنها، وما حدود التأريخ؟','How does the museum catalogue document each object’s findspot and dating, and what are the limits?','Hoe documenteert de museumcatalogus de vindplaats en datering van elk object, en welke beperkingen gelden?'],
hoogstratenchurch:['ما عناصر المبنى التي يمكن مقارنتها بأماكن أخرى دون اعتبار التشابه دليلاً على اتصال تاريخي؟','Which building features can be compared with other places without treating similarity as proof of historical connection?','Welke gebouwkenmerken kunnen met andere plaatsen worden vergeleken zonder gelijkenis als bewijs van een historische relatie te beschouwen?']
};
const empty=()=>({version:1,items:[]});
function normalize(d,rows){const allowed=new Set(rows.map(r=>r.id)),seen=new Set();if(d?.version!==1||!Array.isArray(d.items))return empty();return {version:1,items:d.items.filter(x=>x&&allowed.has(x.id)&&!seen.has(x.id)&&seen.add(x.id)).map(x=>({id:x.id,checks:Object.fromEntries(checks.map(k=>[k,x.checks?.[k]===true])),note:typeof x.note==='string'?x.note.slice(0,MAX_NOTE):''}))}}
function change(d,rows,action){const n=normalize(d,rows),p=n.items.find(x=>x.id===action.id);if(action.type==='clear')return empty();if(action.type==='add'&&!p&&rows.some(r=>r.id===action.id))n.items.push({id:action.id,checks:Object.fromEntries(checks.map(k=>[k,false])),note:''});if(!p)return n;
 if(action.type==='remove')n.items=n.items.filter(x=>x.id!==action.id);
 if(action.type==='check'&&checks.includes(action.key))p.checks[action.key]=action.value===true;
 if(action.type==='note'&&typeof action.value==='string')p.note=action.value.slice(0,MAX_NOTE);
 if(action.type==='move'&&[-1,1].includes(action.delta)){const i=n.items.indexOf(p),j=i+action.delta;if(j>=0&&j<n.items.length)[n.items[i],n.items[j]]=[n.items[j],n.items[i]]}
 return n
}
function read(storage,rows){try{return normalize(JSON.parse(storage.getItem(KEY)||'null'),rows)}catch{return empty()}}
function save(storage,d,rows){try{const n=normalize(d,rows);if(n.items.length)storage.setItem(KEY,JSON.stringify(n));else storage.removeItem(KEY);return true}catch{return false}}
function summary(d,rows){const n=normalize(d,rows);return {sites:n.items.length,checked:n.items.reduce((s,p)=>s+checks.filter(k=>p.checks[k]).length,0),total:n.items.length*checks.length}}
function question(id,idx){return prompts[id]?.[idx]||prompts[id]?.[1]||''}
const api={KEY,checks,MAX_NOTE,empty,normalize,change,read,save,summary,question};if(typeof module==='object'&&module.exports)module.exports=api;else window.LuxField44=api;
})();
