/* LX27 — align the public client with the private reporting and approved-public projection contract. */
(() => {
  const raw=window.LUXDOT_SUPABASE||{};
  const base=String(raw.url||'').trim().replace(/\/+$/,'').replace(/\/rest\/v1$/i,'');
  const key=String(raw.anonKey||'').trim(),ok=/^https:\/\/[^/]+\.supabase\.co$/i.test(base)&&!!key&&!key.includes('PASTE_');
  window.LuxHarm={configured:ok,baseUrl:base};
  const headers=(extra={})=>({apikey:key,Authorization:`Bearer ${key}`,...extra});
  const esc=s=>(s??'').toString().replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const uuid=()=>crypto.randomUUID(), code=()=>`CHAAM-${new Date().getFullYear()}-${Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase()}`;
  const issue=k=>Object.assign(new Error(k),{luxHarmKey:k});
  const json=()=>headers({'Content-Type':'application/json','Prefer':'return=minimal'});
  async function api(path,options={}){
    if(!ok)throw issue('unavailable');
    const res=await fetch(base+path,{...options,cache:'no-store'});
    if(!res.ok){let detail='';try{const j=await res.json();detail=j.message||''}catch{}if(/row-level security/i.test(detail)&&path==='/rest/v1/harm_reports')throw issue('outside');throw issue('failed')}
    if(res.status===204)return null;const body=await res.text();return body?JSON.parse(body):null;
  }
  async function rpc(name,args={}){return api('/rest/v1/rpc/'+name,{method:'POST',headers:headers({'Content-Type':'application/json'}),body:JSON.stringify(args)})}
  async function testConnection(){if(await rpc('harm_service_ready')!==true)throw issue('connectionFailed');return true}
  // Decode and re-encode an explicitly supplied image; metadata is not copied.
  async function toJpeg(file){
    if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||!(file.size>0))throw issue('invalidPhoto');
    if(file.size>10*1024*1024)throw issue('largeFile');
    let img,url;
    try{
      if(typeof createImageBitmap==='function')img=await createImageBitmap(file);
      else {url=URL.createObjectURL(file);img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url})}
      const w=img.width,h=img.height;if(!w||!h)throw issue('invalidPhoto');
      const scale=Math.min(1,2400/Math.max(w,h)),canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
      const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.85));canvas.width=canvas.height=1;
      if(!blob||blob.type!=='image/jpeg'||blob.size>10*1024*1024)throw issue('invalidPhoto');return blob;
    }catch{throw issue('invalidPhoto')}finally{img?.close?.();if(url)URL.revokeObjectURL(url)}
  }
  const limits={title:140,description:3000,location_text:300,reporter_name:100,reporter_email:254,reporter_phone:50};
  const categorySet=new Set(['waste','traffic','road','lighting','nature','accessibility','other']),busy=new WeakSet();
  async function submitReport(form,statusEl){
    if(busy.has(form))return;busy.add(form);
    const feedback=(k,args={})=>window.LuxHarmLocale25?.set(statusEl,k,args);let savedCode=null;
    const controls=form.querySelectorAll('button[type="submit"],button#testDbBtn');controls.forEach(b=>b.disabled=true);
    try{
      feedback('preparing');
      const id=uuid(),public_code=code(),fd=new FormData(form),value=k=>String(fd.get(k)||'').trim(),number=k=>value(k)?Number(value(k)):null;
      const categories=[...form.querySelectorAll('input[name="categories"]:checked')].map(x=>x.value);
      const report={id,public_code,title:value('title'),description:value('description'),categories,risk_level:fd.get('risk_level')||'normal',latitude:number('latitude'),longitude:number('longitude'),location_accuracy_m:number('location_accuracy_m'),location_captured_at:value('location_captured_at')||null,location_text:value('location_text')||null,reporter_name:value('reporter_name')||null,reporter_email:value('reporter_email')||null,reporter_phone:value('reporter_phone')||null,reporter_consent:fd.get('consent')==='on'};
      if(!report.title||!report.description||!report.reporter_consent)throw issue('required');
      if(!categories.length||categories.length>7||categories.some(x=>!categorySet.has(x)))throw issue('categoryRequired');
      if(Object.entries(limits).some(([k,max])=>String(report[k]||'').length>max))throw issue('lengthInvalid');
      const locationAge=report.location_captured_at?Date.now()-Date.parse(report.location_captured_at):Infinity;
      if(!Number.isFinite(report.latitude)||!Number.isFinite(report.longitude)||!Number.isFinite(report.location_accuracy_m)||report.location_accuracy_m<=0||report.location_accuracy_m>500||!Number.isFinite(locationAge)||locationAge< -60000||locationAge>5*60*1000)throw issue('gpsRequired');
      const inputFiles=[...form.querySelector('input[type=file]').files];if(inputFiles.length>6)throw issue('tooMany');
      const files=[];for(const f of inputFiles)files.push(await toJpeg(f));
      feedback('submitting');
      if(await rpc('harm_check_location',{p_lat:report.latitude,p_lon:report.longitude,p_accuracy:report.location_accuracy_m,p_captured_at:report.location_captured_at})!==true)throw issue('outside');
      await api('/rest/v1/harm_reports',{method:'POST',headers:json(),body:JSON.stringify(report)});savedCode=public_code;
      for(let i=0;i<files.length;i++){
        feedback('uploading',{index:i+1,total:files.length});
        const path=`incoming/${id}/${uuid()}.jpg`;
        await api('/storage/v1/object/harm-private/'+path,{method:'POST',headers:headers({'Content-Type':'image/jpeg','x-upsert':'false'}),body:files[i]});
        await api('/rest/v1/harm_report_images',{method:'POST',headers:json(),body:JSON.stringify({report_id:id,phase:'before',private_path:path,published:false})});
      }
      form.reset();window.LuxHarmLocale25?.set(document.getElementById('gpsText'),'gpsPending');feedback('success',{code:public_code});
    }catch(e){if(savedCode){form.reset();window.LuxHarmLocale25?.set(document.getElementById('gpsText'),'gpsPending');feedback('partial',{code:savedCode})}else feedback(e.luxHarmKey||'failed')}finally{busy.delete(form);controls.forEach(b=>b.disabled=false)}
  }
  // Anonymous reads never request private report or image tables.
  async function published(){return await api('/rest/v1/harm_public_cases?select=id,public_code,status,title,summary,categories,risk_level,location_label,latitude,longitude,resolution_summary,fixed_at,updated_at&order=updated_at.desc',{headers:headers()})||[]}
  async function images(reportId){
    const rows=await api('/rest/v1/harm_public_case_images?select=id,report_id,phase,public_path&report_id=eq.'+encodeURIComponent(reportId),{headers:headers()})||[];
    return Promise.all(rows.map(async x=>{let url=null;try{
      const path=String(x.public_path||''),prefix='published/'+reportId+'/';if(!path.startsWith(prefix)||!/^published\/[a-f0-9-]+\/(before|after)-[a-f0-9-]+\.jpg$/i.test(path))return {...x,url};
      const sign=await api('/storage/v1/object/sign/harm-public/'+path.split('/').map(encodeURIComponent).join('/'),{method:'POST',headers:headers({'Content-Type':'application/json'}),body:JSON.stringify({expiresIn:600})});
      const p=sign?.signedURL||sign?.signedUrl;if(p){const u=new URL(/^\/object\//.test(p)?'/storage/v1'+p:p,base);if(u.origin===base&&u.pathname.startsWith('/storage/v1/object/sign/harm-public/'))url=u.href}
    }catch{}return {...x,url}}));
  }
  if(ok&&window.supabase?.createClient){try{window.LuxHarm.sb=window.supabase.createClient(base,key,{auth:{persistSession:true,autoRefreshToken:true}})}catch{}}
  Object.assign(window.LuxHarm,{submitReport,published,images,testConnection,esc,toJpeg});
})();
