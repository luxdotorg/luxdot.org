/* Portable, user-owned backup. SHA-256 detects changes; it is not a signature. */
(function(){
'use strict';
const FORMAT='luxdot.heritage-field.backup',VERSION=1,MAX_BYTES=65536;
const C=typeof module==='object'&&module.exports?require('./heritage-field44-core'):window.LuxField44;
const exact=(v,keys)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(v,k));
function strictDraft(d,rows){
 if(!exact(d,['version','items'])||d.version!==1||!Array.isArray(d.items)||d.items.length<1||d.items.length>rows.length)throw Error('invalid');
 const ids=new Set(rows.map(p=>p.id)),seen=new Set();
 for(const item of d.items){
  if(!exact(item,['id','checks','note'])||!ids.has(item.id)||seen.has(item.id)||!exact(item.checks,C.checks)||!C.checks.every(k=>typeof item.checks[k]==='boolean')||typeof item.note!=='string'||item.note.length>C.MAX_NOTE)throw Error('invalid');
  seen.add(item.id);
 }
 return C.normalize(d,rows);
}
function validDate(v){if(typeof v!=='string'||v.length!==24)return false;const d=new Date(v);return Number.isFinite(d.getTime())&&d.toISOString()===v}
function payload(d,rows,exportedAt){if(!validDate(exportedAt))throw Error('invalid');return {format:FORMAT,version:VERSION,exportedAt,draft:strictDraft(d,rows)}}
async function fingerprint(p,cryptoApi){if(!cryptoApi?.subtle)throw Error('unavailable');const bytes=await cryptoApi.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(p)));return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')}
async function encode(d,rows,cryptoApi,exportedAt=new Date().toISOString()){
 const p=payload(d,rows,exportedAt),sha256=await fingerprint(p,cryptoApi),text=JSON.stringify({...p,sha256},null,2)+'\n';
 if(new TextEncoder().encode(text).length>MAX_BYTES)throw Error('size');return {text,sha256,filename:'LuxDot_Field_Notebook_'+exportedAt.slice(0,10)+'.json'};
}
async function decode(text,rows,cryptoApi){
 if(typeof text!=='string'||text.length>MAX_BYTES||new TextEncoder().encode(text).length>MAX_BYTES)throw Error('size');
 let obj;try{obj=JSON.parse(text)}catch{throw Error('invalid')}
 if(!exact(obj,['format','version','exportedAt','draft','sha256'])||obj.format!==FORMAT||obj.version!==VERSION||typeof obj.sha256!=='string'||!(/^[a-f0-9]{64}$/).test(obj.sha256))throw Error('invalid');
 const p=payload(obj.draft,rows,obj.exportedAt),sha256=await fingerprint(p,cryptoApi);if(sha256!==obj.sha256)throw Error('checksum');
 return {draft:p.draft,exportedAt:p.exportedAt,sha256};
}
const api={FORMAT,VERSION,MAX_BYTES,encode,decode};if(typeof module==='object'&&module.exports)module.exports=api;else window.LuxField45=api;
})();
