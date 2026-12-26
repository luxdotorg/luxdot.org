(async()=>{'use strict';const host=document.querySelector('[data-lx2-people]');if(!host)return;const mode=host.dataset.lx2People;
const lang=new URLSearchParams(location.search).get('lang')||window.LuxLang?.get?.()||'ar',idx=({ar:0,en:1,nl:2})[lang]??1,t=v=>v[idx]||v[0];
const el=(tag,txt)=>{const a=document.createElement(tag);if(txt!==undefined)a.textContent=txt;return a};
const path=(s)=>{const u=new URL(s,location.href);u.searchParams.set('lang',lang);return u.pathname+u.search+u.hash};
const name=x=>idx===0?x.ar:x.en;
function anchor(label,href){let a=el('a',label);a.href=href;return a}
function photo(x){const ph=x.photo;if(!ph)return el('div',t(['صورة لم تتحقق بعد','Image pending verification','Afbeelding nog te verifiëren']));const wrap=el('div');let im=el('img');im.className='lx2-person-photo';im.src=ph.image;im.alt=name(x);im.loading='lazy';im.referrerPolicy='no-referrer';im.addEventListener('error',()=>{im.replaceWith(el('small',t(['الصورة غير متاحة','Image unavailable','Afbeelding niet beschikbaar'])))},{once:true});wrap.append(im);const caption=el('small');caption.append(anchor(ph.license,ph.source));wrap.append(caption);if(ph.artist){let credits=el('details');credits.append(el('summary',t(['نسب الصورة','Image credit','Beeldcredit'])),el('small',ph.artist));if(ph.licenseUrl)credits.append(el('br'),anchor(ph.license,ph.licenseUrl));wrap.append(credits)}return wrap}
function personHref(x){return x.profile?path('/'+x.profile):path('/person-record.html?person='+encodeURIComponent(x.en))}
try{const r=await fetch('data/luxdot-2-people.json');if(!r.ok)throw Error(r.status);const data=await r.json();
if(mode==='record'){const who=new URLSearchParams(location.search).get('person'),x=[...data.philosophy,...data.civilization].find(p=>p.en===who);if(!x){host.textContent=t(['لم يتم العثور على الملف','Record not found','Dossier niet gevonden']);return}if(x.profile){location.replace(personHref(x));return}host.append(el('h1',name(x)),photo(x),el('p',(x.group||[])[idx]||''),el('p',t(['مدخل فهرسي أولي؛ البحث الموسع والتوثيق لم يكتمل بعد.','Initial catalogue entry; extended research and verification are pending.','Eerste catalogusvermelding; uitgebreid onderzoek en verificatie volgen.'])),anchor(t(['صفحة مرجعية للاستقصاء','Reference for investigation','Referentie voor onderzoek']),'https://en.wikipedia.org/wiki/'+encodeURIComponent((x.photo?.title||x.en).replaceAll(' ','_'))),el('p'),anchor(t(['العودة إلى مجرة الفلسفة','Back to Philosophy Galaxy','Terug naar de filosofiemelkweg']),path('/philosophy-atlas.html#lx2-philosophers')));return}
let people=data[mode];if(!people)return;
const heading=el('h2',mode==='philosophy'?t(['خراطيش الفلاسفة والمفكرين','Philosophers & thinkers','Filosofen en denkers']):t(['الشخصيات الحضارية','Civilizational figures','Beschavingsfiguren']));
const intro=el('p',t(['صور مرجعية من ويكيميديا؛ قد تكون تمثيلاً فنياً لا صورة معاصرة. انقر على الاسم لفتح الملف.','Wikimedia reference images may be artistic depictions rather than contemporary portraits. Select a name to open the record.','Wikimedia-referentiebeelden kunnen artistieke voorstellingen zijn. Selecteer een naam om het dossier te openen.']));
const filters=el('div');filters.className='lx2-filters';const search=el('input');search.type='search';search.placeholder=t(['ابحث باسم الشخصية','Search for a person','Zoek een persoon']);search.setAttribute('aria-label',search.placeholder);
const select=el('select');select.setAttribute('aria-label',t(['التصنيف','Category','Categorie']));let opt=el('option',t(['الكل','All','Alle']));opt.value='';select.append(opt);
let classes=new Map();if(mode==='philosophy'){people.forEach(x=>classes.set(x.group[0],x.group[idx]));}else{people.forEach(x=>x.domains.forEach(d=>classes.set(d,d)));}
const domains=mode==='civilization'?{
'الأحياء والتطور والبيئة':['Biology, evolution & environment','Biologie, evolutie en milieu'],
'الأدب والشعر والسرد':['Literature, poetry & narrative','Literatuur, poëzie en verhaal'],
'الاجتماع والاقتصاد والنفس':['Society, economics & psychology','Samenleving, economie en psychologie'],
'الحوسبة والمعلومات والذكاء الاصطناعي':['Computing, information & AI','Computing, informatie en AI'],
'الرياضيات والمنطق':['Mathematics & logic','Wiskunde en logica'],
'الطب والتشريح والأعصاب':['Medicine, anatomy & neuroscience','Geneeskunde, anatomie en neurowetenschap'],
'العمارة والعمران':['Architecture & urbanism','Architectuur en stedenbouw'],
'الفلسفة والمنهج والعلوم الإنسانية':['Philosophy, method & humanities','Filosofie, methode en geesteswetenschappen'],
'الفلسفة والمنهج والمدارس الفلسفية':['Philosophy & schools of thought','Filosofie en denkscholen'],
'الفلك والكون':['Astronomy & cosmos','Astronomie en kosmos'],
'الفنون البصرية والتصميم':['Visual arts & design','Beeldende kunst en ontwerp'],
'الفيزياء والطاقة':['Physics & energy','Natuurkunde en energie'],
'الكيمياء والمواد':['Chemistry & materials','Scheikunde en materialen'],
'اللغة واللسانيات والكتابة':['Language, linguistics & writing','Taal, taalkunde en schrift'],
'الموسيقى والتأليف والأداء':['Music, composition & performance','Muziek, compositie en uitvoering'],
'الهندسة والاختراع':['Engineering & invention','Techniek en uitvinding']}: {};
const dname=d=>idx===0?d:domains[d]?.[idx-1]||d;
classes.forEach((v,k)=>{let o=el('option',mode==='civilization'?dname(k):v);o.value=k;select.append(o)});
filters.append(search,select);const status=el('p');status.setAttribute('aria-live','polite');const grid=el('div');grid.className='lx2-people-grid';host.append(heading,intro,filters,status,grid);
function render(){const q=search.value.trim().toLowerCase(),cat=select.value;let rows=people.filter(x=>(!cat||(mode==='philosophy'?x.group[0]===cat:x.domains.includes(cat)))&&(!q||[x.en,x.ar,x.impact].join(' ').toLowerCase().includes(q)));status.textContent=rows.length+' / '+people.length;grid.replaceChildren();let batch=document.createDocumentFragment();for(const x of rows){let a=el('article');a.className='lx2-person-card';let h=el('h3');h.append(anchor(name(x),personHref(x)));a.append(photo(x),h);if(idx===0)a.append(el('small',x.en));if(mode==='philosophy')a.append(el('small',x.group[idx]));else a.append(el('small',x.domains.map(dname).join(' · ')));if(x.impact&&idx===0)a.append(el('p',x.impact));batch.append(a)}grid.append(batch)}
search.oninput=render;select.onchange=render;render();
}catch(e){host.textContent=t(['تعذر تحميل الفهرس الجديد.','New catalogue could not load.','Nieuwe catalogus kon niet laden.']);console.error(e)}
})();
