(function(){
'use strict';
const C=window.LuxField44,L=window.LuxField44Locales?.packs,H=window.LuxHeritage43Locales?.packs;
if(!C||!L||!H)return;
function create(rows,openMap){
 const by=new Map(rows.map(p=>[p.id,p]));
 let storage=null;try{storage=window.sessionStorage}catch{}
 let draft=C.read(storage,rows),storageOK=C.save(storage,draft,rows),lang='en',idx=1,container=null;
 const backup=window.LuxField45UI?.create(rows,()=>draft,restored=>{draft=C.normalize(restored,rows);storageOK=C.save(storage,draft,rows);if(container&&!container.hidden)render(container,lang);else updateStatus()});
 const t=k=>(L[lang]||L.en)[k],h=k=>(H[lang]||H.en)[k],code=()=>['ar','en','nl'][idx],translate=a=>a[idx]||a[1];
 function el(tag,text='',cls=''){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
 function editorial(tag,text,cls=''){const e=el(tag,text,cls);e.lang=code();e.dir=code()==='ar'?'rtl':'ltr';return e}
 function btn(text,fn,{disabled=false,cls='',label}={}){const b=el('button',text,cls);b.type='button';b.disabled=disabled;b.onclick=fn;if(label)b.setAttribute('aria-label',label);return b}
 function a(text,href,external=false){const e=el('a',text,'shaam-link');e.href=href;if(external){e.target='_blank';e.rel='noopener noreferrer'}return e}
 const path=(file,official=false)=>{const u=new URL(file,official?'https://luxdot.org':location.origin);u.searchParams.set('lang',lang);return official?u.href:u.pathname+u.search}
 const has=id=>draft.items.some(x=>x.id===id);
 const count=()=>draft.items.length;
 function update(action,rerender=true){draft=C.change(draft,rows,action);storageOK=C.save(storage,draft,rows);if(rerender&&container&&!container.hidden)render(container,lang);else updateStatus()}
 function add(id){if(!has(id))update({type:'add',id})}
 function remove(id){const p=draft.items.find(x=>x.id===id);if(!p)return;if((p.note.trim()||C.checks.some(k=>p.checks[k]))&&!window.confirm(t('confirmRemove')))return;update({type:'remove',id})}
 function updateStatus(){const s=container?.querySelector('#field44Stats'),w=container?.querySelector('#field44Memory');if(s){const x=C.summary(draft,rows);s.textContent=x.checked+' / '+x.total+' '+t('checked')+' · '+x.sites+' / '+rows.length+' '+h('heritage')}if(w)w.hidden=storageOK;backup?.refresh()}
 function refList(p,official=false){const section=el('div','','field44-refs');section.append(el('h4',h('research')));for(const [id,title] of p.research){const l=a(translate(title),path(id,official));l.lang=code();l.dir=code()==='ar'?'rtl':'ltr';section.append(l)}
 for(const s of p.sources){section.append(el('p',h(s.role),'shaam-sub'),a(s.title,s.url,true));if(official)section.append(el('p',s.locator,'shaam-hint'))}return section
 }
 function reportRoot(){const r=el('section');r.lang=lang;r.dir=['ar','he','fa'].includes(lang)?'rtl':'ltr';r.append(el('h2',t('plan')),el('p',t('notice')),el('p',h('scope')));const s=C.summary(draft,rows);r.append(el('p',s.checked+' / '+s.total+' '+t('checked')));draft.items.forEach((item,i)=>{const p=by.get(item.id);if(!p)return;const block=el('article');block.append(editorial('h3',(i+1)+'. '+translate(p.name)),el('p',p.address),el('p',h('position')+' · '+p.lat.toFixed(4)+', '+p.lon.toFixed(4)),el('h4',t('question')),editorial('p',C.question(item.id,idx)));
 const list=el('ul');for(const k of C.checks)list.append(el('li',t(k)+' · '+t(item.checks[k]?'yes':'no')));block.append(list,el('h4',t('note')));const notes=el('p',item.note.trim()||'—');notes.dir='auto';block.append(notes,refList(p,true));r.append(block)});return r}
 function focusControl(id,action){const b=container?.querySelector('[data-field-id="'+id+'"][data-field-action="'+action+'"]');b?.focus({preventScroll:true})}
 function render(root,selectedLang){container=root;lang=L[selectedLang]?selectedLang:'en';idx={ar:0,en:1,nl:2}[lang]??1;
 root.replaceChildren();const top=el('div','','field44-top'),header=el('div');header.append(el('h2',t('title')),el('p',t('plan'),'field44-subtitle'));const actions=el('div','','field44-actions');
 const print=btn('▤',()=>window.LuxDotReports?.report?.(print),{disabled:!count(),label:t('print'),cls:'field44-report'});print.title=t('print');print.dataset.lxReportUi='1';print.__lxReportResolve=()=>({root:reportRoot(),title:t('plan'),scope:t('title'),source:'https://luxdot.org/shaam-breda.html?lang='+encodeURIComponent(lang)+'&atlasTab=field#fieldView'});
 const clear=btn(t('clear'),()=>{if(window.confirm(t('confirmClear')))update({type:'clear'})},{disabled:!count()});actions.append(print,clear);top.append(header,actions);
 const notice=el('p',t('notice'),'field44-notice'),memory=el('p',t('memoryOnly'),'field44-notice');memory.id='field44Memory';memory.hidden=storageOK;
 const status=el('p','','field44-status');status.id='field44Stats';status.setAttribute('role','status');
 const grid=el('div','','field44-grid'),left=el('aside','','field44-shelf'),right=el('div','','field44-order');left.append(el('h3',t('choose')));right.append(el('h3',t('plan')));
 for(const p of rows){const row=el('article','','field44-place');row.append(editorial('strong',translate(p.name)),el('p',p.address,'shaam-sub'));const b=btn(has(p.id)?t('remove'):t('add'),()=>{if(has(p.id))remove(p.id);else add(p.id);focusControl(p.id,'toggle')},{cls:'field44-toggle'});b.setAttribute('aria-pressed',String(has(p.id)));b.dataset.fieldId=p.id;b.dataset.fieldAction='toggle';row.append(b,btn(t('map'),()=>openMap(p.id)));left.append(row)}
 if(!count())right.append(el('p',t('empty'),'field44-empty'));
 draft.items.forEach((item,i)=>{const p=by.get(item.id);if(!p)return;const card=el('article','','field44-card');card.dataset.landmark=p.id;const hd=el('div','','field44-card-head'),title=el('div');title.append(editorial('h4',(i+1)+'. '+translate(p.name)),el('p',p.address,'shaam-sub'));const tools=el('div','','field44-actions');
 for(const [delta,key] of [[-1,'earlier'],[1,'later']]){const move=btn(t(key),()=>{update({type:'move',id:item.id,delta});focusControl(item.id,key)},{disabled:delta<0?i===0:i===count()-1});move.dataset.fieldId=item.id;move.dataset.fieldAction=key;tools.append(move)}hd.append(title,tools);
 card.append(hd,el('p',t('question'),'field44-question-label'),editorial('p',C.question(item.id,idx),'field44-question'));
 if(idx===1&&lang!=='en')card.append(el('p',window.LuxDotLocalAtlas42Locales?.lookup(lang,'fallback')||'English','shaam-hint'));
 const checkGroup=el('fieldset','','field44-checks');checkGroup.append(el('legend',t('checked')));
 for(const k of C.checks){let label=el('label'),input=el('input');input.type='checkbox';input.checked=item.checks[k];input.onchange=()=>update({type:'check',id:item.id,key:k,value:input.checked},false);label.append(input,el('span',t(k)));checkGroup.append(label)}
 const noteLabel=el('label',t('note'),'field44-note-label'),area=el('textarea');area.rows=4;area.id='field44Note-'+item.id;noteLabel.htmlFor=area.id;area.dir='auto';area.maxLength=C.MAX_NOTE;area.value=item.note;const limit=el('small',item.note.length+' / '+C.MAX_NOTE+' '+t('noteLimit'),'field44-limit');area.oninput=()=>{update({type:'note',id:item.id,value:area.value},false);limit.textContent=area.value.length+' / '+C.MAX_NOTE+' '+t('noteLimit')};card.append(checkGroup,noteLabel,area,limit);
 const details=el('details','','field44-sources');details.append(el('summary',h('research')+' · '+h('identity')+' · '+h('coordinate')),refList(p));card.append(details);right.append(card)});
 grid.append(left,right);const backupRoot=el('div','','field45-root');root.append(top,notice,memory,status,backupRoot,grid);backup?.render(backupRoot,lang);updateStatus();
 }
 return {render,add,remove,has,count,toggle(id){if(has(id))remove(id);else add(id)},label(lang,key){return (L[lang]||L.en)[key]}};
}
window.LuxField44UI={create};
})();
