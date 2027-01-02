(()=>{'use strict';
const data=[{"code":"GI01","href":"island-socotra.html","ar":"سقطرى","en":"Socotra","location":"اليمن · بحر العرب","region":"Indian Ocean","lat":12.5,"lon":53.833,"theme":"nature","summary":"جزيرة ذات تنوع حيوي استثنائي؛ العزلة وتاريخ المناخ يفسران الكثير من خصوصيتها."},{"code":"GI02","href":"island-rapa-nui.html","ar":"رابا نوي","en":"Rapa Nui / Easter Island","location":"تشيلي · جنوب المحيط الهادئ","region":"Pacific","lat":-27.12,"lon":-109.35,"theme":"heritage","summary":"المواي وآثار حضارة بولينيزية بحرية؛ دراسة العمل المجتمعي والحجر والذاكرة."},{"code":"GI03","href":"island-hashima.html","ar":"هاشيما","en":"Hashima / Gunkanjima","location":"اليابان · قرب ناغاساكي","region":"East Asia","lat":32.627,"lon":129.738,"theme":"memory","summary":"مدينة تعدين بحرية مهجورة؛ ذاكرة الصناعة والعمل القسري."},{"code":"GI04","href":"island-sable.html","ar":"جزيرة سابل","en":"Sable Island","location":"كندا · الأطلسي الشمالي","region":"Atlantic","lat":43.94,"lon":-59.9,"theme":"nature","summary":"كثبان متحركة وخيول برية وحوادث ملاحة تاريخية."},{"code":"GI05","href":"island-island-of-dolls.html","ar":"جزيرة الدمى","en":"Isla de las Muñecas","location":"المكسيك · قنوات سوتشيميلكو","region":"Americas","lat":19.26,"lon":-99.1,"theme":"folklore","summary":"تشينامبا في شبكة قنوات سوتشيميلكو؛ أثر ثقافي ورواية حضرية، لا جزيرة محيطية."},{"code":"GI06","href":"island-java.html","ar":"جاوا","en":"Java","location":"إندونيسيا · جنوب شرق آسيا","region":"East Asia","lat":-7.5,"lon":110,"theme":"heritage","summary":"براكين ومراكز حضارية وأدب ديني وموروث بحري."},{"code":"GI07","href":"island-bikini-atoll.html","ar":"بيكيني","en":"Bikini Atoll","location":"جزر مارشال · المحيط الهادئ","region":"Pacific","lat":11.6,"lon":165.38,"theme":"memory","summary":"أثر الاختبارات النووية والتهجير والذاكرة البيئية في جزيرة مرجانية."},{"code":"GI08","href":"island-tarawa.html","ar":"تاراوا","en":"Tarawa","location":"كيريباتي · المحيط الهادئ","region":"Pacific","lat":1.4,"lon":173,"theme":"memory","summary":"جزيرة مرجانية منخفضة، ذاكرة حرب وتحديات معاصرة للمناخ."},{"code":"GI09","href":"island-iwo-to.html","ar":"إيو جيما (إيو تو)","en":"Iō Tō / Iwo Jima","location":"اليابان · جزر البركان","region":"East Asia","lat":24.75,"lon":141.29,"theme":"memory","summary":"جزيرة بركانية ذات اسمين متداولين ومكان مركزي في ذاكرة الحرب."},{"code":"GI10","href":"island-okinawa.html","ar":"أوكيناوا","en":"Okinawa","location":"اليابان · أرخبيل ريوكيو","region":"East Asia","lat":26.5,"lon":127.95,"theme":"heritage","summary":"مملكة ريوكيو ومواقع غوسوكو وذاكرة جزيرة ذات هوية مميزة."},{"code":"GI11","href":"island-bla-jungfrun.html","ar":"بلو يونغفرون","en":"Blå Jungfrun","location":"السويد · مضيق كالمار","region":"Europe","lat":57.25,"lon":16.79,"theme":"folklore","summary":"قبة صخرية في بحر البلطيق وموروث بلوكولا حول الساحرات."},{"code":"GI12","href":"island-hormuz.html","ar":"هرمز","en":"Hormuz","location":"إيران · مضيق هرمز","region":"Indian Ocean","lat":27.05,"lon":56.45,"theme":"nature","summary":"تضاريس ملحية وألوان معدنية وموقع بحري تاريخي."},{"code":"GI13","href":"island-isle-of-wight.html","ar":"جزيرة وايت","en":"Isle of Wight","location":"المملكة المتحدة · القناة الإنجليزية","region":"Europe","lat":50.67,"lon":-1.3,"theme":"nature","summary":"سواحل غنية بالأحافير ومحيط حيوي وملاحة بحرية قديمة."},{"code":"GI14","href":"island-hy-brasil.html","ar":"هاي براسيل","en":"Hy-Brasil","location":"الأطلسي في الخرائط القديمة · موقع أسطوري","region":"Myth","lat":null,"lon":null,"theme":"folklore","summary":"جزيرة مرسومة في خرائط قديمة مرتبطة بالفولكلور الإيرلندي؛ ليست موقعاً مثبتاً."},{"code":"GI16","href":"island-daksa.html","ar":"داكسا","en":"Daksa","location":"كرواتيا · قرب دوبروفنيك","region":"Europe","lat":42.67,"lon":18.05,"theme":"memory","summary":"جزيرة صغيرة قرب دوبروفنيك مرتبطة بذاكرة ضحايا الحرب العالمية الثانية."},{"code":"GI17","href":"island-mannar.html","ar":"مانار","en":"Mannar","location":"سريلانكا · المحيط الهندي","region":"Indian Ocean","lat":8.98,"lon":79.91,"theme":"heritage","summary":"جزيرة تقابل سلسلة ضحاضح تصل نحو الهند، محل تقاطع الجيولوجيا والموروث."},{"code":"GI18","href":"island-pitcairn.html","ar":"بيتكيرن","en":"Pitcairn","location":"إقليم بريطاني ما وراء البحار · جنوب الهادئ","region":"Pacific","lat":-25.066,"lon":-130.1,"theme":"heritage","summary":"عزلة بحرية وسكان ذوو تاريخ بولينيزي وأوروبي متشابك."},{"code":"GI19","href":"island-mangareva.html","ar":"مانغاريفا","en":"Mangareva","location":"بولينيزيا الفرنسية · جزر غامبييه","region":"Pacific","lat":-23.12,"lon":-134.97,"theme":"heritage","summary":"جزيرة بركانية في بحيرة مرجانية؛ آثار ملاحة بولينيزية وعمارة تبشيرية."},{"code":"GI20","href":"island-borneo.html","ar":"بورنيو","en":"Borneo","location":"إندونيسيا · ماليزيا · بروناي","region":"East Asia","lat":1,"lon":114,"theme":"nature","summary":"جزيرة كبرى تتقاسمها ثلاث دول؛ غابات وشعوب وتغيرات بيئية."},{"code":"GI21","href":"island-euboea.html","ar":"إيوبويا","en":"Euboea / Evia","location":"اليونان · بحر إيجة","region":"Europe","lat":38.55,"lon":23.8,"theme":"heritage","summary":"جزيرة كبيرة مرتبطة بتاريخ مدن اليونان القديمة والبحر والتقاليد الأدبية."}];
const map=document.getElementById('gi-map');if(!map)return;
const byCode=new Map(data.map(d=>[d.code,d]));const cards=[...document.querySelectorAll('.gi-card')],pins=[...map.querySelectorAll('[data-pin]')],search=document.getElementById('gi-search'),theme=document.getElementById('gi-theme'),region=document.getElementById('gi-region'),selected=document.getElementById('gi-selected'),count=document.getElementById('gi-count'),empty=document.getElementById('gi-empty');
const start={x:0,y:0,w:1200,h:600};let view={...start},chosen='',drag=null;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function update(){view.x=clamp(view.x,0,1200-view.w);view.y=clamp(view.y,0,600-view.h);map.setAttribute('viewBox',[view.x,view.y,view.w,view.h].join(' '));const k=Math.max(.16,view.w/1200);map.querySelectorAll('.gi-pin-glyph').forEach(g=>g.setAttribute('transform','scale('+k+')'));}
function zoom(f){const w=clamp(view.w*f,100,1200),h=w/2;view={x:view.x+(view.w-w)/2,y:view.y+(view.h-h)/2,w,h};update();}
function focusPoint(d){const w=300,h=150;const x=(d.lon+180)*1200/360,y=(90-d.lat)*600/180;view={x:x-w/2,y:y-h/2,w,h};update();}
// Persistent, source-pinned leaves in the page own translations. Use only their
// current localized values for visible map labels and dynamically generated content.
const main=map.closest('main'),byCard=new Map(cards.map(c=>[c.dataset.giCode,c]));
const copies=new Map([...main.querySelectorAll('[data-gi-copy]')].map(e=>[e.dataset.giCopy,e]));
const activeLocale=()=>main.dataset.luxEditorialLocale||(main.classList.contains('hsl-english')?'en':'ar');
const bilingual=()=>document.documentElement.dataset.luxBilingual==='on'&&activeLocale()!=='en';
function parts(e){
 const active=e.querySelector(main.classList.contains('hsl-english')?'.hsl-en':'.hsl-ar');
 const english=e.querySelector('.hsl-en');
 const primary=active?.textContent||e.textContent;
 return {primary,english:active?.dataset.luxBiEnglish||english?.dataset.luxBiEnglish||english?.textContent||primary};
}
function label(e){const {primary,english}=parts(e);return bilingual()&&primary!==english?primary+' · '+english:primary}
function copy(key){return label(copies.get(key))}
function el(tag,txt,cls){const node=document.createElement(tag);if(txt)node.textContent=txt;if(cls)node.className=cls;node.setAttribute('translate','no');node.setAttribute('data-lux-bi-ignore','');node.setAttribute('lang',activeLocale());node.setAttribute('dir','auto');return node}
function cardParts(c){
 return {title:c.querySelector('h3'),location:c.querySelector('.gi-location'),summary:c.querySelector('p:not(.gi-location)')};
}
let filteredSelection=false;
function renderSelection(){
 selected.replaceChildren();
 if(!chosen){
  const info=el('div');info.append(el('strong',copy(filteredSelection?'reset-selection':'choose')));
  if(!filteredSelection)info.append(el('p',copy('hover')));
  selected.append(info);return;
 }
 const d=byCode.get(chosen),c=byCard.get(chosen),fields=cardParts(c);
 const info=el('div'),id=el('span',d.code,'re-code');id.dir='ltr';
 info.append(id,el('h3',label(fields.title)),el('p',label(fields.location)+' — '+label(fields.summary)));
 const links=el('div','','gi-selected-links'),open=el('a',copy('open-file'),'gi-open');
 const u=new URL(d.href,location.href);u.searchParams.set('lang',activeLocale());open.href=u.pathname+u.search;links.append(open);
 if(d.lat!==null){const osm=el('a',copy('detail-map'));osm.target='_blank';osm.rel='noopener noreferrer';osm.href='https://www.openstreetmap.org/?mlat='+d.lat+'&mlon='+d.lon+'#map=9/'+d.lat+'/'+d.lon;links.append(osm)}
 else info.append(el('p',label(c.querySelector('.gi-card-actions span'))));
 selected.append(info,links);
}
function setActive(){pins.forEach(p=>{p.classList.toggle('gi-active',p.dataset.pin===chosen);p.setAttribute('aria-pressed',String(p.dataset.pin===chosen))});cards.forEach(c=>c.classList.toggle('gi-card-active',c.dataset.giCode===chosen))}
function select(code,focus){const d=byCode.get(code);if(!d)return;chosen=code;filteredSelection=false;setActive();renderSelection();if(focus&&d.lat!==null)focusPoint(d)}
function filter(){
 const q=search.value.trim().toLocaleLowerCase(),t=theme.value,r=region.value;
 const matches=new Set(data.filter(d=>{
  const c=byCard.get(d.code),f=cardParts(c);
  const local=Object.values(f).flatMap(e=>{let p=parts(e);return [p.primary,p.english]});
  return (!q||[d.code,d.ar,d.en,d.location,d.summary,...local].join(' ').toLocaleLowerCase().includes(q))&&(!t||d.theme===t)&&(!r||d.region===r)
 }).map(d=>d.code));
 cards.forEach(c=>c.hidden=!matches.has(c.dataset.giCode));pins.forEach(p=>p.style.display=matches.has(p.dataset.pin)?'':'none');
 count.querySelector('[data-gi-total]').textContent=String(matches.size);empty.hidden=matches.size!==0;
 if(chosen&&!matches.has(chosen)){chosen='';filteredSelection=true;setActive();renderSelection()}
}
function localizeMap(){
 map.setAttribute('aria-label',copy('map-label'));
 main.querySelector('.gi-controls').setAttribute('aria-label',copy('map-tools'));
 main.querySelector('#gi-zoom-in').setAttribute('aria-label',copy('zoom-in'));
 main.querySelector('#gi-zoom-out').setAttribute('aria-label',copy('zoom-out'));
 for(const pin of pins){const value=pin.dataset.pin+' · '+label(cardParts(byCard.get(pin.dataset.pin)).title);pin.setAttribute('aria-label',value);pin.querySelector('title').textContent=value}
 for(const ocean of map.querySelectorAll('[data-gi-ocean]')){
  const {primary,english}=parts(copies.get(ocean.dataset.giOcean));
  const values=bilingual()&&primary!==english?[primary,english]:[primary];
  ocean.replaceChildren(...values.map((v,i)=>{const span=document.createElementNS('http://www.w3.org/2000/svg','tspan');span.setAttribute('x',ocean.getAttribute('x'));span.setAttribute('dy',i?'13':'0');span.setAttribute('direction',i?'ltr':(['ar','he','fa'].includes(activeLocale())?'rtl':'ltr'));span.textContent=v;return span}));
 }
}
function refreshLocale(){localizeMap();filter();renderSelection()}
search.addEventListener('input',filter);theme.addEventListener('change',filter);region.addEventListener('change',filter);
pins.forEach(p=>{p.addEventListener('click',()=>select(p.dataset.pin,false));p.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(p.dataset.pin,false)}})});
document.querySelectorAll('[data-gi-locate]').forEach(b=>b.addEventListener('click',()=>{select(b.dataset.giLocate,true);document.getElementById('gi-map-heading').scrollIntoView({block:'start',behavior:'smooth'})}));
document.getElementById('gi-zoom-in').addEventListener('click',()=>zoom(.67));document.getElementById('gi-zoom-out').addEventListener('click',()=>zoom(1.5));document.getElementById('gi-reset').addEventListener('click',()=>{view={...start};update()});
map.addEventListener('pointerdown',e=>{if(e.target.closest('[data-pin]')||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,vx:view.x,vy:view.y};map.setPointerCapture(e.pointerId);map.classList.add('gi-dragging')});
map.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const rect=map.getBoundingClientRect(),scale=Math.min(rect.width/view.w,rect.height/view.h);if(!scale)return;view.x=drag.vx-(e.clientX-drag.x)/scale;view.y=drag.vy-(e.clientY-drag.y)/scale;update()});
function finish(){drag=null;map.classList.remove('gi-dragging')}map.addEventListener('pointerup',finish);map.addEventListener('pointercancel',finish);map.addEventListener('lostpointercapture',finish);
map.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();zoom(e.deltaY<0?.85:1.18)},{passive:false});
// Language changes retain the selected island, current camera and filters.
document.addEventListener('luxdot-editorial-localized',refreshLocale);
new MutationObserver(refreshLocale).observe(document.documentElement,{attributes:true,attributeFilter:['data-lux-bilingual']});
const initial=new URLSearchParams(location.search).get('island');if(byCode.has(initial))select(initial,true);
refreshLocale();
})();