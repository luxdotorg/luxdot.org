(() => {
'use strict';
const raw=window.LUXDOT_SUPABASE||{};
const base=String(raw.url||'').trim().replace(/\/+$/,'').replace(/\/rest\/v1$/i,'');
const key=String(raw.anonKey||'').trim();
const ok=/^https:\/\/[^/]+\.supabase\.co$/i.test(base)&&!!key&&!key.includes('PASTE_');
// Publishable API keys are not JWTs: anonymous requests use apikey only.
const headers=(extra={})=>({apikey:key,...(key.startsWith('eyJ')?{Authorization:'Bearer '+key}:{}),...extra});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CAT=['waste','traffic','road','lighting','nature','accessibility','other'];
const MIME=['image/jpeg','image/png','image/webp'];
const RISK=['low','normal','high','urgent'];
const fail=(code)=>Object.assign(new Error(code),{code});
async function api(path,options={}){
  if(!ok)throw fail('offline');
  let res;
  try{res=await fetch(base+path,{...options,signal:options.signal||AbortSignal.timeout(25000)})}catch{throw fail('network')}
  if(!res.ok){
    if(res.status===401||res.status===403)throw fail('rejected');
    if(res.status===409)throw fail('conflict');
    if(res.status===429)throw fail('busy');
    if(res.status===404||res.status>=500)throw fail('offline');
    throw fail('server');
  }
  if(res.status===204)return null;
  let str=await res.text();return str?JSON.parse(str):null;
}
function validateGPS(lat,lon,accuracy,stamp,now=Date.now()){
  const time=Date.parse(stamp);
  return Number.isFinite(lat)&&Math.abs(lat)<=90&&Number.isFinite(lon)&&Math.abs(lon)<=180&&Number.isFinite(accuracy)&&accuracy>0&&accuracy<=500&&Number.isFinite(time)&&now-time>=-60000&&now-time<=300000;
}
function validateFiles(files){
  if(files.length>6)throw fail('fileCount');
  for(const f of files){if(!MIME.includes(f.type)||f.size<=0)throw fail('fileType');if(f.size>10485760)throw fail('fileSize')}
  return true;
}
async function cleanImage(file){
  // Re-encode pixels instead of copying source metadata. Limit decoded dimensions.
  let bitmap;
  try{bitmap=await createImageBitmap(file)}catch{throw fail('fileType')}
  try{let ratio=Math.min(1,2048/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));let ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw fail('fileType');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.88));if(!blob||blob.size>10485760)throw fail('fileSize');return blob}finally{bitmap.close()}
}
async function testConnection(){
  await api('/rest/v1/rpc/harm_service_ready',{method:'POST',headers:headers({'Content-Type':'application/json'}),body:'{}'}).then(v=>{if(v!==true)throw fail('offline')});
  return true;
}
async function checkLocation(lat,lon,accuracy,stamp){
  if(!validateGPS(lat,lon,accuracy,stamp))throw fail('gpsInvalid');
  return (await api('/rest/v1/rpc/harm_check_location',{method:'POST',headers:headers({'Content-Type':'application/json'}),body:JSON.stringify({p_lat:lat,p_lon:lon,p_accuracy:accuracy,p_captured_at:stamp})}))===true;
}
function getPayload(form){
 let fd=new FormData(form),val=k=>String(fd.get(k)||'').trim(),num=k=>val(k)===''?NaN:Number(val(k));
 const categories=[...form.querySelectorAll('input[name="categories"]:checked')].map(x=>x.value).filter(x=>CAT.includes(x));
 const title=val('title'),description=val('description'),consent=fd.get('consent')==='on',latitude=num('latitude'),longitude=num('longitude'),accuracy=num('location_accuracy_m'),stamp=val('location_captured_at');
 if(!title||title.length>140||!description||description.length>3000||!consent||!categories.length)throw fail('fields');
 if(!validateGPS(latitude,longitude,accuracy,stamp))throw fail('gpsInvalid');
 let id=crypto.randomUUID(),public_code='CHAAM-'+new Date().getFullYear()+'-'+crypto.randomUUID().replace(/-/g,'').slice(0,16).toUpperCase();
 return {id,public_code,title,description,categories,risk_level:RISK.includes(val('risk_level'))?val('risk_level'):'normal',latitude,longitude,location_accuracy_m:accuracy,location_captured_at:stamp,location_text:val('location_text').slice(0,300)||null,reporter_name:val('reporter_name').slice(0,100)||null,reporter_email:val('reporter_email').slice(0,254)||null,reporter_phone:val('reporter_phone').slice(0,50)||null,reporter_consent:consent};
}
async function submitReport(form,onProgress=()=>{}){
  const payload=getPayload(form),files=[...form.querySelector('input[type=file]').files];validateFiles(files);
  onProgress('preparing',0,files.length);
  const sanitized=[];for(const f of files)sanitized.push(await cleanImage(f));
  if(!await checkLocation(payload.latitude,payload.longitude,payload.location_accuracy_m,payload.location_captured_at))throw fail('outside');
  onProgress('saving',0,files.length);
  try{await api('/rest/v1/harm_reports',{method:'POST',headers:headers({'Content-Type':'application/json','Prefer':'return=minimal'}),body:JSON.stringify(payload)})}catch(e){if(e.code==='network'||e.code==='offline')throw Object.assign(fail('unconfirmed'),{reference:payload.public_code});throw e}
  let uploaded=0;
  for(let i=0;i<sanitized.length;i++){
    try{
      onProgress('uploading',i+1,files.length);
      const path='incoming/'+payload.id+'/'+crypto.randomUUID()+'.jpg';
      await api('/storage/v1/object/harm-private/'+path,{method:'POST',headers:headers({'Content-Type':'image/jpeg','x-upsert':'false'}),body:sanitized[i]});
      await api('/rest/v1/harm_report_images',{method:'POST',headers:headers({'Content-Type':'application/json','Prefer':'return=minimal'}),body:JSON.stringify({report_id:payload.id,phase:'before',private_path:path,published:false})});
      uploaded++;
    }catch{break}
  }
  return {reference:payload.public_code,uploaded,total:files.length};
}
async function published(){
  return (await api('/rest/v1/harm_public_cases?select=id,public_code,status,title,summary,categories,risk_level,location_label,latitude,longitude,resolution_summary,fixed_at,updated_at&order=updated_at.desc&limit=250',{headers:headers()}))||[];
}
async function images(reportId){
  const rows=await api('/rest/v1/harm_public_case_images?select=phase,public_path&report_id=eq.'+encodeURIComponent(reportId),{headers:headers()})||[];
  const signed=await Promise.all(rows.filter(x=>/^published\/[a-f0-9-]+\/(?:before|after)-[a-f0-9-]+\.jpg$/i.test(x.public_path||'')).map(async x=>{try{const result=await api('/storage/v1/object/sign/harm-public/'+x.public_path,{method:'POST',headers:headers({'Content-Type':'application/json'}),body:JSON.stringify({expiresIn:300})});const path=result.signedURL||result.signedUrl;let url=new URL(path.startsWith('/object/')?'/storage/v1'+path:path,base);if(url.origin!==base||!url.pathname.startsWith('/storage/v1/object/sign/harm-public/'))return null;return {...x,url:url.href}}catch{return null}}));return signed.filter(Boolean);
}
window.LuxHarm={configured:ok,baseUrl:base,api,esc,validateGPS,validateFiles,cleanImage,checkLocation,testConnection,submitReport,published,images};
if(ok&&window.supabase?.createClient){try{window.LuxHarm.sb=window.supabase.createClient(base,key,{auth:{persistSession:true,autoRefreshToken:true}})}catch{}}
})();