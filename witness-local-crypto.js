/* LuxDot Witness Vault v2 — local, authenticated encrypted testimony bundle.
   No network, persistence, or private-data logging. */
(function(root){
'use strict';
const FORMAT='luxdot.witness.sealed',VERSION=2,ITERATIONS=600000,MAX_FILE=10*1024*1024,MAX_TOTAL=24*1024*1024,MAX_FILES=6,MAX_PACKAGE=48*1024*1024,MAX_TEXT=30000;
const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true});
const AAD=encoder.encode('luxdot.witness.sealed:v2:PBKDF2-SHA256:600000:AES-256-GCM');
const allowed=/^(image\/(jpeg|png|webp|gif)|audio\/(mpeg|mp4|wav|x-wav|ogg|webm|aac|flac|x-m4a)|video\/(mp4|webm|quicktime)|application\/pdf|text\/plain)$/i;
const ext=/\.(jpe?g|png|webp|gif|mp3|m4a|wav|ogg|opus|aac|flac|mp4|mov|webm|pdf|txt)$/i;
const err=code=>Object.assign(new Error(code),{code});
const webcrypto=()=>{if(!root.crypto?.subtle||!root.crypto?.getRandomValues)throw err('cryptoUnavailable');return root.crypto};
const bytes=n=>webcrypto().getRandomValues(new Uint8Array(n));
function base64(input){const a=new Uint8Array(input),parts=[];for(let i=0;i<a.length;i+=0x8000)parts.push(String.fromCharCode(...a.subarray(i,i+0x8000)));return btoa(parts.join(''))}
function decode64(s,limit=MAX_PACKAGE){if(typeof s!=='string'||s.length>Math.ceil(limit/3)*4+4||s.length%4!==0||!/^[A-Za-z0-9+/]*={0,2}$/.test(s))throw err('invalidPackage');let x;try{x=atob(s)}catch{throw err('invalidPackage')}if(x.length>limit)throw err('invalidPackage');return Uint8Array.from(x,c=>c.charCodeAt(0))}
async function sha256(data){let d=await webcrypto().subtle.digest('SHA-256',data);return Array.from(new Uint8Array(d),x=>x.toString(16).padStart(2,'0')).join('')}
const hashText=x=>sha256(encoder.encode(x));
const str=(v,max=MAX_TEXT)=>String(v??'').trim().slice(0,max);
const safeName=n=>String(n||'attachment').replace(/[\x00-\x1f\x7f\\/]/g,'_').slice(0,180)||'attachment';
const code=()=> 'WIT-'+new Date().getFullYear()+'-'+Array.from(bytes(8),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
function validateFiles(files){
 if(files.length>MAX_FILES)throw err('fileCount');
 let total=0;for(const f of files){if(!Number.isFinite(f.size)||f.size<=0||f.size>MAX_FILE)throw err('fileSize');if(!(allowed.test(f.type||'')||(!f.type&&ext.test(f.name||''))))throw err('fileType');total+=f.size}
 if(total>MAX_TOTAL)throw err('fileTotal');return total
}
async function evidence(files,onProgress=()=>{}){
 validateFiles(files);let out=[];
 for(let i=0;i<files.length;i++){const f=files[i];onProgress(i+1,files.length);let b=new Uint8Array(await f.arrayBuffer());if(b.length!==f.size)throw err('fileSize');
 out.push({name:safeName(f.name),type:allowed.test(f.type||'')?f.type:'application/octet-stream',size:b.length,sha256:await sha256(b),content:base64(b),last_modified_local:Number.isFinite(f.lastModified)?f.lastModified:null});
 b.fill(0)}
 return out
}
function validatePassphrase(p){
 if(typeof p!=='string'||p.length<16||p.length>256)throw err('passwordLength');
 return p
}
async function keyFor(pass,salt){const c=webcrypto().subtle,raw=encoder.encode(validatePassphrase(pass));try{const master=await c.importKey('raw',raw,'PBKDF2',false,['deriveKey']);return await c.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:ITERATIONS},master,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}finally{raw.fill(0)}}
async function createRecord(fields,files,onProgress){
 const title=str(fields.title,180),narrative=str(fields.narrative,MAX_TEXT);
 if(!title||!narrative||fields.localConsent!==true)throw err('fields');
 const bases=['direct','experienced','relayed','document','mixed','unknown'];
 const relation=['witness','survivor','relative','friend','humanitarian','researcher','other','unspecified'];
 const precisions=['exact','approximate','unknown'];
 let publicAllowed=fields.publicConsent===true,publicTitle=str(fields.publicTitle,180),publicSummary=str(fields.publicSummary,8000);
 if(publicAllowed&&(!publicTitle||!publicSummary))throw err('summaryRequired');
 const data={schema:'luxdot.witness.record',version:VERSION,id:code(),created_at_local:new Date().toISOString(),review_state:'unreviewed',story:{title,narrative,source_basis:bases.includes(fields.basis)?fields.basis:'unknown',relationship:relation.includes(fields.relation)?fields.relation:'unspecified',date_label:str(fields.dateLabel,80),date_precision:precisions.includes(fields.datePrecision)?fields.datePrecision:'unknown',place_general:str(fields.place,180),country:str(fields.country,100),public_event_context:str(fields.context,100),direct_observations:str(fields.observations),reported_by_others:str(fields.reported),uncertainties:str(fields.uncertainties)},identity:{pseudonym:str(fields.pseudonym,100),contact:str(fields.contact,254)},consent:{local_preservation:true,contact_for_review:fields.contactConsent===true,research_redacted_only:fields.researchConsent===true,public_redacted_excerpt:publicAllowed},public_excerpt:publicAllowed?{title:publicTitle,summary:publicSummary}:null,evidence:await evidence(files,onProgress)};
 return {...data,integrity_sha256:await hashText(JSON.stringify(data))}
}
async function seal(record,pass){const c=webcrypto(),salt=bytes(16),iv=bytes(12),key=await keyFor(pass,salt);
 const plain=encoder.encode(JSON.stringify(record));try{if(plain.length>MAX_PACKAGE)throw err('fileTotal');const cipher=await c.subtle.encrypt({name:'AES-GCM',iv,additionalData:AAD,tagLength:128},key,plain);return JSON.stringify({format:FORMAT,version:VERSION,kdf:'PBKDF2-SHA256',iterations:ITERATIONS,cipher:'AES-256-GCM',salt:base64(salt),iv:base64(iv),ciphertext:base64(cipher)})}finally{plain.fill(0)}}
