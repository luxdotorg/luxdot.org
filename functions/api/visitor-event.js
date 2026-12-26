// Same-origin ingestion. No IP, query string, account, or precise location is retained.
const DB="https://zcjzhiyogexmbcsgbcwk.supabase.co", KEY="sb_publishable_RdwBRRqhB9gQ80BvNMLbrw_nixkK3zG";
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const blocked=/^\/(admin|analytics|witness|harm|removing-harm|correction|guardian|player-shell)/;
function response(status){return new Response(null,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})}
export async function onRequestPost({request}){
 const url=new URL(request.url);
 if(!['luxdot.org','www.luxdot.org'].includes(url.hostname)||request.headers.get('origin')!==url.origin)return response(403);
 if(!request.headers.get('content-type')?.includes('application/json'))return response(415);
 const len=Number(request.headers.get('content-length')||0);if(len>1500)return response(413);
 let v;try{const raw=await request.text();if(raw.length>1500)return response(413);v=JSON.parse(raw)}catch{return response(400)}
 if(!v||!UUID.test(v.event_id)||!UUID.test(v.session_id)||!/^\/[a-z0-9-]{0,99}$/.test(v.path)||blocked.test(v.path))return response(400);
 if(!Number.isInteger(v.seconds)||!((v.kind==='view'&&v.seconds===0)||(v.kind==='active'&&v.seconds>=1&&v.seconds<=30)))return response(400);
 const ua=request.headers.get('user-agent')||'';
 if(/bot|crawler|spider|headless/i.test(ua))return response(204);
 const country=/^[A-Z]{2}$/.test(request.cf?.country||'')?request.cf.country:'ZZ';
 const device=/ipad|tablet/i.test(ua)?'tablet':/mobile|android|iphone/i.test(ua)?'mobile':ua?'desktop':'unknown';
 const source=typeof v.source==='string'&&/^[a-z0-9.-]{1,253}$/.test(v.source)?v.source:'direct';
 const event={event_id:v.event_id,session_id:v.session_id,kind:v.kind,path:v.path,country,device,source,seconds:v.seconds};
 try{const r=await fetch(DB+'/rest/v1/luxdot_analytics_events',{method:'POST',headers:{apikey:KEY,'content-type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(event)});return response(r.ok||r.status===409?204:502)}catch{return response(503)}
}
