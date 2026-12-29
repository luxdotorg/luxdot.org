(()=>{'use strict';
if(window.LuxLang?.foundationVersion==='LX-QA-LANG-001')return;
const CORE_URL=(()=>{const s=document.currentScript;return new URL(s&&s.src?s.src:'language-core.js',location.href)})();
const SUP=['ar','en','nl','de','fr','es','tr','uk','pl','he','fa','hi','id','zh','pt','sw','ku','jv'];
const DEFAULT='ar'; // Arabic remains the source-language fallback for untranslated content.
function browserLang(){const core=SUP;const list=Array.isArray(navigator.languages)&&navigator.languages.length?navigator.languages:[navigator.language];for(const raw of list){const l=String(raw||'').toLowerCase().split(/[-_]/)[0];if(core.includes(l))return l}return 'en'}
function isLanding(){return /^\/(?:index(?:\.html)?)?$/.test(location.pathname)}
function preferred(){try{const l=localStorage.getItem('luxdot.lang');return localStorage.getItem('luxdot.lang.explicit')==='1'&&SUP.includes(l)?l:null}catch{return null}}
function resolveLang(){return query()||preferred()||(isLanding()?browserLang():saved()||browserLang())}
const DIR={ar:'rtl',en:'ltr',nl:'ltr',de:'ltr',fr:'ltr',es:'ltr',tr:'ltr',uk:'ltr',pl:'ltr',he:'rtl',fa:'rtl',hi:'ltr',id:'ltr',zh:'ltr',pt:'ltr',sw:'ltr',ku:'ltr',jv:'ltr'};
const NAME={ar:'العربية',en:'English',nl:'Nederlands',de:'Deutsch',fr:'Français',es:'Español',tr:'Türkçe',uk:'Українська',pl:'Polski',he:'עברית',fa:'فارسی',hi:'हिन्दी',id:'Bahasa Indonesia',zh:'中文',pt:'Português',sw:'Kiswahili',ku:'Kurdî · Kurmancî',jv:'Basa Jawa'};
const TIER={ar:'core',en:'core',nl:'core',de:'core',fr:'core',es:'core',tr:'core',uk:'core',pl:'core',he:'core',fa:'beta',hi:'beta',id:'beta',zh:'beta',pt:'beta',sw:'beta',ku:'beta',jv:'beta'};
const GROUPS=[{label:'لغة LuxDot الأصلية · LuxDot master',items:['ar']},{label:'عالمي · Global',items:['en','es','fr','pt']},{label:'من حولنا · Around us',items:['nl','de','pl','uk','tr']},{label:'الشرق والبحر المتوسط · East & Mediterranean',items:['he','fa','ku']},{label:'آسيا · Asia',items:['hi','zh','id','jv']},{label:'أفريقيا · Africa',items:['sw']}];
function rootPrefix(){return new URL('./',CORE_URL).href}
const BRAND=Object.fromEntries(SUP.map(x=>[x,'LuxDot']));
const NAV={ar:{home:'الرئيسية',library:'المكتبة',faith:'التقاليد والأديان',nusantara:'نوسانتارا',memory:'الذاكرة',research:'الأبحاث الحيّة',media:'ميديا / أخبار',projects:'المشاريع'},en:{home:'Home',library:'Library',faith:'Faith & Wisdom',nusantara:'Nusantara',memory:'Memory',research:'Live Research',media:'Media / News',projects:'Projects'},nl:{home:'Home',library:'Bibliotheek',faith:'Geloof & wijsheid',nusantara:'Nusantara',memory:'Geheugen',research:'Levend onderzoek',media:'Media / Nieuws',projects:'Projecten'},de:{home:'Start',library:'Bibliothek',faith:'Glaube & Weisheit',nusantara:'Nusantara',memory:'Erinnerung',research:'Live-Forschung',media:'Medien / Nachrichten',projects:'Projekte'},fr:{home:'Accueil',library:'Bibliothèque',faith:'Foi & sagesse',nusantara:'Nusantara',memory:'Mémoire',research:'Recherche vivante',media:'Médias / Actualités',projects:'Projets'},es:{home:'Inicio',library:'Biblioteca',faith:'Fe y sabiduría',nusantara:'Nusantara',memory:'Memoria',research:'Investigación viva',media:'Medios / Noticias',projects:'Proyectos'},tr:{home:'Ana sayfa',library:'Kütüphane',faith:'İnanç & Bilgelik',nusantara:'Nusantara',memory:'Hafıza',research:'Canlı Araştırma',media:'Medya / Haberler',projects:'Projeler'},uk:{home:'Головна',library:'Бібліотека',faith:'Віра і мудрість',nusantara:'Нусантара',memory:'Пам’ять',research:'Живі дослідження',media:'Медіа / Новини',projects:'Проєкти'},pl:{home:'Strona główna',library:'Biblioteka',faith:'Wiara i mądrość',nusantara:'Nusantara',memory:'Pamięć',research:'Żywe badania',media:'Media / Wiadomości',projects:'Projekty'},he:{home:'ראשי',library:'ספרייה',faith:'אמונה וחכמה',nusantara:'נוסנטרה',memory:'זיכרון',research:'מחקר חי',media:'מדיה / חדשות',projects:'פרויקטים'},fa:{home:'خانه',library:'کتابخانه',faith:'ایمان و حکمت',nusantara:'نوسانتارا',memory:'حافظه',research:'پژوهش زنده',media:'رسانه / اخبار',projects:'پروژه‌ها'},hi:{home:'मुखपृष्ठ',library:'पुस्तकालय',faith:'आस्था और ज्ञान',nusantara:'नुसंतारा',memory:'स्मृति',research:'जीवंत शोध',media:'मीडिया / समाचार',projects:'परियोजनाएँ'},id:{home:'Beranda',library:'Perpustakaan',faith:'Iman & Kebijaksanaan',nusantara:'Nusantara',memory:'Memori',research:'Riset Hidup',media:'Media / Berita',projects:'Proyek'},zh:{home:'首页',library:'图书馆',faith:'信仰与智慧',nusantara:'努山塔拉',memory:'记忆',research:'动态研究',media:'媒体 / 新闻',projects:'项目'},pt:{home:'Início',library:'Biblioteca',faith:'Fé e sabedoria',nusantara:'Nusantara',memory:'Memória',research:'Pesquisa viva',media:'Mídia / Notícias',projects:'Projetos'},sw:{home:'Mwanzo',library:'Maktaba',faith:'Imani na hekima',nusantara:'Nusantara',memory:'Kumbukumbu',research:'Utafiti hai',media:'Vyombo / Habari',projects:'Miradi'},ku:{home:'Destpêk',library:'Pirtûkxane',faith:'Bawerî û zanîn',nusantara:'Nusantara',memory:'Bîranîn',research:'Lêkolîna zindî',media:'Medya / Nûçe',projects:'Projeyên'},jv:{home:'Ngarep',library:'Pustaka',faith:'Iman & Kawicaksanan',nusantara:'Nusantara',memory:'Pangeling',research:'Panaliten Urip',media:'Media / Pawarta',projects:'Proyèk'}};
const NAV_EXTRA={
  "ar": {
    "media": "المرصد",
    "projects": "المشاريع والأنظمة",
    "hypotheses": "فرضيات لوكسدوت",
    "calendar": "الرزنامة العالمية",
    "help": "مساعدة / تعريف",
    "inquiry": "استعلام / اعتراض",
    "search": "البحث",
    "pulse": "نبض نقطة نور",
    "radio": "📻 إذاعة نقطة نور",
    "tv": "● نقطة نور المرئية"
  },
  "en": {
    "media": "Observatory",
    "projects": "Projects & Systems",
    "hypotheses": "LuxDot Hypotheses",
    "calendar": "Global Calendar",
    "help": "Help / About",
    "inquiry": "Inquiry / Challenge",
    "search": "Search",
    "pulse": "LuxDot Pulse",
    "radio": "📻 LuxDot Radio",
    "tv": "● LuxDot TV"
  },
  "nl": {
    "media": "Observatorium",
    "projects": "Projecten & Systemen",
    "hypotheses": "LuxDot-hypothesen",
    "calendar": "Wereldkalender",
    "help": "Hulp / uitleg",
    "inquiry": "Vraag / bezwaar",
    "search": "Zoeken",
    "pulse": "LuxDot Pulse",
    "radio": "📻 LuxDot Radio",
    "tv": "● LuxDot TV"
  },
  "de": {
    "media": "Observatorium",
    "projects": "Projekte & Systeme",
    "hypotheses": "LuxDot-Hypothesen",
    "calendar": "Weltkalender",
    "help": "Hilfe / Über uns",
    "inquiry": "Anfrage / Einwand",
    "search": "Suche",
    "pulse": "LuxDot-Puls",
    "radio": "📻 LuxDot Radio",
    "tv": "● LuxDot TV"
  },
  "fr": {
    "media": "Observatoire",
    "projects": "Projets et systèmes",
    "hypotheses": "Hypothèses LuxDot",
    "calendar": "Calendrier mondial",
    "help": "Aide / À propos",
    "inquiry": "Question / Contestation",
    "search": "Recherche",
    "pulse": "Pouls LuxDot",
    "radio": "📻 Radio LuxDot",
    "tv": "● LuxDot TV"
  },
  "es": {
    "media": "Observatorio",
    "projects": "Proyectos y sistemas",
    "hypotheses": "Hipótesis LuxDot",
    "calendar": "Calendario mundial",
    "help": "Ayuda / Acerca de",
    "inquiry": "Consulta / Objeción",
    "search": "Buscar",
    "pulse": "Pulso LuxDot",
    "radio": "📻 Radio LuxDot",
    "tv": "● LuxDot TV"
  },
  "tr": {
    "media": "Gözlemevi",
    "projects": "Projeler ve sistemler",
    "hypotheses": "LuxDot hipotezleri",
    "calendar": "Dünya takvimi",
    "help": "Yardım / Hakkında",
    "inquiry": "Soru / İtiraz",
    "search": "Ara",
    "pulse": "LuxDot Nabzı",
    "radio": "📻 LuxDot Radyo",
    "tv": "● LuxDot TV"
  },
  "uk": {
    "media": "Обсерваторія",
    "projects": "Проєкти й системи",
    "hypotheses": "Гіпотези LuxDot",
    "calendar": "Світовий календар",
    "help": "Допомога / Про нас",
    "inquiry": "Запит / Заперечення",
    "search": "Пошук",
    "pulse": "Пульс LuxDot",
    "radio": "📻 Радіо LuxDot",
    "tv": "● LuxDot TV"
  },
  "pl": {
    "media": "Obserwatorium",
    "projects": "Projekty i systemy",
    "hypotheses": "Hipotezy LuxDot",
    "calendar": "Kalendarz światowy",
    "help": "Pomoc / O nas",
    "inquiry": "Pytanie / Sprzeciw",
    "search": "Szukaj",
    "pulse": "Puls LuxDot",
    "radio": "📻 Radio LuxDot",
    "tv": "● LuxDot TV"
  },
  "he": {
    "media": "מצפה",
    "projects": "פרויקטים ומערכות",
    "hypotheses": "השערות LuxDot",
    "calendar": "לוח שנה עולמי",
    "help": "עזרה / אודות",
    "inquiry": "בירור / השגה",
    "search": "חיפוש",
    "pulse": "דופק LuxDot",
    "radio": "📻 רדיו LuxDot",
    "tv": "● LuxDot TV"
  },
  "fa": {
    "media": "رصدخانه",
    "projects": "پروژه‌ها و سامانه‌ها",
    "hypotheses": "فرضیه‌های LuxDot",
    "calendar": "گاه‌شمار جهانی",
    "help": "راهنما / درباره",
    "inquiry": "پرسش / اعتراض",
    "search": "جستجو",
    "pulse": "نبض LuxDot",
    "radio": "📻 رادیو LuxDot",
    "tv": "● LuxDot TV"
  },
  "hi": {
    "media": "वेधशाला",
    "projects": "परियोजनाएँ और प्रणालियाँ",
    "hypotheses": "LuxDot परिकल्पनाएँ",
    "calendar": "विश्व कैलेंडर",
    "help": "सहायता / परिचय",
    "inquiry": "प्रश्न / आपत्ति",
    "search": "खोजें",
    "pulse": "LuxDot की धड़कन",
    "radio": "📻 LuxDot रेडियो",
    "tv": "● LuxDot TV"
  },
  "id": {
    "media": "Observatorium",
    "projects": "Proyek dan sistem",
    "hypotheses": "Hipotesis LuxDot",
    "calendar": "Kalender dunia",
    "help": "Bantuan / Tentang",
    "inquiry": "Pertanyaan / Sanggahan",
    "search": "Cari",
    "pulse": "Denyut LuxDot",
    "radio": "📻 Radio LuxDot",
    "tv": "● LuxDot TV"
  },
  "zh": {
    "media": "观察站",
    "projects": "项目与系统",
    "hypotheses": "LuxDot 假说",
    "calendar": "全球日历",
    "help": "帮助 / 关于",
    "inquiry": "询问 / 异议",
    "search": "搜索",
    "pulse": "LuxDot 脉动",
    "radio": "📻 LuxDot 广播",
    "tv": "● LuxDot TV"
  },
  "pt": {
    "media": "Observatório",
    "projects": "Projetos e sistemas",
    "hypotheses": "Hipóteses LuxDot",
    "calendar": "Calendário mundial",
    "help": "Ajuda / Sobre",
    "inquiry": "Consulta / Contestação",
    "search": "Pesquisar",
    "pulse": "Pulso LuxDot",
    "radio": "📻 Rádio LuxDot",
    "tv": "● LuxDot TV"
  },
  "sw": {
    "media": "Kituo cha uchunguzi",
    "projects": "Miradi na mifumo",
    "hypotheses": "Dhana za LuxDot",
    "calendar": "Kalenda ya dunia",
    "help": "Msaada / Kuhusu",
    "inquiry": "Swali / Pingamizi",
    "search": "Tafuta",
    "pulse": "Mapigo ya LuxDot",
    "radio": "📻 Redio LuxDot",
    "tv": "● LuxDot TV"
  },
  "ku": {
    "media": "Çavdêrgeh",
    "projects": "Projeyên û pergalên",
    "hypotheses": "Hîpotezên LuxDot",
    "calendar": "Salnameya cîhanê",
    "help": "Alîkarî / Derbarê",
    "inquiry": "Pirs / Îtîraz",
    "search": "Lêgerîn",
    "pulse": "Nabza LuxDot",
    "radio": "📻 Radyoya LuxDot",
    "tv": "● LuxDot TV"
  },
  "jv": {
    "media": "Observatorium",
    "projects": "Proyèk lan sistem",
    "hypotheses": "Hipotesis LuxDot",
    "calendar": "Tanggalan donya",
    "help": "Pitulung / Babagan",
    "inquiry": "Pitakon / Bantahan",
    "search": "Goleki",
    "pulse": "Denyut LuxDot",
    "radio": "📻 Radio LuxDot",
    "tv": "● LuxDot TV"
  }
};
for(const l of SUP)Object.assign(NAV[l],NAV_EXTRA[l]);
function ensureGlobalCss(){if(document.getElementById('lx-qa-lang-typography'))return;const el=document.createElement('link');el.id='lx-qa-lang-typography';el.rel='stylesheet';el.href=rootPrefix()+'luxdot-language-foundation.css?v=20261220lang1';document.head.append(el)}
function saved(){try{const s=localStorage.getItem('luxdot.lang');return SUP.includes(s)?s:null}catch{return null}}function query(){const q=new URLSearchParams(location.search).get('lang');return SUP.includes(q)?q:null}function current(){return SUP.includes(window.__LUX_LANG)?window.__LUX_LANG:resolveLang()}
function setDoc(l){document.documentElement.lang=l;document.documentElement.dir=DIR[l];document.documentElement.dataset.luxLang=l;document.documentElement.dataset.luxLangTier=TIER[l]||'beta';if(document.body){document.body.dataset.lang=l;document.body.classList.toggle('rtl-core',DIR[l]==='rtl');SUP.forEach(x=>document.body.classList.toggle('lang-'+x,x===l))}}
function set(l,mark=true){if(!SUP.includes(l))l=DEFAULT;window.__LUX_LANG=l;if(mark)try{localStorage.setItem('luxdot.lang',l);localStorage.setItem('luxdot.lang.explicit','1')}catch{};setDoc(l);document.dispatchEvent(new CustomEvent('luxlang',{detail:{lang:l}}));window.dispatchEvent(new CustomEvent('luxdot-language',{detail:{lang:l}}))}
function navigate(l){if(!SUP.includes(l))l=DEFAULT;try{localStorage.setItem('luxdot.lang',l);localStorage.setItem('luxdot.lang.explicit','1')}catch{};const u=new URL(location.href);u.searchParams.set('lang',l);location.assign(u.pathname+u.search+u.hash)}function bootstrap(){ensureGlobalCss();const l=resolveLang();window.__LUX_LANG=l;try{localStorage.setItem('luxdot.lang',l)}catch{};setDoc(l)}
function selectorMarkup(){if(isLanding())return [...SUP.filter(x=>TIER[x]==='core'),...SUP.filter(x=>TIER[x]==='beta')].map(x=>`<option value="${x}">${NAME[x]}${TIER[x]==='beta'?' · Beta':''}</option>`).join('');return GROUPS.map(g=>`<optgroup label="${g.label}">${g.items.map(x=>`<option value="${x}">${NAME[x]}${TIER[x]==='beta'?' · Beta':''}</option>`).join('')}</optgroup>`).join('')}
function selectors(){const l=current();document.querySelectorAll('[data-lang-select],select.lang-select,select.lang').forEach(s=>{if(s.tagName!=='SELECT'||s.hasAttribute('data-lux-native-language'))return;s.innerHTML=selectorMarkup();s.value=l;if(!s.dataset.coreLangBound){s.dataset.coreLangBound='1';s.addEventListener('change',e=>{e.stopImmediatePropagation();navigate(e.target.value)})}})}
function common(){const l=current(),n=NAV[l]||NAV.en;document.querySelectorAll('[data-lux-brand],header .logo,.top .logo').forEach(e=>e.textContent=BRAND[l]);document.querySelectorAll('header a[href],header nav a[href]').forEach(a=>{const f=(a.getAttribute('href')||'').split('/').pop().split('?')[0].split('#')[0],k={'home.html':'home','library.html':'library','faith.html':'faith','nusantara.html':'nusantara','memory.html':'memory','research.html':'research','media.html':'media','projects.html':'projects'}[f];if(k&&!a.closest('.lux-header-43108')&&!a.hasAttribute('data-preserve-label'))a.textContent=n[k]})}
// LX28: keep the current interface language on all internal navigational links,
 // including links inserted later by search, maps and research modules.
function routeHref(raw,l=current(),base=location.href){
 if(!raw||raw.startsWith('#')||/^(?:mailto:|tel:|javascript:|data:|blob:)/i.test(raw))return null;
 let u;try{u=new URL(raw,base)}catch{return null}
 if(u.origin!==location.origin||!['http:','https:'].includes(u.protocol)||/^\/(?:api|assets|data|fonts|media-files)\//i.test(u.pathname)||!(/\.html$/i.test(u.pathname)||!u.pathname.split('/').filter(Boolean).pop()?.includes('.')))return null;
 if(!SUP.includes(l))return null;
 u.searchParams.set('lang',l);return u.pathname+u.search+u.hash;
}
function carryOne(a,l=current()){if(a.hasAttribute('download')||a.hasAttribute('data-lux-keep-lang')||a.hasAttribute('hreflang'))return;const raw=a.getAttribute('href'),next=routeHref(raw,l);if(next&&next!==raw)a.setAttribute('href',next)}
function carryLangLinks(){const l=current();document.querySelectorAll('a[href]').forEach(a=>carryOne(a,l))}
function carryInserted(nodes){for(const node of nodes){if(node.nodeType!==1)continue;if(node.matches('a[href]'))carryOne(node);node.querySelectorAll('a[href]').forEach(a=>carryOne(a))}}
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(a)carryOne(a)},true);
document.addEventListener('auxclick',e=>{const a=e.target.closest?.('a[href]');if(a)carryOne(a)},true);
document.addEventListener('luxlang',carryLangLinks);
function locales(){const l=current(),groups=new Map();document.querySelectorAll('[data-locale]').forEach(b=>{if(!SUP.includes(b.dataset.locale))return;const parent=b.parentElement;if(!groups.has(parent))groups.set(parent,[]);groups.get(parent).push(b)});for(const blocks of groups.values()){const choice=blocks.some(b=>b.dataset.locale===l)?l:blocks.some(b=>b.dataset.locale===DEFAULT)?DEFAULT:blocks[0].dataset.locale;blocks.forEach(b=>{b.hidden=b.dataset.locale!==choice});}}
function healSelectors(){document.querySelectorAll('[data-lang-select],select.lang-select,select.lang').forEach(s=>{if(s.tagName!=='SELECT'||s.hasAttribute('data-lux-native-language'))return;const vals=[...s.options].map(o=>o.value);if(SUP.some(x=>!vals.includes(x))){const l=current();s.innerHTML=selectorMarkup();s.value=l}})}function init(){ensureGlobalCss();setDoc(current());selectors();common();locales();carryLangLinks();healSelectors();document.body?.classList.add('lux-lang-ready')}
const UI_PACKS={"ar":["نبض نقطة نور","الآن: الإذاعة والبحث والإنسان والذاكرة والعالم","الفرضيات الكبرى","نماذج تفسيرية عند الاختبار: أدلتها واعتراضاتها وتفنيدها","مجرة الأطفال","أغانٍ · رسوم متحركة · أخلاق ومشاعر · اكتشاف · قصص","دليل الطيف المعرفي","اعترض · صحّح","صحّح لوكسدوت","الصلاة القادمة","إذاعة نقطة نور من شام","افتح الإذاعة","من شام إلى العالم","الفجر","الظهر","العصر","المغرب","العشاء"],"en":["LuxDot Pulse","Now: radio, research, humanity, memory and the world","Major hypotheses","Explanatory models under test: evidence, objections and refutation","Kids Galaxy","Songs · cartoons · values and feelings · discovery · stories","Knowledge Spectrum guide","Challenge · Correct","Correct LuxDot","Next prayer","LuxDot Radio from Chaam","Open radio","From Chaam to the world","Fajr","Dhuhr","Asr","Maghrib","Isha"],"nl":["LuxDot-puls","Nu: radio, onderzoek, mens, geheugen en wereld","Grote hypothesen","Verklaringsmodellen onder toetsing: bewijs, bezwaren en weerlegging","Kinderstelsel","Liedjes · tekenfilms · waarden en gevoelens · ontdekking · verhalen","Gids kennisspectrum","Betwist · corrigeer","Corrigeer LuxDot","Volgend gebed","LuxDot-radio uit Chaam","Open radio","Vanuit Chaam naar de wereld","Fajr","Dhuhr","Asr","Maghrib","Isha"],"de":["LuxDot-Puls","Jetzt: Radio, Forschung, Mensch, Erinnerung und Welt","Große Hypothesen","Erklärungsmodelle auf dem Prüfstand: Belege, Einwände und Widerlegung","Kindergalaxie","Lieder · Zeichentrick · Werte und Gefühle · Entdecken · Geschichten","Leitfaden zum Wissensspektrum","Hinterfragen · korrigieren","LuxDot korrigieren","Nächstes Gebet","LuxDot-Radio aus Chaam","Radio öffnen","Von Chaam in die Welt","Fadschr","Dhuhr","Asr","Maghrib","Ischa"],"fr":["Pouls de LuxDot","Maintenant : radio, recherche, humanité, mémoire et monde","Grandes hypothèses","Modèles explicatifs à l’épreuve : preuves, objections et réfutation","Galaxie des enfants","Chansons · dessins animés · valeurs et émotions · découvertes · histoires","Guide du spectre des connaissances","Contester · corriger","Corriger LuxDot","Prochaine prière","Radio LuxDot de Chaam","Ouvrir la radio","De Chaam vers le monde","Fajr","Dhuhr","Asr","Maghrib","Icha"],"es":["Pulso de LuxDot","Ahora: radio, investigación, humanidad, memoria y mundo","Grandes hipótesis","Modelos explicativos a prueba: evidencias, objeciones y refutación","Galaxia infantil","Canciones · dibujos animados · valores y emociones · descubrimientos · cuentos","Guía del espectro del conocimiento","Cuestionar · corregir","Corregir LuxDot","Próxima oración","Radio LuxDot desde Chaam","Abrir radio","De Chaam al mundo","Fáyr","Dhuhr","Asr","Maghrib","Isha"],"tr":["LuxDot nabzı","Şimdi: radyo, araştırma, insanlık, hafıza ve dünya","Büyük hipotezler","Sınanan açıklama modelleri: kanıtlar, itirazlar ve çürütme","Çocuk galaksisi","Şarkılar · çizgi filmler · değerler ve duygular · keşif · hikâyeler","Bilgi spektrumu rehberi","Sorgula · düzelt","LuxDot’u düzelt","Sonraki namaz","Chaam’dan LuxDot radyosu","Radyoyu aç","Chaam’dan dünyaya","Sabah","Öğle","İkindi","Akşam","Yatsı"],"uk":["Пульс LuxDot","Зараз: радіо, дослідження, людина, пам’ять і світ","Великі гіпотези","Пояснювальні моделі на перевірці: докази, заперечення і спростування","Дитяча галактика","Пісні · мультфільми · цінності й емоції · відкриття · історії","Путівник спектром знань","Оскаржити · виправити","Виправити LuxDot","Наступна молитва","Радіо LuxDot із Шама","Відкрити радіо","З Шама до світу","Фаджр","Зугр","Аср","Магриб","Іша"],"pl":["Puls LuxDot","Teraz: radio, badania, człowiek, pamięć i świat","Wielkie hipotezy","Modele wyjaśniające w fazie sprawdzania: dowody, zastrzeżenia i obalenie","Galaktyka dzieci","Piosenki · kreskówki · wartości i uczucia · odkrycia · opowieści","Przewodnik po spektrum wiedzy","Zakwestionuj · popraw","Popraw LuxDot","Następna modlitwa","Radio LuxDot z Chaam","Otwórz radio","Z Chaam w świat","Fadżr","Zuhr","Asr","Maghrib","Isza"],"he":["דופק LuxDot","עכשיו: רדיו, מחקר, אנושות, זיכרון והעולם","השערות מרכזיות","מודלים הסבריים בבדיקה: ראיות, התנגדויות והפרכה","גלקסיית הילדים","שירים · סרטים מצוירים · ערכים ורגשות · גילוי · סיפורים","מדריך ספקטרום הידע","השגה · תיקון","תיקון LuxDot","התפילה הבאה","רדיו LuxDot משאם","פתיחת הרדיו","משאם אל העולם","פג׳ר","דוהר","עצר","מגרב","עשאא"],"fa":["نبض لوکس‌دات","اکنون: رادیو، پژوهش، انسان، حافظه و جهان","فرضیه‌های بزرگ","الگوهای توضیحی در حال آزمون: شواهد، اعتراض‌ها و ابطال","کهکشان کودکان","آواز · پویانمایی · ارزش‌ها و احساسات · کشف · داستان","راهنمای طیف دانش","نقد · اصلاح","اصلاح لوکس‌دات","نماز بعدی","رادیو لوکس‌دات از شام","باز کردن رادیو","از شام تا جهان","صبح","ظهر","عصر","مغرب","عشا"],"hi":["लक्सडॉट की धड़कन","अभी: रेडियो, शोध, मानवता, स्मृति और विश्व","प्रमुख परिकल्पनाएँ","परीक्षणाधीन व्याख्यात्मक मॉडल: प्रमाण, आपत्तियाँ और खंडन","बच्चों की आकाशगंगा","गीत · कार्टून · मूल्य और भावनाएँ · खोज · कहानियाँ","ज्ञान स्पेक्ट्रम मार्गदर्शिका","प्रश्न करें · सुधारें","लक्सडॉट सुधारें","अगली नमाज़","शाम से लक्सडॉट रेडियो","रेडियो खोलें","शाम से दुनिया तक","फ़ज्र","ज़ुहर","अस्र","मग़रिब","इशा"],"id":["Denyut LuxDot","Kini: radio, riset, manusia, memori dan dunia","Hipotesis utama","Model penjelasan yang diuji: bukti, sanggahan dan penyangkalan","Galaksi anak","Lagu · kartun · nilai dan perasaan · penemuan · cerita","Panduan spektrum pengetahuan","Sanggah · koreksi","Koreksi LuxDot","Salat berikutnya","Radio LuxDot dari Chaam","Buka radio","Dari Chaam ke dunia","Subuh","Zuhur","Asar","Magrib","Isya"],"zh":["LuxDot 脉搏","此刻：广播、研究、人类、记忆与世界","主要假说","待检验的解释模型：证据、异议和证伪","儿童星系","歌曲 · 动画 · 价值观与情感 · 探索 · 故事","知识光谱指南","质疑 · 纠正","纠正 LuxDot","下一次礼拜","来自 Chaam 的 LuxDot 广播","打开广播","从 Chaam 走向世界","晨礼","晌礼","晡礼","昏礼","宵礼"],"pt":["Pulso LuxDot","Agora: rádio, pesquisa, humanidade, memória e mundo","Grandes hipóteses","Modelos explicativos em teste: evidências, objeções e refutação","Galáxia infantil","Canções · desenhos animados · valores e emoções · descoberta · histórias","Guia do espectro do conhecimento","Questionar · corrigir","Corrigir LuxDot","Próxima oração","Rádio LuxDot de Chaam","Abrir rádio","De Chaam para o mundo","Fajr","Dhuhr","Asr","Maghrib","Isha"],"sw":["Mapigo ya LuxDot","Sasa: redio, utafiti, ubinadamu, kumbukumbu na dunia","Nadharia tete kuu","Miundo ya maelezo inayojaribiwa: ushahidi, pingamizi na ukanushaji","Galaksi ya watoto","Nyimbo · katuni · maadili na hisia · ugunduzi · hadithi","Mwongozo wa wigo wa maarifa","Hoji · sahihisha","Sahihisha LuxDot","Swala inayofuata","Redio LuxDot kutoka Chaam","Fungua redio","Kutoka Chaam hadi duniani","Alfajiri","Adhuhuri","Alasiri","Magharibi","Isha"],"ku":["Lêdana LuxDot","Niha: radyo, lêkolîn, mirov, bîranîn û cîhan","Hîpotezên mezin","Modelên ravekirinê di ceribandinê de: delîl, îtiraz û redkirin","Galaksiya zarokan","Stran · fîlmên kartonî · nirx û hest · keşf · çîrok","Rêbera spektroma zanînê","Pirs bike · rast bike","LuxDot rast bike","Nimêja pêş","Radyoya LuxDot ji Chaam","Radyoyê veke","Ji Chaam ji bo cîhanê","Beyanî","Nîvro","Eser","Êvar","Îşa"],"jv":["Denyut LuxDot","Saiki: radio, panaliten, manungsa, pangeling lan jagad","Hipotesis utama","Model panjelasan sing diuji: bukti, bantahan lan sanggahan","Galaksi bocah","Tembang · kartun · nilai lan pangrasa · panemuan · crita","Pandhuan spektrum kawruh","Takon · benerake","Benerake LuxDot","Salat sabanjure","Radio LuxDot saka Chaam","Bukak radio","Saka Chaam menyang jagad","Subuh","Zuhur","Asar","Magrib","Isya"]};
const DOMAIN_PACKS={"de":"Religion und Theologie|Archäologie|Geschichte|Demografie|Geografie|Sprachwissenschaft|Psychologie und Kognition|Genetik und Genealogie|Wissenschaft|Mathematik und Logik|Technologie und KI|Recht und Menschenrechte|Soziologie und Anthropologie|Natur und Umwelt|Medizin und Gesundheit|Kunst und Kultur|Literatur und Textwissenschaft|Philosophie|Wirtschaft|Politik und Geopolitik|Dokumentation und Archive|Astronomie und Kosmologie","fr":"Religion et théologie|Archéologie|Histoire|Démographie|Géographie|Linguistique|Psychologie et cognition|Génétique et généalogie|Sciences|Mathématiques et logique|Technologie et IA|Droit et droits humains|Sociologie et anthropologie|Nature et environnement|Médecine et santé|Arts et culture|Littérature et études textuelles|Philosophie|Économie|Politique et géopolitique|Documentation et archives|Astronomie et cosmologie","es":"Religión y teología|Arqueología|Historia|Demografía|Geografía|Lingüística|Psicología y cognición|Genética y genealogía|Ciencia|Matemáticas y lógica|Tecnología e IA|Derecho y derechos humanos|Sociología y antropología|Naturaleza y medio ambiente|Medicina y salud|Arte y cultura|Literatura y estudios textuales|Filosofía|Economía|Política y geopolítica|Documentación y archivos|Astronomía y cosmología","tr":"Din ve ilahiyat|Arkeoloji|Tarih|Demografi|Coğrafya|Dilbilim|Psikoloji ve biliş|Genetik ve soybilim|Bilim|Matematik ve mantık|Teknoloji ve yapay zekâ|Hukuk ve insan hakları|Sosyoloji ve antropoloji|Doğa ve çevre|Tıp ve sağlık|Sanat ve kültür|Edebiyat ve metin çalışmaları|Felsefe|Ekonomi|Siyaset ve jeopolitik|Belgeleme ve arşivler|Astronomi ve kozmoloji","uk":"Релігія і теологія|Археологія|Історія|Демографія|Географія|Лінгвістика|Психологія й пізнання|Генетика й генеалогія|Наука|Математика й логіка|Технології та ШІ|Право і права людини|Соціологія й антропологія|Природа і довкілля|Медицина і здоров’я|Мистецтво і культура|Література і текстологія|Філософія|Економіка|Політика і геополітика|Документація й архіви|Астрономія і космологія","pl":"Religia i teologia|Archeologia|Historia|Demografia|Geografia|Językoznawstwo|Psychologia i poznanie|Genetyka i genealogia|Nauka|Matematyka i logika|Technologia i SI|Prawo i prawa człowieka|Socjologia i antropologia|Przyroda i środowisko|Medycyna i zdrowie|Sztuka i kultura|Literatura i badania tekstów|Filozofia|Ekonomia|Polityka i geopolityka|Dokumentacja i archiwa|Astronomia i kosmologia","he":"דת ותאולוגיה|ארכאולוגיה|היסטוריה|דמוגרפיה|גאוגרפיה|בלשנות|פסיכולוגיה וקוגניציה|גנטיקה וגנאלוגיה|מדע|מתמטיקה ולוגיקה|טכנולוגיה ובינה מלאכותית|משפט וזכויות אדם|סוציולוגיה ואנתרופולוגיה|טבע וסביבה|רפואה ובריאות|אמנות ותרבות|ספרות וחקר טקסטים|פילוסופיה|כלכלה|פוליטיקה וגאופוליטיקה|תיעוד וארכיונים|אסטרונומיה וקוסמולוגיה","fa":"دین و الهیات|باستان‌شناسی|تاریخ|جمعیت‌شناسی|جغرافیا|زبان‌شناسی|روان‌شناسی و شناخت|ژنتیک و تبارشناسی|علوم|ریاضیات و منطق|فناوری و هوش مصنوعی|حقوق و حقوق بشر|جامعه‌شناسی و انسان‌شناسی|طبیعت و محیط زیست|پزشکی و سلامت|هنر و فرهنگ|ادبیات و مطالعات متنی|فلسفه|اقتصاد|سیاست و ژئوپلیتیک|مستندسازی و بایگانی|نجوم و کیهان‌شناسی","hi":"धर्म और धर्मशास्त्र|पुरातत्व|इतिहास|जनसांख्यिकी|भूगोल|भाषाविज्ञान|मनोविज्ञान और संज्ञान|आनुवंशिकी और वंशावली|विज्ञान|गणित और तर्क|प्रौद्योगिकी और कृत्रिम बुद्धिमत्ता|कानून और मानवाधिकार|समाजशास्त्र और मानवशास्त्र|प्रकृति और पर्यावरण|चिकित्सा और स्वास्थ्य|कला और संस्कृति|साहित्य और पाठ अध्ययन|दर्शन|अर्थशास्त्र|राजनीति और भू-राजनीति|दस्तावेज़ीकरण और अभिलेखागार|खगोल विज्ञान और ब्रह्मांड विज्ञान","id":"Agama dan teologi|Arkeologi|Sejarah|Demografi|Geografi|Linguistik|Psikologi dan kognisi|Genetika dan silsilah|Sains|Matematika dan logika|Teknologi dan AI|Hukum dan hak asasi manusia|Sosiologi dan antropologi|Alam dan lingkungan|Kedokteran dan kesehatan|Seni dan budaya|Sastra dan kajian teks|Filsafat|Ekonomi|Politik dan geopolitik|Dokumentasi dan arsip|Astronomi dan kosmologi","zh":"宗教与神学|考古学|历史|人口学|地理学|语言学|心理学与认知|遗传学与谱系|科学|数学与逻辑|技术与人工智能|法律与人权|社会学与人类学|自然与环境|医学与健康|艺术与文化|文学与文本研究|哲学|经济学|政治与地缘政治|文献记录与档案|天文学与宇宙学","pt":"Religião e teologia|Arqueologia|História|Demografia|Geografia|Linguística|Psicologia e cognição|Genética e genealogia|Ciência|Matemática e lógica|Tecnologia e IA|Direito e direitos humanos|Sociologia e antropologia|Natureza e ambiente|Medicina e saúde|Artes e cultura|Literatura e estudos textuais|Filosofia|Economia|Política e geopolítica|Documentação e arquivos|Astronomia e cosmologia","sw":"Dini na teolojia|Akiolojia|Historia|Demografia|Jiografia|Isimu|Saikolojia na utambuzi|Jenetiki na nasaba|Sayansi|Hisabati na mantiki|Teknolojia na akili unde|Sheria na haki za binadamu|Sosholojia na anthropolojia|Asili na mazingira|Tiba na afya|Sanaa na utamaduni|Fasihi na uchambuzi wa matini|Falsafa|Uchumi|Siasa na siasa za kijiografia|Nyaraka na kumbukumbu|Astronomia na kosmolojia","ku":"Ol û teolojî|Arkeolojî|Dîrok|Demografî|Erdnîgarî|Zimannasî|Derûnnasî û têgihiştin|Genetîk û neseb|Zanist|Matematîk û mantiq|Teknolojî û hişa çêkirî|Hiqûq û mafên mirovan|Civaknasî û antropolojî|Xweza û jîngeh|Pizîşkî û tenduristî|Huner û çand|Wêje û lêkolîna nivîsan|Felsefe|Aborî|Siyaset û jeopolîtîk|Belgekirin û arşîv|Astronomî û kozmolojî","jv":"Agama lan teologi|Arkeologi|Sajarah|Demografi|Geografi|Linguistik|Psikologi lan kognisi|Genetika lan silsilah|Ilmu|Matematika lan logika|Teknologi lan AI|Hukum lan hak asasi manungsa|Sosiologi lan antropologi|Alam lan lingkungan|Kedokteran lan kesehatan|Seni lan budaya|Sastra lan kajian teks|Filsafat|Ekonomi|Politik lan geopolitik|Dokumentasi lan arsip|Astronomi lan kosmologi"};
const DOMAIN_IDS=['religion','archaeology','history','demography','geography','linguistics','cognition','genetics','science','math','technology','law','society','nature','health','arts','literature','philosophy','economics','politics','archive','astronomy'];
window.LuxDotUI={t:i=>(UI_PACKS[current()]||UI_PACKS.ar)[i],domain:id=>DOMAIN_PACKS[current()]?.split('|')[DOMAIN_IDS.indexOf(id)]};
if(!window.LuxDotLocales24&&!document.querySelector?.('script[data-lux-locales24]')){const lex=document.createElement?.('script');if(lex){lex.src=new URL('luxdot-locales24.js?v=24',CORE_URL).href;lex.dataset.luxLocales24='1';document.head?.appendChild(lex)}}
bootstrap();window.LuxLang={foundationVersion:'LX-QA-LANG-001',get:current,set,navigate,names:NAME,dir:DIR,nav:NAV,groups:GROUPS,tier:TIER,supported:SUP,defaultLang:DEFAULT,browserLang,routeHref};
function ready(){init();if(document.body){const mo=new MutationObserver(records=>{let children=false;for(const m of records){if(m.type==='attributes'&&m.target.matches('a[href]'))carryOne(m.target);else if(m.addedNodes.length){children=true;carryInserted(m.addedNodes)}}if(children)healSelectors()});mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['href']});setTimeout(healSelectors,50);setTimeout(healSelectors,500);setTimeout(healSelectors,1500)}document.dispatchEvent(new CustomEvent('luxdot-language-ready',{detail:{lang:current()}}))}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();document.addEventListener('luxlang',()=>setTimeout(init,0));})();