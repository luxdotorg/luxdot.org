(()=>{'use strict';
if(window.LuxLang?.foundationVersion==='LX-QA-LANG-001')return;
const CORE_URL=(()=>{const s=document.currentScript;return new URL(s&&s.src?s.src:'language-core.js',location.href)})();
const SUP=['ar','en','nl','de','fr','es','tr','uk','pl','he','fa','hi','id','zh','pt','sw','ku','jv'];
const DEFAULT='ar'; // Arabic remains the source-language fallback for untranslated content.
function browserLang(){const core=["ar","en","nl","de","fr","es","tr","uk","pl","he"];const list=Array.isArray(navigator.languages)&&navigator.languages.length?navigator.languages:[navigator.language];for(const raw of list){const l=String(raw||'').toLowerCase().split(/[-_]/)[0];if(core.includes(l))return l}return 'en'}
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
function set(l,mark=true){if(!SUP.includes(l))l=DEFAULT;window.__LUX_LANG=l;if(mark)try{localStorage.setItem('luxdot.lang',l)}catch{};setDoc(l);document.dispatchEvent(new CustomEvent('luxlang',{detail:{lang:l}}));window.dispatchEvent(new CustomEvent('luxdot-language',{detail:{lang:l}}))}
function navigate(l){if(!SUP.includes(l))l=DEFAULT;try{localStorage.setItem('luxdot.lang',l);localStorage.setItem('luxdot.lang.explicit','1')}catch{};const u=new URL(location.href);u.searchParams.set('lang',l);location.assign(u.pathname+u.search+u.hash)}function bootstrap(){ensureGlobalCss();const l=resolveLang();window.__LUX_LANG=l;try{localStorage.setItem('luxdot.lang',l)}catch{};setDoc(l)}
function selectorMarkup(){if(isLanding())return [...SUP.filter(x=>TIER[x]==='core'),...SUP.filter(x=>TIER[x]==='beta')].map(x=>`<option value="${x}">${NAME[x]}${TIER[x]==='beta'?' · Beta':''}</option>`).join('');return GROUPS.map(g=>`<optgroup label="${g.label}">${g.items.map(x=>`<option value="${x}">${NAME[x]}${TIER[x]==='beta'?' · Beta':''}</option>`).join('')}</optgroup>`).join('')}
function selectors(){const l=current();document.querySelectorAll('[data-lang-select],select.lang-select,select.lang').forEach(s=>{if(s.tagName!=='SELECT')return;s.innerHTML=selectorMarkup();s.value=l;if(!s.dataset.coreLangBound){s.dataset.coreLangBound='1';s.addEventListener('change',e=>{e.stopImmediatePropagation();navigate(e.target.value)})}})}
function common(){const l=current(),n=NAV[l]||NAV.en;document.querySelectorAll('[data-lux-brand],header .logo,.top .logo').forEach(e=>e.textContent=BRAND[l]);document.querySelectorAll('header a[href],header nav a[href]').forEach(a=>{const f=(a.getAttribute('href')||'').split('/').pop().split('?')[0].split('#')[0],k={'home.html':'home','library.html':'library','faith.html':'faith','nusantara.html':'nusantara','memory.html':'memory','research.html':'research','media.html':'media','projects.html':'projects'}[f];if(k&&!a.closest('.lux-header-43108')&&!a.hasAttribute('data-preserve-label'))a.textContent=n[k]})}
function carryOne(a,l=current()){const raw=a.getAttribute('href');if(!raw||a.hasAttribute('download')||raw.startsWith('#')||/^(?:mailto:|tel:|javascript:|data:|blob:)/i.test(raw))return;let u;try{u=new URL(raw,location.href)}catch{return}if(u.origin!==location.origin||/^\/(?:api|assets|data)\//i.test(u.pathname)||!(/\.html$/i.test(u.pathname)||!u.pathname.split('/').filter(Boolean).pop()?.includes('.')))return;if(u.searchParams.get('lang')===l)return;u.searchParams.set('lang',l);a.setAttribute('href',u.pathname+u.search+u.hash)}
function carryLangLinks(){const l=current();document.querySelectorAll('a[href]').forEach(a=>carryOne(a,l))}
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(a)carryOne(a)},true);
function locales(){const l=current(),groups=new Map();document.querySelectorAll('[data-locale]').forEach(b=>{if(!SUP.includes(b.dataset.locale))return;const parent=b.parentElement;if(!groups.has(parent))groups.set(parent,[]);groups.get(parent).push(b)});for(const blocks of groups.values()){const choice=blocks.some(b=>b.dataset.locale===l)?l:blocks.some(b=>b.dataset.locale===DEFAULT)?DEFAULT:blocks[0].dataset.locale;blocks.forEach(b=>{b.hidden=b.dataset.locale!==choice});}}
function healSelectors(){document.querySelectorAll('[data-lang-select],select.lang-select,select.lang').forEach(s=>{if(s.tagName!=='SELECT')return;const vals=[...s.options].map(o=>o.value);if(SUP.some(x=>!vals.includes(x))){const l=current();s.innerHTML=selectorMarkup();s.value=l}})}function init(){ensureGlobalCss();setDoc(current());selectors();common();locales();carryLangLinks();healSelectors();document.body?.classList.add('lux-lang-ready')}
bootstrap();window.LuxLang={foundationVersion:'LX-QA-LANG-001',get:current,set,navigate,names:NAME,dir:DIR,nav:NAV,groups:GROUPS,tier:TIER,supported:SUP,defaultLang:DEFAULT,browserLang};
function ready(){init();if(document.body){const mo=new MutationObserver(()=>healSelectors());mo.observe(document.body,{childList:true,subtree:true});setTimeout(healSelectors,50);setTimeout(healSelectors,500);setTimeout(healSelectors,1500)}document.dispatchEvent(new CustomEvent('luxdot-language-ready',{detail:{lang:current()}}))}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();document.addEventListener('luxlang',()=>setTimeout(init,0));})();