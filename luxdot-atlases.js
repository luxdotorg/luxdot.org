(()=>{'use strict';
const normalize=s=>String(s||'').normalize('NFKD').replace(/[\u064B-\u065F\u0670]/g,'').toLowerCase();
document.querySelectorAll('.lx-panel').forEach(panel=>{
 const search=panel.querySelector('[data-lx-search]'),select=panel.querySelector('[data-lx-filter]'),count=panel.querySelector('[data-lx-count]'),cards=[...panel.querySelectorAll('[data-lx-grid] .lx-card')];
 if(!search||!select||!count||!cards.length)return;
 const edition=!!panel.closest('.eti-atlas-edition');
 const searchable=card=>{
  if(!edition)return card.textContent;
  const title=card.querySelector('h3'),desc=card.querySelector('.lx-pair'),code=card.querySelector('.lx-code');
  const current=e=>e.querySelector(panel.closest('.hsl-english')?'.hsl-en':'.hsl-ar');
  const titleLeaf=current(title),descLeaf=current(desc);
  // English title remains an alias, but hidden non-active prose and SLS tags do not drive matches.
  return [code.textContent,titleLeaf?.textContent,titleLeaf?.dataset.luxBiEnglish,descLeaf?.textContent].join(' ');
 };
 const render=()=>{const q=normalize(search.value.trim()),kind=select.value;let visible=0;cards.forEach(card=>{const show=(kind==='all'||card.dataset.filter===kind)&&(!q||normalize(searchable(card)).includes(q));if(card.hidden===show)card.hidden=!show;if(show)visible++});
  if(edition){const total=count.querySelector('[data-lx-total]');const value=visible+' / '+cards.length;if(total.textContent!==value)total.textContent=value;const records=count.querySelector('[data-lx-records]'),empty=count.querySelector('[data-lx-empty]');if(records.hidden===!!visible)records.hidden=!visible;if(empty.hidden!==!!visible)empty.hidden=!!visible}
  else count.textContent=visible+' / '+cards.length+' · '+(visible?'سجل / records':'لا نتائج / no results');
 };
 search.addEventListener('input',render);select.addEventListener('change',render);
 if(edition)document.addEventListener('luxdot-editorial-localized',render);
 render();
});
document.querySelectorAll('[data-drake]').forEach(lab=>{
 const inputs=[...lab.querySelectorAll('input[type=range]')],out=lab.querySelector('[data-drake-output]');
 const render=()=>{const v=Object.fromEntries(inputs.map(input=>{const n=Number(input.value);lab.querySelector('[data-key="'+input.name+'"]').textContent=n;return [input.name,n]}));out.textContent=(v.R*(v.fp/100)*v.ne*(v.fl/100)*(v.fi/100)*(v.fc/100)*v.L).toLocaleString('en-US',{maximumFractionDigits:4})};
 inputs.forEach(input=>input.addEventListener('input',render));lab.querySelector('[data-drake-reset]').addEventListener('click',()=>{inputs.forEach(input=>input.value=input.defaultValue);render()});render();
});
})();
