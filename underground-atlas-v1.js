(()=>{'use strict';
const app=document.querySelector('[data-au-atlas]');if(!app)return;
const cards=[...app.querySelectorAll('.au-card')],tabs=[...app.querySelectorAll('[data-au-mode]')],panels=[...app.querySelectorAll('[data-au-panel]')],groups=[...app.querySelectorAll('[data-au-band]')],depth=document.getElementById('au-depth'),layerButtons=[...app.querySelectorAll('[data-au-depth-step]')],search=document.getElementById('au-query'),region=document.getElementById('au-region'),status=document.getElementById('au-status'),detail=document.getElementById('au-detail'),count=document.getElementById('au-results'),empty=document.getElementById('au-empty'),readout=document.getElementById('au-depth-value');let mode='archaeology',band='',chosen='',step=0;
// Copy is authored in the paired, source-pinned atlas page. Dynamic content is
// rendered from the current locale, never sent to or translated by a remote service.
const main=app.closest('main'), copies=new Map([...app.querySelectorAll('[data-au-copy]')].map(e=>[e.dataset.auCopy,e]));
const layerBodies=['surface-body','mithraeum-body','derinkuyu-body','drill-body','crust-body','mantle-body','outer-body','inner-body'];
const layerCodes=['PG02','AC03','AU04','PG03','PG02','PG02','PG02','PG02'];
const bandKeys={surface:'surface-band',buried:'buried',underground:'underground',rockcut:'rockcut',context:'context'};
const byCode=new Map(cards.map(c=>[c.dataset.code,c]));
function activeLocale(){return main.dataset.luxEditorialLocale||(main.classList.contains('hsl-english')?'en':'ar')}
function bilingual(){return document.documentElement.dataset.luxBilingual==='on'&&activeLocale()!=='en'}
function parts(e){
 const active=e.querySelector(main.classList.contains('hsl-english')?'.hsl-en':'.hsl-ar');
 const english=e.querySelector('.hsl-en');
 const primary=active?.textContent||e.textContent;
 return {primary,english:active?.dataset.luxBiEnglish||english?.dataset.luxBiEnglish||english?.textContent||primary};
}
function label(e){const {primary,english}=parts(e);return bilingual()&&primary!==english?primary+' · '+english:primary}
function copy(key){return label(copies.get(key))}
function el(tag,txt,cls){const n=document.createElement(tag);if(txt)n.textContent=txt;if(cls)n.className=cls;n.setAttribute('data-lux-bi-ignore','');n.setAttribute('translate','no');n.setAttribute('lang',activeLocale());n.setAttribute('dir','auto');return n}
function titleLink(c){const a=el('a',c.dataset.code+' · '+label(c.querySelector('h3')));a.href=c.querySelector('a[data-file]').getAttribute('href');return a}
function showSummary(title,body,items){detail.replaceChildren(el('span',copy('detail-label'),'au-label'),el('h3',title),el('p',body));const list=el('div','','au-detail-list');items.forEach(c=>list.append(titleLink(c)));detail.append(list)}
function updateDetail(){if(chosen&&byCode.has(chosen)){const c=byCode.get(chosen);showSummary(c.dataset.code+' · '+label(c.querySelector('h3')),label(c.querySelector('.au-depth'))+' — '+label(c.querySelector('.au-summary')),[c]);return}
if(mode==='geology'){const code=layerCodes[step];showSummary(copy('layer-'+step),copy(layerBodies[step]),byCode.has(code)?[byCode.get(code)]:[]);return}
if(mode==='myth'){showSummary(copy('myth-detail'),copy('myth-body'),cards.filter(c=>c.dataset.mode==='myth'));return}
const list=cards.filter(c=>c.dataset.mode==='archaeology'&&(!band||c.dataset.band===band));showSummary(copy(bandKeys[band]||'memory'),copy('arch-body'),list.slice(0,5))}
function render(){tabs.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.auMode===mode)));panels.forEach(p=>p.hidden=p.dataset.auPanel!==mode);groups.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.auBand===band)));layerButtons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.auDepthStep)===step)));depth.value=String(step);const val=copy('layer-'+step);readout.textContent=val;readout.lang=activeLocale();readout.dir='auto';depth.setAttribute('aria-valuetext',val);const q=search.value.trim().toLocaleLowerCase();let n=0;cards.forEach(c=>{const haystack=c.textContent+' '+(c.dataset.auSearchAlias||'');const visible=c.dataset.mode===mode&&(!band||c.dataset.band===band)&&(!region.value||c.dataset.region===region.value)&&(!status.value||c.dataset.status===status.value)&&(!q||haystack.toLocaleLowerCase().includes(q));c.hidden=!visible;c.classList.toggle('au-selected',c.dataset.code===chosen&&visible);if(visible)n++});count.querySelector('[data-au-total]').textContent=String(n);empty.hidden=n!==0;updateDetail()}
function resetFilters(){search.value='';region.value='';status.value=''}
function changeMode(m){mode=m;band='';chosen='';resetFilters();render()}
tabs.forEach(t=>t.addEventListener('click',()=>changeMode(t.dataset.auMode)));
groups.forEach(b=>b.addEventListener('click',()=>{band=band===b.dataset.auBand?'':b.dataset.auBand;chosen='';resetFilters();render()}));
layerButtons.forEach(b=>b.addEventListener('click',()=>{step=Number(b.dataset.auDepthStep);chosen='';render()}));
depth.addEventListener('input',()=>{step=Number(depth.value);chosen='';render()});
[search,region,status].forEach(x=>x.addEventListener(x===search?'input':'change',()=>{chosen='';render()}));
document.getElementById('au-reset').addEventListener('click',()=>{band='';chosen='';step=0;resetFilters();render()});
function select(code,scroll){const c=byCode.get(code);if(!c)return;mode=c.dataset.mode;band='';chosen=code;resetFilters();if(code==='PG03')step=3;else if(code==='PG02')step=4;render();if(scroll)document.getElementById('au-explore').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
app.querySelectorAll('[data-au-inspect]').forEach(b=>b.addEventListener('click',()=>select(b.dataset.auInspect,true)));
// A locale change refreshes the current state without resetting filters or depth.
document.addEventListener('luxdot-editorial-localized',render);
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['data-lux-bilingual']});
const initial=new URLSearchParams(location.search).get('record');if(byCode.has(initial))select(initial,false);else render();
})();
