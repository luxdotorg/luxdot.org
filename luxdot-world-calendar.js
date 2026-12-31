/* Locale-safe global month calendar; event dates and source URLs remain exactly as recorded. */
(()=>{'use strict';
const d=document,$=id=>d.getElementById(id),main=d.querySelector('main[data-lux-world-calendar]');
const packs=window.LuxWorldCalendarLocales.packs, editorial=window.LuxWorldCalendarEvents, DATA=window.LuxDotCalendarData.world;
const TYPES={zoroastrian:'◇',shinto:'⛩',culture:'◉',christian:'✝',islam:'☪',jewish:'✡',hindu:'🕉',buddhist:'☸',sikh:'🪯',jain:'✦',bahai:'✹',pagan:'◇',astronomy:'◐',nature:'◑',world:'🇺🇳',multilateral:'🇺🇳',luxdot:'◉'};
const RTL=new Set(['ar','he','fa']);
function locale(){const q=new URLSearchParams(location.search).get('lang'),s=window.LuxLang?.get?.()||d.documentElement.lang;return packs[q]?q:packs[s]?s:'en'}
function bilingual(l){if(l==='en')return false;if(window.LuxDotBilingual)return !!window.LuxDotBilingual.enabled();try{const mode=localStorage.getItem('luxdot.bilingual.mode.v2');return mode===null?localStorage.getItem('luxdot.bilingual.'+l)==='on':mode==='on'}catch{return false}}
function eventText(e,l){
 const row=editorial.titles[e.en],v=l==='ar'?e.ar:l==='en'?e.en:row?.sourceArabic.includes(e.ar)?row.localized[l]:null;
 return {text:v||e.en,language:v?l:'en',english:e.en};
}
function eventNote(e,l){
 const row=editorial.notes[e.note];const v=l==='ar'?e.note:row?.[l],english=row?.en||'';
 return {text:v||english||e.note||'',language:v?l:english?'en':'ar',english};
}
function hasLocale(l){return !!packs[l]&&DATA.every(e=>eventText(e,l).language===l&&(!e.note||eventNote(e,l).language===l))}
function typeKey(e){return e.tradition==='Christian/Catholic'?'catholic':e.tradition==='Eastern Orthodox'?'orthodox':e.type}
function monthDates(Y,M){const first=new Date(Y,M,1,12).getDay();return Array.from({length:42},(_,i)=>new Date(Y,M,i-first+1,12))}
const iso=D=>D.getFullYear()+'-'+String(D.getMonth()+1).padStart(2,'0')+'-'+String(D.getDate()).padStart(2,'0');
function getNow(){const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Amsterdam',calendar:'gregory',numberingSystem:'latn',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));return new Date(+p.year,+p.month-1,+p.day,12)}
const now=getNow(),enabled=new Set(Object.keys(TYPES));let y=now.getFullYear(),m=now.getMonth(),view=window.matchMedia('(max-width: 700px)').matches?'list':'month',l=locale(),bi=bilingual(l),selected=null,trigger=null;
let lastLocale='';
function tr(k,language=l){return packs[language][k]}
function el(tag,cl,txt){const e=d.createElement(tag);if(cl)e.className=cl;if(txt!==undefined)e.textContent=txt;return e}
function language(e,locale){e.lang=locale;e.dir=RTL.has(locale)?'rtl':'ltr';e.setAttribute('translate','no')}
function text(target,v,languageCode=l,en=''){target.replaceChildren();const a=el('span','wc-primary',v);language(a,languageCode);target.append(a);if(bi&&en&&en!==v){const b=el('small','wc-secondary',en);language(b,'en');target.append(b)}}
function label(target,k,icon=''){const v=tr(k);text(target,icon?icon+' '+v:v,l,bi?tr(k,'en'):'');if(target.matches('button,a'))target.setAttribute('aria-label',v+(bi&&v!==tr(k,'en')?' — '+tr(k,'en'):''))}
function format(date,opts,lang=l){return new Intl.DateTimeFormat(lang,{calendar:'gregory',numberingSystem:'latn',...opts}).format(date)}
function dateLabel(date){return format(date,{weekday:'long',year:'numeric',month:'long',day:'numeric'})}
function monthLabel(date){return format(date,{month:'long',year:'numeric'})}
function typeLabel(e){const key=typeKey(e);let value=tr(key)||e.type,english=tr(key,'en')||e.type;if(e.tradition==='Astronomy · NASA'){value+=' · NASA';english+=' · NASA'}else if(e.tradition==='UNESCO'){value+=' · UNESCO';english+=' · UNESCO'}return {value,english}}
const eventIndex=new Map(DATA.map((event,i)=>[event,String(i)]));
const byDate=new Map();for(const e of DATA){if(!byDate.has(e.date))byDate.set(e.date,[]);byDate.get(e.date).push(e)}
const dayEvents=date=>(byDate.get(date)||[]).filter(e=>enabled.has(e.type));
const monthEvents=()=>DATA.filter(e=>e.date.startsWith(y+'-'+String(m+1).padStart(2,'0')+'-')&&enabled.has(e.type)).sort((a,b)=>a.date.localeCompare(b.date));
const isConv=date=>date>='2026-09-20'&&date<='2026-09-29';
const notice=el('p','wc-fallback');notice.id='wc-language-note';notice.setAttribute('role','status');
const empty=el('p','wc-empty');empty.id='wc-empty';empty.setAttribute('role','status');
function openerFor(ev){return ev?$(view==='month'?'monthGrid':'agenda').querySelector('[data-calendar-event="'+eventIndex.get(ev)+'"]'):null}
function closeDetail(restore=false){const opener=trigger?.isConnected?trigger:openerFor(selected);$('detail').classList.remove('on');$('detail').hidden=true;selected=null;if(restore&&opener)opener.focus({preventScroll:true});trigger=null}
function localeChrome(){
 main.lang=l;main.dir=RTL.has(l)?'rtl':'ltr';main.dataset.luxLocalPage='interface';main.setAttribute('data-lux-bi-ignore','');main.setAttribute('translate','no');
 const hero=main.querySelector('.hero'),intro=hero.firstElementChild,watch=main.querySelector('.watch'),watchLinks=watch.querySelectorAll('a');
 document.title='LuxDot · '+tr('title');
 label(intro.querySelector('.ey'),'kicker');label(intro.querySelector('h1'),'title');const p=intro.querySelector('p'),audio=p.querySelector('a');
 label(audio,'audio','♫');audio.href='radio.html?lang='+encodeURIComponent(l);
 const dn=el('span','wc-date-note');label(dn,'dateNote');p.replaceChildren(audio,dn);
 label(intro.querySelector('.lead'),'lead');label(watch.querySelector('span'),'watch','◇');label(watchLinks[0],'watchLink');label(watchLinks[1],'archive');
 for(const [id,k,icon] of [['plannerBtn','month','▦'],['agendaBtn','agenda','☷'],['prev','prev',''],['todayBtn','today',''],['next','next',''],['detailClose','close','']])label($(id),k,icon);
 label($('detail').querySelector('.ey'),'detail');label(notice,'fallback');notice.hidden=hasLocale(l);
 label(empty,'empty');const scroll=main.querySelector('.calendar-scroll');scroll.tabIndex=0;scroll.setAttribute('role','region');scroll.setAttribute('aria-label',tr('month'));
 const weekdays=main.querySelectorAll('.weekdays div');weekdays.forEach((v,i)=>{const date=new Date(2026,0,4+i,12);text(v,format(date,{weekday:'long'}),l,format(date,{weekday:'long'},'en'))});
 const bottom=main.querySelector('p[style]');const links=bottom.querySelectorAll('a');links[0].href='calendar.html?lang='+encodeURIComponent(l);text(links[0],'LuxDot 365',l);label(links[1],'tishrei');links[1].href='tishrei-5787-gates.html?lang='+encodeURIComponent(l);
 watchLinks[0].href='convergence-watch.html?lang='+encodeURIComponent(l);watchLinks[1].href='coincidence-archive.html?lang='+encodeURIComponent(l);
}
function showView(){
 const month=view==='month';$('plannerWrap').hidden=!month;$('plannerWrap').classList.toggle('off',!month);$('agenda').hidden=month;$('agenda').classList.toggle('on',!month);
 for(const [id,active] of [['plannerBtn',month],['agendaBtn',!month]]){$(id).classList.toggle('on',active);$(id).setAttribute('aria-pressed',String(active));$(id).setAttribute('aria-controls',id==='plannerBtn'?'plannerWrap':'agenda')}
}
function drawFilters(){
 const filter=$('filters'),legend=$('legend');filter.replaceChildren();legend.replaceChildren();legend.hidden=true;
 for(const [k,symbol] of Object.entries(TYPES)){
  const b=el('button');b.type='button';b.dataset.calendarType=k;label(b,k,symbol);b.classList.toggle('on',enabled.has(k));b.setAttribute('aria-pressed',String(enabled.has(k)));
  b.onclick=()=>{enabled.has(k)?enabled.delete(k):enabled.add(k);b.classList.toggle('on',enabled.has(k));b.setAttribute('aria-pressed',String(enabled.has(k)));closeDetail();render()};
  filter.append(b);const s=el('span');label(s,k,symbol);legend.append(s)
 }
}
function sourceLink(ev){try{const u=new URL(ev.source);return ['https:','http:'].includes(u.protocol)?u.href:null}catch{return null}}
function openDetail(ev,opener,focus=true){
 selected=ev;trigger=opener;const headline=$('detailTitle'),entry=eventText(ev,l),typ=typeLabel(ev);text(headline,(TYPES[ev.type]||'•')+' '+entry.text,entry.language,entry.english!==entry.text?entry.english:'');headline.tabIndex=-1;
 $('detailEnglish').hidden=true;const meta=$('detailMeta');meta.replaceChildren();
 const date=el('span');const dateObj=new Date(ev.date+'T12:00:00');text(date,dateLabel(dateObj),l,format(dateObj,{weekday:'long',year:'numeric',month:'long',day:'numeric'},'en'));meta.append(date);
 const kind=el('span');text(kind,typ.value,l,typ.english);meta.append(kind);
 if(isConv(ev.date)){const c=el('span');label(c,'convergence','◇');meta.append(c)}
 const note=eventNote(ev,l);if(note.text){const p=el('p','wc-event-note');text(p,note.text,note.language,note.english);meta.append(p)}
 const url=sourceLink(ev);if(url){const a=el('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';label(a,'source');meta.append(a)}
 const radio=el('a');radio.href='radio.html?lang='+encodeURIComponent(l)+'&date='+encodeURIComponent(ev.date);label(radio,'dayRadio','♫');meta.append(radio);
 $('detail').hidden=false;$('detail').classList.add('on');if(focus){headline.focus({preventScroll:true});$('detail').scrollIntoView({block:'nearest',behavior:'smooth'})}
}
function eventCard(ev,agenda=false){
 const b=el('button',agenda?'agenda-row':'event '+ev.type);b.type='button';b.dataset.calendarEvent=eventIndex.get(ev);const record=eventText(ev,l),typ=typeLabel(ev);
 const ic=el('span','ico',TYPES[ev.type]||'•');ic.setAttribute('aria-hidden','true');
 const name=el('span','wc-event-name');text(name,record.text,record.language,record.english);
 const kind=el('span','wc-event-kind');text(kind,typ.value,l,typ.english);
 if(agenda){const date=el('b');text(date,ev.date,'en');b.append(date,ic,name,kind)}else{const body=el('span','wc-event-body');body.append(name,kind);b.append(ic,body)}
 b.setAttribute('aria-label',record.text+(bi&&record.text!==record.english?' — '+record.english:'')+' · '+ev.date);b.onclick=()=>openDetail(ev,b);return b
}
function render(){
 const first=new Date(y,m,1,12),title=$('monthTitle');text(title,monthLabel(first),l,monthLabelForEnglish(first));title.setAttribute('aria-live','polite');
 const grid=$('monthGrid');grid.replaceChildren();
 for(const date of monthDates(y,m)){
  const day=iso(date),today=day===iso(now),out=date.getMonth()!==m,conv=isConv(day);
  const c=el('div','day'+(out?' out':'')+(today?' today':'')+(conv?' conv':''));c.setAttribute('aria-label',dateLabel(date));
  const n=el('div','num');n.append(el('span','',String(date.getDate())));if(today){const tag=el('span','todaytag');label(tag,'today');n.append(tag)}else if(conv){const tag=el('span','todaytag','◇');tag.setAttribute('aria-label',tr('convergence'));n.append(tag)}c.append(n);
  for(const e of dayEvents(day))c.append(eventCard(e));grid.append(c)
 }
 const events=monthEvents(),agenda=$('agenda');agenda.replaceChildren();for(const e of events)agenda.append(eventCard(e,true));empty.hidden=events.length>0;
 showView()
}
function monthLabelForEnglish(date){return format(date,{month:'long',year:'numeric'},'en')}
function move(delta){const next=new Date(y,m+delta,1,12);y=next.getFullYear();m=next.getMonth();closeDetail();render()}
function refresh(){const next=locale(),mode=bilingual(next);if(lastLocale===next+'|'+mode)return;l=next;bi=mode;lastLocale=l+'|'+bi;localeChrome();drawFilters();render();if(selected)openDetail(selected,openerFor(selected),false)}
function boot(){
 if(!main)return;
 main.querySelector('.hero').after(notice);$('legend').after(empty);
 $('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);$('todayBtn').onclick=()=>{y=now.getFullYear();m=now.getMonth();closeDetail();render()};
 $('plannerBtn').onclick=()=>{view='month';closeDetail();showView()};$('agendaBtn').onclick=()=>{view='list';closeDetail();showView()};$('detailClose').onclick=()=>closeDetail(true);
 $('detail').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeDetail(true)}});
 closeDetail();refresh();
 for(const key of ['luxdot-language-ready','luxlang','luxdot-bilingual-change','luxdot-content-language-ready'])d.addEventListener(key,refresh);window.addEventListener('storage',e=>{if(e.key==='luxdot.bilingual.mode.v2')refresh()});
}
window.LuxWorldCalendar={monthDates,eventText,eventNote,typeKey,iso,sourceLink,locale,hasLocale};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
