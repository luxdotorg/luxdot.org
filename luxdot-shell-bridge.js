(()=>{
'use strict';

const SHELL_PATH='/player-shell.html';
const EMBED_PARAM='luxembed';
const MESSAGE_TYPE='luxdot:navigate';
const DIRECT_NATIVE=new Set([
  '/home.html',
  '/research.html',
  '/projects.html',
  '/memory.html',
  '/library.html',
  '/faith.html',
  '/humanity.html',
  '/media.html',
  '/radio.html',
  '/audiovisual.html',
  '/praxis.html',
  '/kids-galaxy.html',
  '/pet-galaxy.html',
  '/cos.html',
  '/luxicon.html',
  '/sls-spectrum.html',
  '/sls-system.html',
  '/academy.html',
  '/living-book.html',
  '/common-ground.html',
  '/human-systems-lab.html',
  '/human-systems-observatory.html',
  '/human-systems-simulation.html',
  '/human-systems-field-lab.html',
  '/environment-sustainability.html',
  '/support.html',
  '/participate.html',
  '/report-verify.html',
  '/radio-studio.html',
  '/ruth-606.html',
  '/knowledge-explorer.html',
  '/research-quality.html',
  '/knowledge-workbench.html',
  '/institutional-memory.html',
  '/kaizen-observatory.html',
  '/knowledge-timeline.html',
  '/world-knowledge-atlas.html',
  '/galaxies.html',
  '/about-luxdot.html',
  '/labs-observatories.html',
  '/legal-affairs.html',
  '/media-center.html',
  '/index.html',
  '/traditions-religions.html',
  '/science-galaxy.html',
  '/philosophy-atlas.html',
  '/music-galaxy.html',
  '/knowledge-laws-galaxy.html',
  '/history-galaxy.html',
  '/numerical-atlas.html',
  '/num-19.html',
  '/num-606.html',
  '/gothic-architecture.html',
  '/parapsychology.html',
  '/values.html',
  '/luxdot-hypotheses.html',
  '/corrections.html',
  '/harm-dashboard.html',
  '/harm-map.html',
  '/removing-harm-way.html'
]);

const normalizedPath=()=>{
  let p=location.pathname||'/';
  if(p==='/'||p==='') p='/index.html';
  if(p==='/kids-galaxy'||p==='/kids-galaxy/')p='/kids-galaxy.html';
  if(p==='/pet-galaxy'||p==='/pet-galaxy/')p='/pet-galaxy.html';
  if(p==='/cos'||p==='/cos/')p='/cos.html';
  if(p==='/luxicon'||p==='/luxicon/')p='/luxicon.html';
  if(p==='/sls-spectrum'||p==='/sls-spectrum/')p='/sls-spectrum.html';
  if(p==='/sls-system'||p==='/sls-system/')p='/sls-system.html';
  if(p==='/academy'||p==='/academy/')p='/academy.html';
  if(p==='/living-book'||p==='/living-book/')p='/living-book.html';
  if(p==='/common-ground'||p==='/common-ground/')p='/common-ground.html';
  if(p==='/human-systems-lab'||p==='/human-systems-lab/')p='/human-systems-lab.html';
  if(p==='/human-systems-observatory'||p==='/human-systems-observatory/')p='/human-systems-observatory.html';
  if(p==='/human-systems-simulation'||p==='/human-systems-simulation/')p='/human-systems-simulation.html';
  if(p==='/human-systems-field-lab'||p==='/human-systems-field-lab/')p='/human-systems-field-lab.html';
  if(p==='/environment-sustainability'||p==='/environment-sustainability/')p='/environment-sustainability.html';
  if(DIRECT_NATIVE.has(p.replace(/\/$/,'')+'.html'))p=p.replace(/\/$/,'')+'.html';
  return p;
};

const isDirectNative=()=>DIRECT_NATIVE.has(normalizedPath());

const publicLocation=()=>{
  const u=new URL(location.href);
  u.searchParams.delete(EMBED_PARAM);
  return u.pathname+u.search+u.hash;
};

try{
  const u=new URL(location.href);
  if(u.pathname.endsWith(SHELL_PATH)||u.searchParams.get('lxreport')==='1') return;

  if(isDirectNative()){
    if(u.searchParams.has(EMBED_PARAM)){
      u.searchParams.delete(EMBED_PARAM);
    }
    const clean=u.pathname+u.search+u.hash;
    if(window.top!==window.self){
      window.__lxBridgeNavigating=true;
      window.top.location.replace(clean);
      return;
    }
    if(location.href!==new URL(clean,location.origin).href){
      history.replaceState(history.state,'',clean);
    }
    return;
  }

  if(window.top===window.self){
    if(u.searchParams.get(EMBED_PARAM)==='1'){
      u.searchParams.delete(EMBED_PARAM);
      history.replaceState(history.state,'',u.pathname+u.search+u.hash);
      return;
    }
    const here=u.pathname.replace(/^\//,'')+u.search+u.hash;
    window.__lxBridgeNavigating=true;
    location.replace(SHELL_PATH+'?page='+encodeURIComponent(here));
    return;
  }

  let lastSent='';
  const send=()=>{
    try{
      const next=publicLocation();
      if(next===lastSent) return;
      lastSent=next;
      parent.postMessage({type:MESSAGE_TYPE,url:next.replace(/^\//,'')},location.origin);
    }catch(_e){}
  };

  if(document.readyState==='loading'){
    addEventListener('DOMContentLoaded',send,{once:true});
  }else{
    queueMicrotask(send);
  }
  addEventListener('pageshow',send);
  addEventListener('hashchange',send);
}catch(_e){}
})();

/* SLS v0.2 – shared site-wide loading, guarded against duplicate inclusion. */
(()=>{const p=location.pathname.replace(/\/+$/,"");if(window.__lxBridgeNavigating||!p||/\/(?:index|player-shell|kids-galaxy|pet-galaxy|cos|luxicon|sls-spectrum|sls-system|academy|living-book|common-ground|human-systems-lab|human-systems-observatory|human-systems-simulation|human-systems-field-lab|environment-sustainability)(?:\.html)?$/i.test(p)||window.__luxdotSLSLoader)return;window.__luxdotSLSLoader=true;function loadOnce(){if(window.__luxdotSLS02||document.querySelector('script[src*="luxdot-sls-spectrum.js"]'))return;const s=document.createElement("script");s.src="/luxdot-sls-spectrum.js?v=20261221env2";s.defer=true;s.dataset.luxSls="1";document.head.append(s)}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",loadOnce,{once:true});else loadOnce()})();

/* LX-STONE-002 shared materials and engraved symbols. */
(()=>{const d=document;if(window.__lxBridgeNavigating||!d.head||/\/(?:kids-galaxy|pet-galaxy|cos|luxicon|sls-spectrum|sls-system|academy|living-book|common-ground|human-systems-lab|human-systems-observatory|human-systems-simulation|human-systems-field-lab|environment-sustainability)(?:\.html)?\/?$/i.test(location.pathname))return;let l=d.getElementById('lx-stone-v2-style');if(!l){l=d.createElement('link');l.id='lx-stone-v2-style';l.rel='stylesheet';l.href='/luxdot-stone-v2.css?v=20261220stone2';d.head.appendChild(l)}if(!d.querySelector('script[data-lx-stone-loader]')){const s=d.createElement('script');s.src='/luxdot-stone-v2.js?v=20261220stone2';s.defer=true;s.dataset.lxStoneLoader='1';d.head.appendChild(s)}})();

/* LX-QA-LANG-001: one typography foundation; recover missing core only on embedded/direct pages after the parser has seen their script tags. */
(()=>{const d=document;if(window.__lxBridgeNavigating||!d.head||/\/(?:cos|luxicon|sls-spectrum|sls-system|academy|living-book|common-ground|human-systems-lab|human-systems-observatory|human-systems-simulation|human-systems-field-lab|environment-sustainability)(?:\.html)?\/?$/i.test(location.pathname))return;if(!d.getElementById('lx-qa-lang-typography')){const l=d.createElement('link');l.id='lx-qa-lang-typography';l.rel='stylesheet';l.href='/luxdot-language-foundation.css?v=20261220lang1';d.head.appendChild(l)}function recover(){if(window.LuxLang||d.querySelector('script[src*="/language-core.js"],script[src^="language-core.js"],script[src^="../language-core.js"]'))return;const s=d.createElement('script');s.src='/language-core.js?v=lx28';s.async=false;d.head.append(s)}if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',recover,{once:true});else recover()})();







/* Illustrated cartouches across the public site. */
(()=>{if(window.__lxBridgeNavigating||!document.head||window.__lxCartoucheLoader)return;window.__lxCartoucheLoader=true;const l=document.createElement('link');l.rel='stylesheet';l.href='/luxdot-cartouche-art.css?v=20261227';document.head.append(l);const s=document.createElement('script');s.src='/luxdot-cartouche-art.js?v=20261227';s.defer=true;document.head.append(s)})();

/* LX-RPT-001 — print the selected cartouche or knowledge page. */
(()=>{if(window.__lxBridgeNavigating||new URLSearchParams(location.search).has('lxreport')||window.__lxReportShared)return;window.__lxReportShared=true;const c=document.createElement('link');c.rel='stylesheet';c.href='/research-report.css?v=20261228rpt2';document.head.append(c);const s=document.createElement('script');s.src='/research-report.js?v=20261229-lx31';s.defer=true;document.head.append(s)})();
