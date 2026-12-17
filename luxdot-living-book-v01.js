(()=>{'use strict';
const key='luxdot.livingbook.read.v1',locales=['ar','en','nl'],idPattern=/^lb-00[1-9]$/;
const qs=(el,s)=>el.querySelector(s),all=(el,s)=>Array.from(el.querySelectorAll(s));
const getLang=()=>{try{const q=new URLSearchParams(location.search).get('lang')||localStorage.getItem('luxdot.lang')||document.documentElement.lang;return locales.includes(q)?q:'en'}catch(_){return 'ar'}};
const getRead=()=>{try{const x=JSON.parse(localStorage.getItem(key)||'[]');return new Set(Array.isArray(x)?x.filter(id=>idPattern.test(id)):[])}catch(_){return new Set()}};
let read=getRead(),controllers=[];
const saved=()=>{try{localStorage.setItem(key,JSON.stringify([...read]))}catch(_){}controllers.forEach(c=>c.updateRead())};
function init(root){
 const l=root.dataset.locale,entries=all(root,'[data-entry]'),links=all(root,'[data-open]'),s=qs(root,'[data-search]'),f=qs(root,'[data-filter]'),prev=qs(root,'[data-prev]'),next=qs(root,'[data-next]'),count=qs(root,'[data-page-count]'),empty=qs(root,'[data-empty]'),progress=qs(root,'[data-progress]'),progressPrefix=progress.textContent.split(':')[0];let active=entries[0].dataset.entry,visible=entries;
 const normalize=v=>String(v||'').normalize('NFKC').toLocaleLowerCase(l).replace(/[\u064b-\u065f\u0670]/g,'').trim();
 const hashId=()=>{const h=location.hash.slice(1).replace(/^(ar|en|nl)-/,'');return idPattern.test(h)?h:null};
 const setHash=id=>{try{history.replaceState(history.state,'','#'+l+'-'+id)}catch(_){}};
 const focusEntry=()=>{const e=entries.find(x=>x.dataset.entry===active);if(e){const h=qs(e,'h2');h?.focus({preventScroll:true});if(window.matchMedia('(max-width:780px)').matches)e.scrollIntoView({block:'start',behavior:'auto'})}};
 function updateRead(){progress.textContent=progressPrefix+': '+entries.filter(e=>read.has(e.dataset.entry)).length+' / '+entries.length;qs(root,'progress').value=entries.filter(e=>read.has(e.dataset.entry)).length;
  entries.forEach(e=>{const b=qs(e,'[data-mark]'),on=read.has(e.dataset.entry);b.setAttribute('aria-pressed',String(on));b.textContent=on?b.dataset.markedText:b.dataset.readText;});
  links.forEach(a=>qs(a,'[data-done]').hidden=!read.has(a.dataset.open));
 }
 function render(){
  const q=normalize(s.value),type=f.value;
  visible=entries.filter(e=>(!type||e.dataset.type===type)&&(!q||normalize(e.dataset.entry+' '+e.textContent).includes(q)));
  if(!visible.some(e=>e.dataset.entry===active))active=visible[0]?.dataset.entry||null;
  entries.forEach(e=>e.hidden=e.dataset.entry!==active);
  const ids=new Set(visible.map(e=>e.dataset.entry));
  links.forEach(a=>{a.hidden=!ids.has(a.dataset.open);if(a.dataset.open===active)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
  all(root,'[data-group]').forEach(g=>g.hidden=!all(g,'[data-open]').some(a=>!a.hidden));
  const i=visible.findIndex(e=>e.dataset.entry===active);empty.hidden=visible.length!==0;prev.disabled=i<=0;next.disabled=i<0||i===visible.length-1;count.textContent=visible.length?(i+1)+' / '+visible.length:'0 / 0';
 }
 function select(id,focus){if(!visible.some(e=>e.dataset.entry===id))return;active=id;render();setHash(id);if(focus)focusEntry()}
 links.forEach(a=>a.addEventListener('click',ev=>{if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey||ev.button>0)return;ev.preventDefault();select(a.dataset.open,true)}));
 s.addEventListener('input',render);f.addEventListener('change',render);
 prev.addEventListener('click',()=>{let i=visible.findIndex(e=>e.dataset.entry===active);if(i>0)select(visible[i-1].dataset.entry,true)});
 next.addEventListener('click',()=>{let i=visible.findIndex(e=>e.dataset.entry===active);if(i>=0&&i<visible.length-1)select(visible[i+1].dataset.entry,true)});
 entries.forEach(e=>{const b=qs(e,'[data-mark]');b.hidden=false;b.addEventListener('click',()=>{const id=e.dataset.entry;if(read.has(id))read.delete(id);else read.add(id);saved()})});
 qs(root,'[data-clear]').addEventListener('click',()=>{entries.forEach(e=>read.delete(e.dataset.entry));saved()});
 all(root,'[data-js]').forEach(e=>e.hidden=false);
 function sync(){const id=hashId();if(id&&active!==id){s.value='';f.value='';active=id;render()}}
 const fromHash=hashId();if(fromHash)active=fromHash;render();updateRead();return{sync,updateRead};
}
function activate(){const l=getLang();document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';all(document,'[data-book]').forEach(el=>el.hidden=el.dataset.locale!==l);controllers.forEach(c=>c.sync())}
function start(){controllers=all(document,'[data-book]').map(init);activate()}
document.addEventListener('luxlang',activate);window.addEventListener('hashchange',()=>controllers.forEach(c=>c.sync()));window.addEventListener('storage',e=>{if(e.key===key){read=getRead();controllers.forEach(c=>c.updateRead())}});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
