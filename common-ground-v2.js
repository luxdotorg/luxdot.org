(function(root){
'use strict';
const core=['ar','en','nl'];
const parseHash=h=>decodeURIComponent(String(h||'').replace(/^#/,'')).replace(/^(ar|en|nl)-/,'');
const readSelection=(s,ids)=>s===null?[...ids]:s.split(',').filter((x,i,a)=>ids.includes(x)&&a.indexOf(x)===i);
const matrixCounts=(records)=>records.reduce((a,r)=>(a[r.theme+'|'+r.tradition]=(a[r.theme+'|'+r.tradition]||0)+1,a),{});
const normal=s=>String(s||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
const filterRecords=(records,theme,selected,query,lang,labels={})=>{
const terms=normal(query).trim().split(/\s+/).filter(Boolean);
return records.filter(r=>r.theme===theme&&selected.includes(r.tradition)&&terms.every(q=>normal([r.id,r.ref,r.refAr,r.refNl,r.publisher,r.tradition,labels[r.tradition],...(r[lang]||[])].join(' ')).includes(q)));
};
if(typeof module==='object'&&module.exports){module.exports={parseHash,readSelection,matrixCounts,filterRecords};return}
const {edition:d,ui,names}=root.CommonGroundData, D=document, $=id=>D.getElementById(id);
const ids=d.traditions.map(t=>t.id), themes=d.themes.map(t=>t.id), tr=Object.fromEntries(d.traditions.map(t=>[t.id,t])), th=Object.fromEntries(d.themes.map(t=>[t.id,t])), counts=matrixCounts(d.records);
const direction=l=>['ar','he','fa'].includes(l)?'rtl':'ltr';
let params=new URLSearchParams(location.search);
const stored=()=>{try{return localStorage.getItem('luxdot.lang')}catch{return null}};
const valid=l=>Object.hasOwn(ui,l||'');
let lang=valid(params.get('lang'))?params.get('lang'):valid(stored())?stored():valid(navigator.language?.split('-')[0])?navigator.language.split('-')[0]:'en';
let textLang=core.includes(params.get('text'))||params.get('text')==='index'?params.get('text'):core.includes(lang)?lang:'index';
let theme='compassion', selected=readSelection(params.get('traditions'),ids), search=params.get('q')?.slice(0,160)||'';
const T=k=>ui[lang][k], perspective=id=>tr[id][lang]||d.localizedSummaries[lang].perspectives[id], topic=id=>th[id][lang]?.[0]||d.localizedSummaries[lang].themes[id][0];
const el=(tag,cls,content)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(content!==undefined)n.textContent=content;return n};
const option=(value,label)=>{const n=el('option','',label);n.value=value;return n};
function applyHash(){let h;try{h=parseHash(location.hash)}catch{h=''};if(themes.includes(h))theme=h;else{const r=d.records.find(r=>r.id===h);if(r){theme=r.theme;if(!params.has('traditions'))selected=[r.tradition]}}}
applyHash();
function sync(hash=theme){const u=new URL(location.href);u.searchParams.set('lang',lang);u.searchParams.set('text',textLang);if(selected.length===ids.length)u.searchParams.delete('traditions');else u.searchParams.set('traditions',selected.join(','));if(search)u.searchParams.set('q',search);else u.searchParams.delete('q');u.hash=hash;history.replaceState(null,'',u)}
function localize(){
D.documentElement.lang=lang;D.documentElement.dir=direction(lang);D.title=T('title')+' · LuxDot';
D.querySelectorAll('[data-t]').forEach(n=>n.textContent=T(n.dataset.t));
D.querySelectorAll('[data-nav]').forEach(n=>{const u=new URL(n.getAttribute('href'),location.href);u.searchParams.set('lang',lang);n.href=u.pathname+u.search+u.hash});
$('lang').replaceChildren(...Object.entries(names).map(([v,n])=>option(v,n)));$('lang').value=lang;
$('theme').replaceChildren(...themes.map(id=>option(id,topic(id))));$('theme').value=theme;
$('text-lang').replaceChildren(option('index',T('indexOnly')),...core.map(l=>option(l,names[l])));$('text-lang').value=textLang;
$('search').value=search;$('search').placeholder=T('search');
$('n-perspectives').textContent=ids.length;$('n-themes').textContent=themes.length;$('n-records').textContent=d.records.length;
$('current-count').textContent=ids.length+' '+T('perspectives')+' · '+themes.length+' '+T('themes')+' · '+d.records.length+' '+T('records');
$('base-count').textContent='6 '+T('perspectives')+' · 5 '+T('themes')+' · 26 '+T('records');
}
function choose(next,selection){theme=next;selected=selection;search='';$('theme').value=theme;$('search').value=search;sync();render();$('comparison').scrollIntoView({block:'start',behavior:'smooth'})}
function matrix(){
const table=$('matrix-table'),thead=el('thead'),row=el('tr'),first=el('th','',T('themes'));first.scope='col';row.append(first);
for(const id of ids){const cell=el('th','perspective-head',perspective(id));cell.scope='col';cell.style.setProperty('--tone',tr[id].color);row.append(cell)}
thead.append(row);const body=el('tbody');
for(const t of themes){const row=el('tr');if(t===theme)row.classList.add('current-row');const header=el('th');header.scope='row';const b=el('button','topic-btn',topic(t));b.type='button';b.onclick=()=>choose(t,[...ids]);header.append(b);row.append(header);
for(const id of ids){const td=el('td'),n=counts[t+'|'+id]||0,btn=el('button','matrix-cell '+(n?'present':'absent'),n?String(n):'—');btn.type='button';btn.style.setProperty('--tone',tr[id].color);btn.setAttribute('aria-label',topic(t)+' · '+perspective(id)+' · '+(n?n+' '+T('available'):T('missing')));btn.disabled=!n;btn.onclick=()=>choose(t,[id]);if(n&&t===theme&&selected.includes(id))btn.classList.add('selected');td.append(btn);row.append(td)}body.append(row)}
table.replaceChildren(thead,body)
}
function chips(){const out=$('chips');out.replaceChildren();ids.forEach(id=>{const b=el('button','chip',perspective(id));b.type='button';b.style.setProperty('--tone',tr[id].color);b.setAttribute('aria-pressed',String(selected.includes(id)));b.onclick=()=>{selected=selected.includes(id)?selected.filter(x=>x!==id):ids.filter(x=>x===id||selected.includes(x));sync();render()};out.append(b)})}
function contentNode(tag,cls,txt,l){const n=el(tag,cls,txt);if(l){n.lang=l;n.dir=direction(l)}return n}
function box(label,txt,l,cls=''){const a=el('article','summary-box '+cls);a.append(el('h4','',T(label)),contentNode('p','',txt,l));return a}
function summary(){const out=$('theme-summary');out.replaceChildren(el('h3','theme-title',topic(theme)));const grid=el('div','summary-grid');let l=core.includes(textLang)?textLang:core.includes(lang)?lang:null;
if(l){const vals=th[theme][l];grid.append(box('overlap',vals[1],l),box('differences',vals[2],l),box('question',vals[3],l,'dialogue'),box('practice',d.practices[theme][core.indexOf(l)],l,'dialogue'))}
else grid.append(box('overlap',d.localizedSummaries[lang].themes[theme][1],lang));
out.append(grid);$('index-help').hidden=textLang!=='index'||core.includes(lang)
}
function record(r){const card=el('article','record');card.id=r.id;card.style.setProperty('--tone',tr[r.tradition].color);const top=el('div','record-top');top.append(el('span','name',perspective(r.tradition)),el('span','ref-id',r.id.toUpperCase()));const source=el('h3','reference',textLang==='ar'?(r.refAr||r.ref):textLang==='nl'?(r.refNl||r.ref):r.ref);source.dir='auto';const kind=el('span','kind',d.localizedKinds[lang][r.kind]);card.append(top,source,kind);
if(core.includes(textLang)){const [meaning,ctx]=r[textLang];card.append(el('h4','',T('meaning')),contentNode('p','meaning',meaning,textLang),el('h4','',T('context')),contentNode('p','context',ctx,textLang))}
const foot=el('div','source-foot');const publisher=el('span','publisher',r.publisher);publisher.dir='auto';const a=el('a','source',T('sources')+' ↗');a.href=r.url;a.target='_blank';a.rel='noopener noreferrer';foot.append(publisher,a);card.append(foot);return card
}
function records(){const labels=Object.fromEntries(ids.map(id=>[id,perspective(id)]));const found=filterRecords(d.records,theme,selected,search,textLang,labels);$('count').textContent=found.length+' / '+d.records.filter(r=>r.theme===theme).length+' '+T('records');$('records').replaceChildren(...found.map(record));$('empty').hidden=found.length>0}
function render(){matrix();chips();summary();records()}
$('lang').onchange=()=>{lang=$('lang').value;textLang=core.includes(lang)?lang:'index';try{localStorage.setItem('luxdot.lang',lang);localStorage.setItem('luxdot.lang.explicit','1')}catch{};sync();localize();render()};
$('text-lang').onchange=()=>{textLang=$('text-lang').value;sync();summary();records()};
$('theme').onchange=()=>{theme=$('theme').value;sync();render()};
$('all').onclick=()=>{selected=[...ids];sync();render()};
$('clear').onclick=()=>{selected=[];sync();render()};
$('search').oninput=()=>{search=$('search').value;sync();records()};
$('share').onclick=async()=>{sync();try{await navigator.clipboard.writeText(location.href);$('share-status').textContent=T('copied')}catch{$('share-status').textContent=T('copyFail')}};
$('print').onclick=()=>window.print();
addEventListener('hashchange',()=>{params=new URLSearchParams(location.search);applyHash();$('theme').value=theme;render()});
localize();render();
const target=(()=>{try{return parseHash(location.hash)}catch{return ''}})();if(d.records.some(r=>r.id===target))requestAnimationFrame(()=>$(target)?.scrollIntoView({block:'center'}));
})(typeof window==='undefined'?globalThis:window);
