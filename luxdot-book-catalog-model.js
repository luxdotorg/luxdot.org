/* Pure catalogue functions shared by both library routes and QA. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.LuxDotCatalogModel=api;})(typeof window==="undefined"?globalThis:window,()=>{
'use strict';
const normalize=value=>String(value??"").normalize("NFD").replace(/\p{M}/gu,"").replace(/[أإآٱ]/g,"ا").replace(/[ىی]/g,"ي").replace(/ة/g,"ه").replace(/ـ/g,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const matches=(book,q)=>{const index=normalize([book.id,String(book.id).padStart(3,"0"),book.ar,book.title,book.authorAr,book.author,book.cat,book.summaryAr,book.summary].join(" "));return normalize(q).split(" ").filter(Boolean).every(word=>index.includes(word))};
const paths={human:["philosophy","science","worldlit","eastern"],worldlit:["worldlit","eastern","poetry"],magic:["occult","myth","religion"],civilization:["history","travel","eastern"]};
const states=["planned","reading","finished"];
function select(books,filter={},saved={},locale="ar"){
 const selected=(filter.domains||[]), selectedPath=paths[filter.path];
 const result=books.filter(b=>{
  const status=saved[b.id]?.status||"";
  return (!filter.category||b.category===filter.category)&&(!selectedPath||selectedPath.includes(b.category))&&
   (!filter.access||(filter.access==="reader"?!!b.reader:!b.reader))&&
   (!filter.status||(filter.status==="saved"?states.includes(status):filter.status===status))&&
   (!selected.length||(filter.mode==="all"?selected.every(d=>b.domains.includes(d)):selected.some(d=>b.domains.includes(d))))&&matches(b,filter.q);
 });
 if(filter.sort==="title")result.sort((a,b)=>(locale==="ar"?a.ar:a.title).localeCompare(locale==="ar"?b.ar:b.title,locale));
 else if(filter.sort==="reader")result.sort((a,b)=>Number(!!b.reader)-Number(!!a.reader)||a.id-b.id);
 else result.sort((a,b)=>a.id-b.id);
 return result;
}
function safeRecords(raw){let parsed;try{parsed=JSON.parse(raw||"{}")}catch{return {}};const output={};if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))return output;for(const [id,v] of Object.entries(parsed)){if(!/^\d{1,5}$/.test(id)||!v||typeof v!=="object")continue;const status=states.includes(v.status)?v.status:"";const note=typeof v.note==="string"?v.note.slice(0,2000):"";if(status||note)output[id]={status,note};}return output;}
return {normalize,matches,paths,states,select,safeRecords};
});
