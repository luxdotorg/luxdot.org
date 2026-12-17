(()=>{'use strict';
const app=document.querySelector('[data-au-atlas]');if(!app)return;
const cards=[...app.querySelectorAll('.au-card')],tabs=[...app.querySelectorAll('[data-au-mode]')],panels=[...app.querySelectorAll('[data-au-panel]')],groups=[...app.querySelectorAll('[data-au-band]')],depth=document.getElementById('au-depth'),layerButtons=[...app.querySelectorAll('[data-au-depth-step]')],search=document.getElementById('au-query'),region=document.getElementById('au-region'),status=document.getElementById('au-status'),detail=document.getElementById('au-detail'),count=document.getElementById('au-results'),empty=document.getElementById('au-empty'),readout=document.getElementById('au-depth-value');let mode='archaeology',band='',chosen='',step=0;
const layers=[
['0 م · السطح','هنا تقع معظم الحفريات الأثرية، والمغارات والمحاجر؛ المقارنة الأثرية في التبويب الأول.','PG02'],
['7 م تقريباً · الميثريوم','موقع عرض الميثريوم الروماني بلندن أسفل مستوى الشارع الحالي. لا يمثل عمق كل آثار لندن.','AC03'],
['85 م تقريباً · ديرينكويو','عمق المدينة الجوفية في وصف وزارة الثقافة التركية؛ ليس كل الممرات على هذا العمق.','AU04'],
['12 كم تقريباً · الحفر العميق','بئر كولا مثال على حدود الوصول المادي المباشر إلى باطن الأرض.','PG03'],
['5–70 كم تقريباً · القشرة','سماكة القشرة متفاوتة: رقيقة تحت المحيطات وأسمك تحت القارات. ليست طبقة بسماكة موحدة.','PG02'],
['حتى نحو 2900 كم · الوشاح','أغلب الوشاح صخر صلب يتدفق ببطء جيولوجي؛ نستدل على بنيته أساساً من الجيوفيزياء.','PG02'],
['2900–5150 كم تقريباً · اللب الخارجي','لب خارجي سائل غني بالحديد والنيكل؛ تُستدل حالته من بيانات الزلازل ومجال الأرض.','PG02'],
['5150–6371 كم تقريباً · اللب الداخلي','لب داخلي صلب غني بالحديد، وصولاً إلى مركز الأرض؛ ليس مكاناً وصل إليه البشر.','PG02']];
const byCode=new Map(cards.map(c=>[c.dataset.code,c]));const names={surface:'السطح والمنشآت المكشوفة',buried:'الطبقات والمدافن',underground:'المدن والكهوف والمحاجر',rockcut:'العمارة المنحوتة في الصخر',context:'اللقى والمنهج'};
function el(tag,txt,cls){const n=document.createElement(tag);if(txt)n.textContent=txt;if(cls)n.className=cls;return n}
function titleLink(c){const a=el('a',c.dataset.code+' · '+c.querySelector('h3').textContent);a.href=c.querySelector('a[data-file]').getAttribute('href');return a}
function showSummary(title,body,items){detail.replaceChildren(el('span','استكشاف الطبقة','au-label'),el('h3',title),el('p',body));const list=el('div','','au-detail-list');items.forEach(c=>list.append(titleLink(c)));detail.append(list)}
function updateDetail(){if(chosen&&byCode.has(chosen)){const c=byCode.get(chosen);showSummary(c.dataset.code+' · '+c.querySelector('h3').textContent,c.querySelector('.au-depth').textContent+' — '+c.querySelector('.au-summary').textContent,[c]);return}
if(mode==='geology'){const [label,body,code]=layers[step];showSummary(label,body,byCode.has(code)?[byCode.get(code)]:[]);return}
if(mode==='myth'){showSummary('الأسطورة ليست عمقاً قابلاً للقياس','هنا تُقرأ الروايات بوصفها تاريخاً للأفكار والتقاليد. لا تُسند لها إحداثيات أو أعماق في المقطع العلمي.',cards.filter(c=>c.dataset.mode==='myth'));return}
const list=cards.filter(c=>c.dataset.mode==='archaeology'&&(!band||c.dataset.band===band));showSummary(names[band]||'الأرض التي تحتفظ بالذاكرة','انقر على طبقة أو ملف. الأعماق غير المقاسة تُذكر وصفياً؛ توزيع الطبقات في الرسم إيضاحي وليس مخطط تنقيب.',list.slice(0,5))}
function render(){tabs.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.auMode===mode)));panels.forEach(p=>p.hidden=p.dataset.auPanel!==mode);groups.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.auBand===band)));layerButtons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.auDepthStep)===step)));depth.value=String(step);readout.textContent=layers[step][0];depth.setAttribute('aria-valuetext',layers[step][0]);const q=search.value.trim().toLowerCase();let n=0;cards.forEach(c=>{const visible=c.dataset.mode===mode&&(!band||c.dataset.band===band)&&(!region.value||c.dataset.region===region.value)&&(!status.value||c.dataset.status===status.value)&&(!q||c.textContent.toLowerCase().includes(q));c.hidden=!visible;c.classList.toggle('au-selected',c.dataset.code===chosen&&visible);if(visible)n++});count.textContent=n+' ملفاً';empty.hidden=n!==0;updateDetail()}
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
const initial=new URLSearchParams(location.search).get('record');if(byCode.has(initial))select(initial,false);else render();
})();
