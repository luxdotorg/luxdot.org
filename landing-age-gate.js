(()=>{'use strict';
const slider=document.getElementById('ageSelect'),language=document.getElementById('languageSelect'),label=document.getElementById('ageLabel'),languageLabel=document.getElementById('languageLabel'),note=document.getElementById('agePrivacy'),output=document.getElementById('ageValue'),route=document.getElementById('ageRoute');if(!slider)return;
const copy={
 ar:['اختر لغتك','اختر فئتك العمرية','فضاء الأطفال','الموقع الكامل','نستخدم الفئة لتوجيهك فقط، ولا نطلب تاريخ الميلاد.'],
 en:['Choose your language','Choose your age group','Kids space','Full site','Used only to choose the entry path; no date of birth requested.'],
 nl:['Kies je taal','Kies je leeftijdsgroep','Kinderruimte','Volledige site','Alleen voor de toegangsroute; we vragen geen geboortedatum.'],
 de:['Sprache wählen','Altersgruppe wählen','Kinderbereich','Vollständige Website','Nur für den Zugangsweg; kein Geburtsdatum erforderlich.'],
 fr:['Choisissez votre langue','Choisissez votre tranche d’âge','Espace enfants','Site complet','Uniquement pour choisir l’accès ; aucune date de naissance demandée.'],
 es:['Elige tu idioma','Elige tu grupo de edad','Espacio infantil','Sitio completo','Solo para elegir el acceso; no se solicita la fecha de nacimiento.'],
 tr:['Dilinizi seçin','Yaş grubunuzu seçin','Çocuk alanı','Tam site','Yalnızca giriş yolu için; doğum tarihi istenmez.'],
 uk:['Оберіть мову','Оберіть вікову групу','Дитячий простір','Повний сайт','Лише для вибору входу; дата народження не потрібна.'],
 pl:['Wybierz język','Wybierz grupę wiekową','Strefa dzieci','Pełna witryna','Tylko do wyboru ścieżki wejścia; bez daty urodzenia.'],
 he:['בחרו שפה','בחרו קבוצת גיל','מרחב ילדים','האתר המלא','לבחירת מסלול הכניסה בלבד; אין צורך בתאריך לידה.'],
 id:['Pilih bahasa','Pilih kelompok usia','Ruang anak','Situs lengkap','Hanya untuk memilih jalur masuk; tanggal lahir tidak diminta.'],
 jv:['Pilih basa','Pilih golongan umur','Ruang bocah','Situs lengkap','Mung kanggo milih dalan mlebu; ora njaluk tanggal lair.'],
 fa:['زبان خود را انتخاب کنید','گروه سنی خود را انتخاب کنید','فضای کودکان','وب‌سایت کامل','فقط برای انتخاب مسیر ورود؛ تاریخ تولد درخواست نمی‌شود.'],
 hi:['अपनी भाषा चुनें','अपना आयु वर्ग चुनें','बच्चों का स्थान','पूरा साइट','केवल प्रवेश मार्ग चुनने के लिए; जन्म तिथि आवश्यक नहीं है।'],
 zh:['选择您的语言','选择年龄段','儿童专区','完整网站','仅用于选择入口，无需出生日期。'],
 pt:['Escolha o seu idioma','Escolha a sua faixa etária','Espaço infantil','Site completo','Apenas para escolher o acesso; não pedimos a data de nascimento.'],
 sw:['Chagua lugha yako','Chagua kundi la umri','Nafasi ya watoto','Tovuti kamili','Kwa kuchagua njia ya kuingia tu; tarehe ya kuzaliwa haiombwi.'],
 ku:['Zimanê xwe hilbijêre','Koma temenê xwe hilbijêre','Qada zarokan','Malpera tije','Tenê ji bo hilbijartina rêya têketinê; dîroka jidayikbûnê nayê xwestin.']
};
window.LuxDotAgeLocales={packs:copy};
const bands=['0–13','14–17','18–64','65+'];
let initial=2;try{const saved=sessionStorage.getItem('luxdot.ageBand');if(saved!==null&&/^[0-3]$/.test(saved))initial=Number(saved);else if(localStorage.getItem('luxdot.agePath')==='kids')initial=0}catch{}
slider.value=String(initial);
const path=()=>Number(slider.value)===0?'kids':'full';
function paint(){const c=copy[language?.value]||copy[document.documentElement.lang]||copy.en,i=Math.max(0,Math.min(3,Number(slider.value)||0)),mode=path();label.textContent=c[1];if(languageLabel)languageLabel.textContent=c[0];note.textContent=c[4];output.textContent=bands[i];route.textContent=mode==='kids'?c[2]:c[3];slider.setAttribute('aria-valuetext',bands[i]+' · '+route.textContent);slider.style.setProperty('--age-progress',(i/3*100)+'%');slider.closest('.agepick').dataset.path=mode;document.querySelectorAll('.age-ticks span').forEach((e,n)=>e.classList.toggle('selected',n===i));}
function store(){try{sessionStorage.setItem('luxdot.ageBand',slider.value);localStorage.setItem('luxdot.agePath',path())}catch{}}
slider.addEventListener('input',()=>{paint();store()});slider.addEventListener('change',()=>{paint();store()});language?.addEventListener('change',paint);document.addEventListener('luxlang',()=>setTimeout(paint,0));window.LuxDotAgeGate={getPath:path};store();paint();
})();
