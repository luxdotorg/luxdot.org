/* LuxDot research interaction: hover only previews, deliberate activation opens a research page. */
(()=>{
 function init(){
  const svg=document.querySelector('.rg-canvas'),detail=document.querySelector('.rg-detail');
  if(!svg||!detail)return;
  // Do not dispatch synthetic clicks from mouseenter, hover, focus or mutations.
  function clear(){
   const tip=document.getElementById('luxResearchHover');
   tip?.classList.remove('is-open');
   detail.innerHTML='';
   detail.classList.remove('open','active','show');
   svg.querySelectorAll('.selected,.active,.focused').forEach(x=>x.classList.remove('selected','active','focused'));
   document.dispatchEvent(new CustomEvent('luxdot:research-clear'));
  }
  document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&(document.getElementById('luxResearchHover')?.classList.contains('is-open')||svg.querySelector('.pcb-selected,.nn-selected,.cos-selected')||detail.textContent.trim())){
    e.preventDefault();clear();
   }
  });
  const locale=new URLSearchParams(location.search).get('lang')||document.documentElement.lang||'en';
  const hint=document.createElement('div');hint.className='rg-escape-hint';
  hint.textContent=locale==='ar'?'مرّر للمعاينة فقط · انقر لفتح البحث · ESC لإغلاق المعاينة':locale==='nl'?'Beweeg voor voorbeeld · klik om onderzoek te openen · ESC sluit voorbeeld':'Hover to preview only · Click to open research · ESC closes preview';
  svg.parentElement.insertBefore(hint,svg);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