async function verify(record){
 if(!record||record.schema!=='luxdot.witness.record'||record.version!==VERSION||typeof record.id!=='string'||!/^WIT-[0-9]{4}-[A-F0-9]{16}$/.test(record.id)||record.review_state!=='unreviewed'||!record.story||typeof record.story.title!=='string'||typeof record.story.narrative!=='string'||!record.story.title.trim()||record.story.title.length>180||!record.story.narrative.trim()||record.story.narrative.length>MAX_TEXT||!record.identity||!record.consent||record.consent.local_preservation!==true||!Array.isArray(record.evidence)||record.evidence.length>MAX_FILES||! /^[a-f0-9]{64}$/.test(record.integrity_sha256||''))throw err('invalidPackage');
 const {integrity_sha256,...data}=record;
 if(await hashText(JSON.stringify(data))!==integrity_sha256)throw err('integrity');
 let total=0;for(const e of record.evidence){if(!e||typeof e.name!=='string'||e.name!==safeName(e.name)||!Number.isInteger(e.size)||e.size<=0||e.size>MAX_FILE||!/^[a-f0-9]{64}$/.test(e.sha256||''))throw err('invalidPackage');
 const b=decode64(e.content,MAX_FILE);total+=b.length;
 try{if(total>MAX_TOTAL||b.length!==e.size||await sha256(b)!==e.sha256)throw err('integrity')}finally{b.fill(0)}
 }
 if(record.consent.public_redacted_excerpt===true&&(!record.public_excerpt||typeof record.public_excerpt.title!=='string'||typeof record.public_excerpt.summary!=='string'||!record.public_excerpt.title||!record.public_excerpt.summary||record.public_excerpt.title.length>180||record.public_excerpt.summary.length>8000))throw err('invalidPackage');
 return true
}
async function openPackage(serialized,pass){
 if(typeof serialized!=='string'||serialized.length>MAX_PACKAGE)throw err('invalidPackage');
 let env;try{env=JSON.parse(serialized)}catch{throw err('invalidPackage')}
 if(!env||env.format!==FORMAT||env.version!==VERSION||env.kdf!=='PBKDF2-SHA256'||env.iterations!==ITERATIONS||env.cipher!=='AES-256-GCM')throw err('invalidPackage');
 const salt=decode64(env.salt,16),iv=decode64(env.iv,12),cipher=decode64(env.ciphertext,MAX_PACKAGE);if(salt.length!==16||iv.length!==12||cipher.length<16)throw err('invalidPackage');
 const key=await keyFor(pass,salt);let plain;
 try{plain=new Uint8Array(await webcrypto().subtle.decrypt({name:'AES-GCM',iv,additionalData:AAD,tagLength:128},key,cipher))}catch{throw err('decryptFailed')}
 try{let record;try{record=JSON.parse(decoder.decode(plain))}catch{throw err('invalidPackage')}await verify(record);return record}finally{plain.fill(0);cipher.fill(0)}
}
function publicExcerpt(record){if(record?.consent?.public_redacted_excerpt!==true||!record.public_excerpt)throw err('summaryRequired');return {title:record.public_excerpt.title,summary:record.public_excerpt.summary,review_state:'unreviewed'}}
const api={FORMAT,VERSION,ITERATIONS,MAX_FILE,MAX_TOTAL,MAX_FILES,MAX_PACKAGE,validateFiles,validatePassphrase,sha256,hashText,createRecord,seal,openPackage,verify,decode64,publicExcerpt,safeName};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LuxWitnessCrypto=api;
})(typeof globalThis!=='undefined'?globalThis:window);