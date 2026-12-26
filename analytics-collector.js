(()=>{'use strict';
if(window.__luxdotVisitorMetrics)return;window.__luxdotVisitorMetrics=true;
if(!['luxdot.org','www.luxdot.org'].includes(location.hostname))return;
const path=location.pathname.toLowerCase().replace(/\.html$/,'').replace(/\/$/,'')||'/';
if(!/^\/[a-z0-9-]{0,99}$/.test(path)||/^\/(admin|analytics|witness|harm|removing-harm|correction|guardian|player-shell)/.test(path))return;
const consentKey='luxdot.metrics.choice.v1',sessionKey='luxdot.metrics.visit.v1';
let enabled=false, last=performance.now(), seconds=0, timer=null, session=null, source='direct', bar, settings;
const read=()=>{try{return localStorage.getItem(consentKey)}catch{return null}};
const lang=()=>((new URLSearchParams(location.search).get('lang')||document.documentElement.lang||'ar').split('-')[0]);
const labels={ar:['إحصاءات اختيارية تساعدنا على تحسين لوكسدوت، دون أسماء أو عناوين IP أو موقع دقيق.','السماح','عدم السماح','إعدادات إحصاءات الزيارة'],en:['Optional statistics help improve LuxDot, without names, IP addresses or precise locations.','Allow','Decline','Visit statistics preferences'],nl:['Optionele statistieken helpen LuxDot verbeteren, zonder namen, IP-adressen of exacte locaties.','Toestaan','Weigeren','Voorkeuren bezoekstatistieken']};
function getSession(){let now=Date.now(),s=null;try{s=JSON.parse(sessionStorage.getItem(sessionKey)||'null')}catch{};if(!s||now-s.last>1800000){let host='direct';try{const u=new URL(document.referrer);if(u.origin!==location.origin&&u.hostname!==location.hostname)host=u.hostname.toLowerCase()}catch{};s={id:crypto.randomUUID(),last:now,source:host}}s.last=now;try{sessionStorage.setItem(sessionKey,JSON.stringify(s))}catch{};return s}
function send(kind,n){if(!enabled||!session)return;session.last=Date.now();try{sessionStorage.setItem(sessionKey,JSON.stringify(session))}catch{};const payload=JSON.stringify({event_id:crypto.randomUUID(),session_id:session.id,kind,path,source:session.source,seconds:n});fetch('/api/visitor-event',{method:'POST',headers:{'content-type':'application/json'},body:payload,keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{})}
function tick(){const now=performance.now();if(enabled&&document.visibilityState==='visible')seconds+=Math.min(30,(now-last)/1000);last=now}
function flush(){tick();let n=Math.min(30,Math.floor(seconds));if(n>0){seconds-=n;send('active',n)}}
function stop(){enabled=false;clearInterval(timer);seconds=0;session=null;try{sessionStorage.removeItem(sessionKey)}catch{}}
function start(){if(enabled||!crypto.randomUUID)return;enabled=true;session=getSession();last=performance.now();send('view',0);timer=setInterval(flush,15000)}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){const now=performance.now();if(enabled)seconds+=Math.min(30,(now-last)/1000);last=now;flush()}else last=performance.now()});
addEventListener('pagehide',flush);
addEventListener('pageshow',e=>{if(e.persisted){last=performance.now();if(read()==='yes'&&!enabled)start()}});
addEventListener('storage',e=>{if(e.key===consentKey){if(read()==='yes')start();else stop();if(bar)bar.style.display=read()===null?'flex':'none'}});
function boot(){const t=labels[lang()]||labels.en;const old=read();if(old==='yes')start();
 bar=document.createElement('section');bar.setAttribute('aria-label',t[3]);bar.style.cssText='display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;padding:8px 14px;border:1px solid #385440;background:#0a1a11;color:#d9e7da;font:12px system-ui;border-radius:10px;margin:12px auto;width:min(95%,850px);box-sizing:border-box';const msg=document.createElement('span');msg.textContent=t[0];bar.append(msg);
 function button(label,choice){const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='background:#163724;color:#f2e4be;border:1px solid #61826a;border-radius:7px;padding:7px 12px;cursor:pointer';b.onclick=()=>{try{localStorage.setItem(consentKey,choice)}catch{};if(choice==='yes')start();else stop();bar.style.display='none'};bar.append(b)}
 button(t[1],'yes');button(t[2],'no');if(old!==null)bar.style.display='none';const foot=document.querySelector('footer')||document.body;foot===document.body?document.body.append(bar):foot.before(bar);
 settings=document.createElement('button');settings.type='button';settings.textContent=t[3];settings.style.cssText='display:block;margin:8px auto;background:transparent;color:inherit;border:0;text-decoration:underline;cursor:pointer;font:12px system-ui';settings.onclick=()=>{bar.style.display='flex';bar.scrollIntoView({block:'nearest'})};foot.append(settings);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();