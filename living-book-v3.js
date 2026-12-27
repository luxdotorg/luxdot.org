(()=>{
'use strict';
const core=['ar','en','nl'], rtl=['ar','he','fa'];
const norm=v=>String(v||'').normalize('NFKC').toLowerCase().replace(/[\u064b-\u065f\u0670]/g,'');
const parseHash=h=>{const m=String(h).match(/^#(?:[a-z]{2}-)?(lb-\d{3})$/i);return m?m[1].toLowerCase():null};
const cleanRead=(raw,legacy,ids)=>{const a=raw&&Array.isArray(raw.read)?raw.read:Array.isArray(legacy)?legacy:[];return {read:[...new Set(a.filter(id=>ids.includes(id)))],last:raw&&ids.includes(raw.last)?raw.last:null}};
const cleanNotes=(raw,ids)=>Object.fromEntries(Object.entries(raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{}).filter(([id,v])=>ids.includes(id)&&typeof v==='string'&&v.trim()).map(([id,v])=>[id,v.slice(0,2000)]));
const content=(edition,e,lang)=>core.includes(lang)?e[lang]:edition.readingSummaries[lang][edition.entries.indexOf(e)];
const status=e=>e.status==='draft'?'draft':'published';
const filtered=(edition,list,lang,query,type,filter,read)=>list.filter(e=>{
 if(type!=='all'&&e.type!==type)return false;
 if(['published','draft'].includes(filter)&&status(e)!==filter)return false;
 if(filter==='read'&&!read.includes(e.id)||filter==='unread'&&read.includes(e.id))return false;
 return !norm(query).trim()||norm([e.id,...content(edition,e,lang)].join(' ')).includes(norm(query).trim())
});
if(typeof module==='object'&&module.exports){module.exports={norm,parseHash,cleanRead,cleanNotes,content,status,filtered};return}
const {edition,ui,names}=window.LivingBookData,ids=edition.entries.map(e=>e.id);
const foundationData=window.LivingBookFoundations;
const $=id=>document.getElementById(id);
const readKey='luxdot.livingbook.read.v2',oldKey='luxdot.livingbook.read.v1',notesKey='luxdot.livingbook.notes.v2';
let storageOK=true;
function readStorage(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){if(e instanceof SyntaxError)return null;storageOK=false;return null}}
function writeStorage(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){storageOK=false;$('storage-warning').textContent=t.storageError;return false}}
let state=cleanRead(readStorage(readKey),readStorage(oldKey),ids),notes=cleanNotes(readStorage(notesKey),ids);
const originalURL=new URL(location.href);
function savedLang(){try{return localStorage.getItem('luxdot_lang')||localStorage.getItem('luxdot.lang.v1')}catch{return null}}
let lang=originalURL.searchParams.get('lang')||savedLang()||navigator.language?.split('-')[0]||'en';
if(!ui[lang])lang='en';
let t=ui[lang],archive=originalURL.searchParams.get('edition')==='0.1.0',selected=parseHash(location.hash)||state.last||ids[0],textLang=lang,visible=[],current=null;
const opt=(select,value,label)=>{const o=document.createElement('option');o.value=value;o.textContent=label;select.append(o)};
function localizedURL(href){const u=new URL(href,location.origin);u.searchParams.set('lang',lang);return u.pathname+u.search+u.hash}
function changeURL(){const u=new URL(location.href);u.searchParams.set('lang',lang);if(archive)u.searchParams.set('edition','0.1.0');else u.searchParams.delete('edition');if(selected)u.hash=selected;history.replaceState(null,'',u)}
function updateLabels(){
 t=ui[lang];document.documentElement.lang=lang;document.documentElement.dir=rtl.includes(lang)?'rtl':'ltr';document.title='LuxDot · '+t.title;
 document.querySelectorAll('[data-t]').forEach(n=>{n.textContent=t[n.dataset.t]});
 document.querySelectorAll('[data-nav]').forEach(n=>{n.href=localizedURL(n.getAttribute('href'))});
 $('search').placeholder=t.search;
 $('type-filter').replaceChildren();['all','principle','method','reflection','observation','hypothesis'].forEach(k=>opt($('type-filter'),k,t[k]));
 $('status-filter').replaceChildren();['all','published','draft','read','unread'].forEach(k=>opt($('status-filter'),k,t[k]));
 $('text-lang').replaceChildren();opt($('text-lang'),'local',t.localized+' · '+names[lang]+(core.includes(lang)?'':' · '+t.summary));core.filter(l=>l!==lang).forEach(l=>opt($('text-lang'),l,names[l]));
 $('lang').value=lang;$('edition').value=archive?'0.1.0':'0.2.0';$('storage-warning').textContent=storageOK?'':t.storageError;renderFoundationPaths();
}
function renderFoundationPaths(){
 const root=$('foundations'),jump=$('foundation-jump');if(!root||!jump)return;root.hidden=jump.hidden=!foundationData||archive;
 if(!foundationData||archive)return;
 const l=core.includes(lang)?lang:'en',labels=foundationData.labels[l];root.lang=l;root.dir=rtl.includes(l)?'rtl':'ltr';
 $('foundations-title').textContent=labels.title;$('foundations-intro').textContent=labels.intro;$('foundations-download').textContent=labels.download;jump.textContent=labels.jump;jump.lang=l;
 const paths=$('foundation-paths');paths.replaceChildren();
 const art=['/assets/cartouche-art/symbols.webp','/assets/cartouche-art/decision.webp','/assets/home-art/humanity.webp'];
 for(const [i,g] of edition.groups.slice(0,3).entries()){
  const article=document.createElement('article');article.className='foundation-path';
  const image=document.createElement('img');image.src=art[i];image.alt='';image.loading='lazy';image.width=378;image.height=250;
  const title=document.createElement('h3');title.textContent=g[l];const desc=document.createElement('p');desc.textContent=labels.themes[i];const nav=document.createElement('div');nav.className='foundation-links';
  for(const e of edition.entries.slice(0,9).filter(e=>e.group===g.id)){
   const a=document.createElement('a');a.href='#'+e.id;const code=document.createElement('span');code.dir='ltr';code.textContent=e.id.slice(3);const name=document.createElement('span');name.textContent=e[l][0];a.append(code,name);
   a.addEventListener('click',ev=>{if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;ev.preventDefault();resetFilters();select(e.id,true);$('entry').scrollIntoView({block:'start'});});nav.append(a);
  }
  article.append(image,title,desc,nav);paths.append(article);
 }
}
function renderFoundationCommentary(e,l){
 const box=$('foundation-commentary'),data=!archive&&foundationData?.entries?.[e?.id];
 if(!box)return;box.hidden=!data;if(!data)return;
 const actual=core.includes(l)?l:'en',label=foundationData.labels[actual],parts=data[actual];
 box.lang=actual;box.dir=rtl.includes(actual)?'rtl':'ltr';
 $('foundation-commentary-status').textContent=label.status+(l!==actual?' · '+label.fallback:'');
 $('foundation-commentary-title').textContent=label.commentary+' — '+parts[0];
 const body=$('foundation-commentary-body');body.replaceChildren();for(const line of parts.slice(1,-1)){const p=document.createElement('p');p.textContent=line;body.append(p)}
 $('foundation-practice-title').textContent=label.practice;$('foundation-practice-body').textContent=parts.at(-1);
}
function list(){return archive?edition.entries.slice(0,9):edition.entries}
function renderIndex(){
 const total=list(),done=total.filter(e=>state.read.includes(e.id)).length;
 $('fraction').textContent=done+' / '+total.length;$('progress').max=total.length;$('progress').value=done;
 $('resume').textContent=state.last||done?t.resume:t.start;
 $('count').textContent=visible.length+' / '+total.length;
 const toc=$('toc');toc.replaceChildren();
 for(const group of ['foundation','inquiry','care','practice']){
  const entries=visible.filter(e=>e.group===group);if(!entries.length)continue;
  const h=document.createElement('h3');h.className='group-title';h.textContent=t[group];toc.append(h);
  for(const e of entries){const a=document.createElement('a');a.className='toc-row';a.href='#'+e.id;a.setAttribute('aria-current',String(e.id===selected));
   const num=document.createElement('span');num.className='toc-id';num.dir='ltr';num.textContent=e.id.slice(3);
   const name=document.createElement('span');name.textContent=content(edition,e,lang)[0];
   const stateEl=document.createElement('span');stateEl.className='toc-state';stateEl.textContent=(state.read.includes(e.id)?'✓ ':'')+(status(e)==='draft'?t.draft:'');a.append(num,name,stateEl);
   a.addEventListener('click',ev=>{if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;ev.preventDefault();select(e.id,true)});toc.append(a);
  }
 }
}
function renderEntry(){
 const e=visible.find(e=>e.id===selected);
 current=e||null;const ix=visible.indexOf(e);
 $('entry').hidden=!e;$('empty').hidden=!!e;$('notes').hidden=!e;
 $('position').textContent=e?(ix+1)+' / '+visible.length:'0 / 0';$('prev').disabled=ix<=0;$('next').disabled=!e||ix>=visible.length-1;
 if(!e)return;
 const l=textLang,parts=content(edition,e,l),isFull=core.includes(l);
 $('entry-id').textContent=e.id.toUpperCase();$('entry-type').textContent=t[e.type];$('entry-status').textContent=t[status(e)];$('entry-status').className=status(e);$('entry-group').textContent=t[e.group];
 $('entry-title').textContent=parts[0];$('entry-language').textContent=(isFull?t.full:t.summary)+' · '+names[l];
 for(const id of ['entry-title','body-copy','question']){$(id).lang=l;$(id).dir=rtl.includes(l)?'rtl':'ltr'}
 const body=$('body-copy');body.replaceChildren();parts.slice(1,-1).forEach(v=>{const p=document.createElement('p');p.textContent=v;body.append(p)});
 $('question').textContent=parts.at(-1);renderFoundationCommentary(e,l);
 $('mark').textContent=state.read.includes(e.id)?t.unmark:t.mark;$('mark').setAttribute('aria-pressed',String(state.read.includes(e.id)));
 $('correct').href=localizedURL('/corrections.html');
 $('sources').replaceChildren();for(const key of e.refs){const ref=edition.sources[key],a=document.createElement('a');a.href=localizedURL('/'+ref.href);a.textContent=ref[lang]||ref.en;$('sources').append(a)}
 if($('note').dataset.id!==e.id){$('note').value=notes[e.id]||'';$('note').dataset.id=e.id;$('note-status').textContent=''}
 $('share-status').textContent='';
}
function refresh(){
 visible=filtered(edition,list(),lang,$('search').value,$('type-filter').value,$('status-filter').value,state.read);
 if(!visible.some(e=>e.id===selected))selected=visible[0]?.id||null;
 renderIndex();renderEntry();
}
function saveNote(){
 const id=$('note').dataset.id;if(!ids.includes(id))return;
 const value=$('note').value.slice(0,2000);
 if(value.trim())notes[id]=value;else delete notes[id];
 $('note-status').textContent=writeStorage(notesKey,notes)?t.saved:t.storageError;
}
function select(id,focus=false){
 if(!visible.some(e=>e.id===id))return;
 selected=id;state.last=id;writeStorage(readKey,state);renderIndex();renderEntry();changeURL();
 if(focus){$('entry-title').focus({preventScroll:true});if(window.matchMedia('(max-width: 800px)').matches)$('entry').scrollIntoView({block:'start'})}
}
function resetFilters(){$('search').value='';$('type-filter').value='all';$('status-filter').value='all';refresh()}
Object.entries(names).forEach(([l,name])=>opt($('lang'),l,name));
updateLabels();refresh();
if(location.hash.endsWith('-versions'))$('versions').scrollIntoView();
$('lang').addEventListener('change',()=>{lang=$('lang').value;textLang=lang;try{localStorage.setItem('luxdot_lang',lang)}catch{}updateLabels();refresh();changeURL()});
$('edition').addEventListener('change',()=>{archive=$('edition').value==='0.1.0';renderFoundationPaths();resetFilters();changeURL()});
$('text-lang').addEventListener('change',()=>{textLang=$('text-lang').value==='local'?lang:$('text-lang').value;renderEntry()});
for(const id of ['search','type-filter','status-filter'])$(id).addEventListener(id==='search'?'input':'change',refresh);
$('reset-filter').addEventListener('click',resetFilters);
$('resume').addEventListener('click',()=>{resetFilters();const items=list(),id=items.find(e=>e.id===state.last&&!state.read.includes(e.id))?.id||items.find(e=>!state.read.includes(e.id))?.id||items.at(-1)?.id;select(id);$('reading').scrollIntoView()});
$('mark').addEventListener('click',()=>{if(!current)return;const id=current.id;state.read=state.read.includes(id)?state.read.filter(x=>x!==id):[...state.read,id];state.last=id;writeStorage(readKey,state);refresh()});
$('clear').addEventListener('click',()=>{if(!confirm(t.confirmClear))return;state={read:[],last:null};writeStorage(readKey,state);try{localStorage.removeItem(oldKey)}catch{}refresh()});
$('prev').addEventListener('click',()=>select(visible[visible.findIndex(e=>e.id===selected)-1]?.id,true));
$('next').addEventListener('click',()=>select(visible[visible.findIndex(e=>e.id===selected)+1]?.id,true));
$('share').addEventListener('click',async()=>{if(!current)return;changeURL();try{await navigator.clipboard.writeText(location.href);$('share-status').textContent=t.copied}catch{$('share-status').textContent=t.copyFail}});
$('note').addEventListener('change',saveNote);$('save-note').addEventListener('click',saveNote);
$('export').addEventListener('click',()=>{saveNote();const data={version:edition.version,notes};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='LuxDot-Living-Book-notes.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
for(const [id,cls] of [['theme','paper-light'],['size','large-text']])$(id).addEventListener('click',()=>{$(id).setAttribute('aria-pressed',String(document.body.classList.toggle(cls)))});
$('print').addEventListener('click',()=>window.print());
window.addEventListener('hashchange',()=>{const id=parseHash(location.hash);if(id){if(!visible.some(e=>e.id===id))resetFilters();select(id)}});
})();
