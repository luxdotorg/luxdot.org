/* LX27 — public map renders only the approved projection, never raw report fields. */
(()=>{'use strict';const H=window.LuxHarm,F=window.LuxHarmLocale25,A=window.LuxHarmAdminLocale26,$=id=>document.getElementById(id),t=F.t,a=A.t,e=H.esc,l=F.lang();
const mapEl=$('map'),main=document.querySelector('main'),cards=$('cards'),caseStatus=$('caseStatus'),mapStatus=$('mapStatus');
document.documentElement.lang=l;document.documentElement.dir=['ar','he','fa'].includes(l)?'rtl':'ltr';main.lang=l;main.dir=document.documentElement.dir;
document.title=t('map')+' · LuxDot';$('mapTitle').textContent=t('map');$('mapIntro').textContent=t('mapIntro');$('projectLink').textContent=t('title');$('projectLink').href='removing-harm-way.html?lang='+encodeURIComponent(l);mapEl.setAttribute('aria-label',t('map'));
let map=null;try{if(!window.L)throw Error();map=window.L.map(mapEl).setView([51.506,4.861],13);window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(map)}catch{mapEl.hidden=true;mapStatus.textContent=t('mapUnavailable')}
const knownCategory=new Set(['waste','traffic','road','lighting','nature','accessibility','other']),knownRisk=new Set(['low','normal','high','urgent']);
async function run(){
  if(!H.configured){caseStatus.textContent=t('unavailable');return}
  caseStatus.textContent=t('mapLoading');const rows=await H.published();
  if(!rows.length){caseStatus.textContent=t('mapEmpty');return}
  caseStatus.textContent='';
  for(const r of rows){
    const positioned=Number.isFinite(r.latitude)&&Number.isFinite(r.longitude)&&Math.abs(r.latitude)<=90&&Math.abs(r.longitude)<=180;
    if(positioned&&map)window.L.marker([r.latitude,r.longitude]).addTo(map).bindPopup('<b>'+e(r.title)+'</b><br>'+e(r.public_code));
    const d=document.createElement('article');d.className='case';
    const cats=(Array.isArray(r.categories)?r.categories:[]).filter(x=>knownCategory.has(x)).map(x=>'<span class="badge">'+e(t(x))+'</span>').join('');
    d.innerHTML='<span class="badge">'+e(a(r.status))+'</span>'+(knownRisk.has(r.risk_level)?'<span class="badge">'+e(t(r.risk_level))+'</span>':'')+'<h2 dir="auto">'+e(r.title)+'</h2><p dir="auto">'+e(r.summary)+'</p><p class="note"><bdi>'+e(r.public_code)+'</bdi></p>'+cats+'<p class="note" dir="auto">'+e(r.location_label||'')+(r.location_label?' · ':'')+e(positioned?t('mapApprox'):t('mapNoLocation'))+'</p>'+(r.resolution_summary?'<p dir="auto"><strong>'+e(a('resolution'))+':</strong> '+e(r.resolution_summary)+'</p>':'');
    cards.append(d);
    try{const images=await H.images(r.id);for(const phase of ['before','after']){for(const im of images.filter(x=>x.phase===phase&&x.url)){const u=new URL(im.url);if(u.origin!==H.baseUrl||!u.pathname.startsWith('/storage/v1/object/sign/harm-public/'))continue;const fig=document.createElement('figure'),caption=document.createElement('figcaption'),img=document.createElement('img');caption.textContent=a(phase);img.alt=a('image')+' — '+a(phase);img.loading='lazy';img.referrerPolicy='no-referrer';img.src=u.href;fig.append(caption,img);d.append(fig)}}}catch{/* cards stay available without photos */}
  }
}
run().catch(()=>{caseStatus.textContent=t('mapFailed')});
})();
