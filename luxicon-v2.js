(function(root){
'use strict';
const categories=['foundations','method','systems','values','evidence','practices'];
const origins=['institutional','adapted','general'];
function normalize(v){return String(v??'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[أإآٱ]/g,'ا').replace(/[ى]/g,'ي').replace(/ـ/g,'').replace(/[·‐‑–—_-]/g,' ').replace(/\s+/g,' ').trim()}
function filterTerms(data,lang,query,category='all',origin='all'){
 const words=normalize(query).split(' ').filter(Boolean);
 return data.ids.filter(id=>{const m=data.meta[id];if(category!=='all'&&m.category!==category)return false;if(origin!=='all'&&m.origin!==origin)return false;
 const value=data.entries[lang][id];const foreign=Object.values(data.entries).map(x=>x[id].title).join(' ');
 const haystack=normalize([id,foreign,value.definition].join(' '));
 return words.every(w=>haystack.includes(w));
 });
}
function termText(data,lang,id,base='https://luxdot.org'){
 const t=k=>data.ui[lang][k],m=data.meta[id],e=data.entries[lang][id];
 const u=new URL('/luxicon',base);u.searchParams.set('lang',lang);u.hash='term-'+id;
 const ctx=new URL(m.path,base);ctx.searchParams.set('lang',lang);
 return [e.title+' · '+id,t('definition')+': '+e.definition,t('category')+': '+t(m.category),t('origin')+': '+t(m.origin),t('firstAdded')+': '+m.added,t('version')+': '+m.version,t('context')+': '+ctx.href,...(m.source?[t('source')+': '+m.source[0]+' — '+m.source[1]]:[]),t('related')+': '+m.related.map(k=>data.entries[lang][k].title).join(' · '),u.href].join('\n');
}
function exportText(data,lang){return [data.ui[lang].title+' · v'+data.version,data.ui[lang].updated+': '+data.updated,data.ui[lang].policy,...data.ids.map(id=>termText(data,lang,id))].join('\n\n')}
const api={categories,origins,normalize,filterTerms,termText,exportText};
if(typeof module==='object'&&module.exports){module.exports=api;return;}
const D=root.LuxiconData;
const $=id=>document.getElementById(id);
let lang=new URL(location.href).searchParams.get('lang');if(!Object.hasOwn(D.ui,lang))lang='ar';
let selected=D.ids.includes(location.hash.slice(6))&&location.hash.startsWith('#term-')?location.hash.slice(6):D.ids[0];
let updateAddress=false;
const t=k=>D.ui[lang][k];
function el(tag,txt){let node=document.createElement(tag);if(txt!==undefined)node.textContent=txt;return node}
function opt(value,label){const node=el('option',label);node.value=value;return node}
function labelOptions(id,opts){const old=$(id).value;$(id).replaceChildren(...['all',...opts].map(k=>opt(k,t(k))));$(id).value=opts.includes(old)?old:'all'}
function link(path,text){const a=el('a',text);const u=new URL(path,location.href);u.searchParams.set('lang',lang);a.href=u.pathname+u.search+u.hash;return a}
function address(withTerm){const u=new URL(location.href);u.searchParams.set('lang',lang);u.hash=withTerm&&selected?'term-'+selected:'';history.replaceState(null,'',u)}
function choose(id,reveal=false){if(!D.ids.includes(id))return;selected=id;updateAddress=true;const visible=filterTerms(D,lang,$('search').value,$('category').value,$('origin').value);if(!visible.includes(id)){$('search').value='';$('category').value='all';$('origin').value='all'}render();if(reveal&&window.matchMedia('(max-width: 850px)').matches)$('detail').scrollIntoView({block:'start'});}
function render(){
 const matches=filterTerms(D,lang,$('search').value,$('category').value,$('origin').value);
 $('result-count').textContent=t('found')+': '+matches.length+' / '+D.ids.length;
 $('list').setAttribute('aria-label',t('terms'));
 if(!matches.includes(selected))selected=matches[0]||null;
 $('list').replaceChildren(...matches.map(id=>{const b=el('button');b.type='button';b.className='term';b.dataset.id=id;b.setAttribute('aria-current',String(id===selected));b.append(el('strong',D.entries[lang][id].title),el('small',id));b.onclick=()=>choose(id,true);return b}));
 if(updateAddress)address(Boolean(selected));
 renderDetail();
}
function renderDetail(){
 const panel=$('detail');panel.replaceChildren();
 if(!selected){panel.append(el('p',t('none')));return}
 const id=selected,m=D.meta[id],e=D.entries[lang][id];
 const code=el('p',id);code.className='code';const heading=el('h2',e.title);
 const categories=el('div');categories.className='badges';for(const k of [m.category,m.origin]){const badge=el('span',t(k));badge.className='badge'+(k==='general'?' general':'');categories.append(badge)}
 const def=el('p',e.definition);def.className='def';
 const meta=el('p',t('firstAdded')+': '+m.added+' · '+t('version')+': '+m.version);meta.className='meta-line';
 const related=el('div');related.className='relations';
 for(const key of m.related){const b=el('button',D.entries[lang][key].title);b.type='button';b.onclick=()=>choose(key,true);related.append(b)}
 const context=link(m.path,t('context')+' ↗');context.className='source-link';
 panel.append(code,heading,categories,def,meta,el('h3',t('related')),related,el('h3',t('context')),context);
 if(m.source){const a=el('a',m.source[0]+' ↗');a.href=m.source[1];a.target='_blank';a.rel='noopener noreferrer';a.className='source-link';panel.append(el('h3',t('source')),a)}
 const actions=el('div');actions.className='detail-actions';const status=el('p');status.className='feedback';status.setAttribute('role','status');
 const copy=el('button',t('copy'));copy.type='button';copy.onclick=()=>copyText(termText(D,lang,id,location.origin),status);
 const share=el('button',t('link'));share.type='button';share.onclick=()=>{const u=new URL('/luxicon',location.origin);u.searchParams.set('lang',lang);u.hash='term-'+id;copyText(u.href,status)};
 actions.append(copy,share);panel.append(actions,status);
}
async function copyText(value,status){try{await navigator.clipboard.writeText(value);status.textContent=t('copied')}catch{status.textContent=t('failed')}}
function applyLanguage(){
 root.__LUX_LANG=lang;document.documentElement.lang=lang;document.documentElement.dir=['ar','he','fa'].includes(lang)?'rtl':'ltr';document.documentElement.dataset.luxLang=lang;document.title=t('title')+' · Luxicon';
 $('lang').value=lang;$('lang').setAttribute('aria-label',t('language'));$('search').placeholder=t('search');
 document.querySelectorAll('[data-t]').forEach(n=>{n.textContent=t(n.dataset.t)});
 document.querySelectorAll('[data-nav]').forEach(a=>{const u=new URL(a.href,location.href);u.searchParams.set('lang',lang);a.href=u.pathname+u.search+u.hash});
 labelOptions('category',categories);labelOptions('origin',origins);$('total').textContent=String(D.ids.length);
 try{$('date').textContent=new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(D.updated+'T00:00:00Z'))}catch{$('date').textContent=D.updated}
 render();
}
for(const [l,name] of Object.entries(D.names))$('lang').append(opt(l,name));
$('lang').onchange=()=>{const next=$('lang').value;if(Object.hasOwn(D.ui,next)){lang=next;updateAddress=true;applyLanguage()}};
for(const id of ['search','category','origin'])$(id).addEventListener(id==='search'?'input':'change',()=>{updateAddress=true;render()});
$('reset').onclick=()=>{$('search').value='';$('category').value='all';$('origin').value='all';selected=D.ids[0];updateAddress=true;render()};
$('export').onclick=()=>{const url=URL.createObjectURL(new Blob(['\uFEFF'+exportText(D,lang)],{type:'text/plain;charset=utf-8'}));const a=el('a');a.href=url;a.download='Luxicon-v2-'+lang+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),500)};
window.addEventListener('hashchange',()=>{const id=location.hash.slice(6);if(location.hash.startsWith('#term-')&&D.ids.includes(id))choose(id)});
applyLanguage();
})(typeof globalThis!=='undefined'?globalThis:this);
