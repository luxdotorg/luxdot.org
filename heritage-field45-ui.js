/* No server access. All file handling, preview and restore occur in the visitor's browser. */
(function(){
'use strict';
const B=window.LuxField45,L=window.LuxField45Locales?.packs,C=window.LuxField44;
if(!B||!L||!C)return;
function create(rows,getDraft,replaceDraft){
 let root=null,lang='en',opened=false,pending=null,status='',chosen='',busy=false,prepared=null;
 const t=k=>(L[lang]||L.en)[k],f=k=>(window.LuxField44Locales.packs[lang]||window.LuxField44Locales.packs.en)[k],h=k=>(window.LuxHeritage43Locales.packs[lang]||window.LuxHeritage43Locales.packs.en)[k];
 const index=()=>({ar:0,en:1,nl:2}[lang]??1),available=()=>!!window.crypto?.subtle;
 function el(tag,text='',cls=''){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
 function button(text,action,disabled=false){const e=el('button',text);e.type='button';e.disabled=disabled;e.onclick=action;return e}
 function errorKey(e){return ({invalid:'invalid',size:'tooLarge',checksum:'checksumError',unavailable:'unavailable'})[e?.message]||'unavailable'}
 function count(d){const v=C.summary(d,rows);return v.sites+' / '+rows.length+' '+h('heritage')+' · '+v.checked+' / '+v.total+' '+f('checked')}
 function discardPrepared(){if(prepared){URL.revokeObjectURL(prepared.url);prepared=null}if(status==='ready')status=''}
 function invalidate(){if(prepared&&prepared.snapshot!==JSON.stringify(getDraft())){discardPrepared();return true}return false}
 function refresh(){if(!root)return;if(invalidate()){draw();return}const b=root.querySelector('[data-backup-export]'),p=root.querySelector('[data-backup-current]');if(b)b.disabled=busy||!available()||!getDraft().items.length;if(p)p.textContent=t('current')+': '+count(getDraft())}
 async function prepare(){
  if(busy||!getDraft().items.length||!available())return;discardPrepared();busy=true;status='';refresh();const choose=root?.querySelector('[data-backup-choose]');if(choose)choose.disabled=true;
  try{const source=getDraft(),snapshot=JSON.stringify(source),b=await B.encode(source,rows,window.crypto);if(snapshot===JSON.stringify(getDraft())){prepared={url:URL.createObjectURL(new Blob([b.text],{type:'application/json;charset=utf-8'})),filename:b.filename,snapshot};status='ready'}}catch(e){status=errorKey(e)}finally{busy=false;draw()}
 }
 async function inspect(file){
  if(!file||busy)return;pending=null;chosen=file.name;status='reading';busy=true;opened=true;draw();
  try{if(file.size>B.MAX_BYTES)throw Error('size');pending=await B.decode(await file.text(),rows,window.crypto);status=''}catch(e){status=errorKey(e)}finally{busy=false;draw()}
 }
 function cancel(){pending=null;chosen='';status='';draw()}
 function apply(){if(!pending||busy)return;const restored=pending.draft;pending=null;chosen='';status='success';replaceDraft(restored);draw()}
 function draw(){
  if(!root)return;invalidate();root.replaceChildren();const details=el('details','','field45-panel');details.open=opened;details.ontoggle=()=>{if(details.isConnected)opened=details.open};details.append(el('summary',t('title')));
  const body=el('div','','field45-body');body.append(el('p',t('notice'),'field45-notice'));
  const controls=el('div','','field45-controls'),exportButton=button(t('prepare'),prepare,busy||!available()||!getDraft().items.length);exportButton.dataset.backupExport='';
  const file=el('input');file.type='file';file.accept='.json,application/json';file.hidden=true;file.onchange=()=>{const chosenFile=file.files?.[0];file.value='';if(chosenFile)inspect(chosenFile)};
  const choose=button(t('import'),()=>file.click(),busy||!available());choose.dataset.backupChoose='';controls.append(exportButton,choose,file);if(prepared){const link=el('a',t('export'),'field45-download');link.href=prepared.url;link.download=prepared.filename;controls.append(link)}body.append(controls);
  const msg=el('p',status?t(status):(!available()?t('unavailable'):''),'field45-message');msg.setAttribute('role','status');if(['invalid','checksumError','tooLarge','unavailable'].includes(status)||!available())msg.classList.add('field45-error');body.append(msg);
  if(chosen){const name=el('p',t('chosen')+': ','field45-filename'),bdi=el('bdi',chosen);name.append(bdi);body.append(name)}
  if(pending){const p=el('section','','field45-preview');p.append(el('h3',t('preview')),el('p',count(pending.draft),'field45-count'));
   const names=el('ol','','field45-sites');for(const item of pending.draft.items){const row=rows.find(x=>x.id===item.id),li=el('li',row.name[index()]||row.name[1]);li.lang=['ar','en','nl'][index()];li.dir=index()===0?'rtl':'ltr';names.append(li)}p.append(names);
   p.append(el('p',t('notes')+': '+pending.draft.items.filter(x=>x.note.trim()).length));const date=el('p',t('savedAt')+': '),time=el('time',pending.exportedAt);time.dateTime=pending.exportedAt;time.dir='ltr';date.append(time);p.append(date);
   const verified=el('p',t('checksum'),'field45-verified'),hash=el('code',pending.sha256);hash.dir='ltr';p.append(verified,hash);
   const current=el('p',t('current')+': '+count(getDraft()),'field45-count');current.dataset.backupCurrent='';p.append(current,el('p',t('replaceNotice'),'field45-notice'));
   const buttons=el('div','','field45-controls');buttons.append(button(t('replace'),apply,busy),button(t('cancel'),cancel,busy));p.append(buttons);body.append(p);
  }
  details.append(body);root.append(details);
 }
 return {render(container,locale){root=container;lang=L[locale]?locale:'en';draw()},refresh};
}
window.LuxField45UI={create};
})();
