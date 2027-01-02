/* SLS v0.2 – shared site-wide loading, guarded against duplicate inclusion. */
(()=>{const p=location.pathname.replace(/\/+$/,"");if(!p||/\/(?:index|player-shell)(?:\.html)?$/i.test(p)||window.__luxdotSLSLoader)return;window.__luxdotSLSLoader=true;const s=document.createElement("script");s.src="/luxdot-sls-spectrum.js?v=20270101eti21";s.defer=true;s.dataset.luxSls="1";document.head.append(s)})();
(()=>{if(!document.querySelector('link[data-lux-cleanup]')){const l=document.createElement('link');l.rel='stylesheet';l.href=(location.pathname.includes('/prophets/')?'../':'')+'luxdot-cleanup-v41814.css?v=41814';l.dataset.luxCleanup='1';document.head.appendChild(l)}})();
/* LuxDot v4.3.113 — unified ten-language header + Media/News */
(function(){
'use strict';
const SCRIPT_URL=(()=>{const s=document.currentScript;return new URL(s&&s.src?s.src:'site-shell.js',location.href)})();
const SITE_ROOT=new URL('./',SCRIPT_URL);
const d=document, FILE=()=>location.pathname.split('/').pop().toLowerCase()||'index.html';
const rootHref=(file)=>new URL(file,SITE_ROOT).href;
if(FILE()==='index.html'||FILE()==='player-shell.html') return;
const SUP=['ar','en','nl','de','fr','es','tr','uk','pl','he','fa','hi','id','zh','pt','sw','ku','jv'];
const NAMES={ar:'AR',en:'EN',nl:'NL',he:'HE',jv:'JV',id:'ID',fr:'FR',es:'ES',de:'DE',tr:'TR'};
const FULL={ar:'العربية',en:'English',nl:'Nederlands',he:'עברית',jv:'Basa Jawa',id:'Bahasa Indonesia',fr:'Français',es:'Español',de:'Deutsch',tr:'Türkçe'};
const T={
 ar:{home:'الرئيسية',library:'المكتبة',faith:'التقاليد والأديان',memory:'الذاكرة',research:'الأبحاث الحيّة',media:'المرصد',projects:'المشاريع والأنظمة',hypotheses:'فرضيات لوكسدوت',calendar:'الرزنامة العالمية',inquiry:'استعلام / اعتراض',help:'مساعدة / تعريف'},
 en:{home:'Home',library:'Library',faith:'Faith & Wisdom',memory:'Memory',research:'Live Research',media:'Observatory',projects:'Projects & Systems',hypotheses:'LuxDot Hypotheses',calendar:'Global Calendar',inquiry:'Inquiry / Challenge',help:'Help / About'},
 nl:{home:'Home',library:'Bibliotheek',faith:'Geloof & wijsheid',memory:'Geheugen',research:'Onderzoek',media:'Observatorium',projects:'Projecten & Systemen',hypotheses:'LuxDot-hypothesen',calendar:'Wereldkalender',inquiry:'Vraag / bezwaar',help:'Hulp / uitleg'},
 he:{home:'ראשי',library:'ספרייה',faith:'אמונה וחכמה',memory:'זיכרון',research:'מחקר',media:'מדיה / חדשות',projects:'פרויקטים',hypotheses:'השערות LuxDot',calendar:'לוח שנה עולמי',inquiry:'בירור / השגה',help:'עזרה / אודות'},
 jv:{home:'Ngarep',library:'Pustaka',faith:'Iman & Kawicaksanan',memory:'Pangeling',research:'Panaliten',media:'Media / Pawarta',projects:'Proyèk'},
 id:{home:'Beranda',library:'Perpustakaan',faith:'Iman & Kebijaksanaan',memory:'Memori',research:'Riset',media:'Media / Berita',projects:'Proyek'},
 fr:{home:'Accueil',library:'Bibliothèque',faith:'Foi & sagesse',memory:'Mémoire',research:'Recherches',media:'Médias / Actualités',projects:'Projets'},
 es:{home:'Inicio',library:'Biblioteca',faith:'Fe y sabiduría',memory:'Memoria',research:'Investigación',media:'Medios / Noticias',projects:'Proyectos'},
 de:{home:'Start',library:'Bibliothek',faith:'Glaube & Weisheit',memory:'Erinnerung',research:'Forschung',media:'Medien / Nachrichten',projects:'Projekte'},
 tr:{home:'Ana sayfa',library:'Kütüphane',faith:'İnanç & Bilgelik',memory:'Hafıza',research:'Araştırma',media:'Medya / Haberler',projects:'Projeler'}
};
const SUPPORTED_DOC=()=>SUP.includes(d.documentElement.dataset.luxLang)?d.documentElement.dataset.luxLang:'en';const registry=()=>window.LuxLang;const supported=()=>registry()?.supported||SUP;const lang=()=>{if(window.LuxNativeShell)return window.LuxNativeShell.get();const q=new URLSearchParams(location.search).get('lang');let s;try{s=localStorage.getItem('luxdot.lang')}catch{}return supported().includes(q)?q:registry()?.get()||(supported().includes(s)?s:SUPPORTED_DOC())};const labels=()=>registry()?.nav?.[lang()]||T[lang()]||T.en;
const withLang=(href,l=lang())=>{let u=new URL(rootHref(href),location.href);u.searchParams.set('lang',l);return u.pathname+u.search+u.hash};
function ensureStyle(){if(!d.getElementById('lx-qa-lang-typography')){const l=d.createElement('link');l.id='lx-qa-lang-typography';l.rel='stylesheet';l.href=rootHref('luxdot-language-foundation.css?v=20261220lang1');d.head.appendChild(l)}if(!d.getElementById('lux43113-header-style')){let l=d.createElement('link');l.id='lux43113-header-style';l.rel='stylesheet';l.href=rootHref('luxdot-header-v43108.css?v=41840');d.head.appendChild(l)}if(!d.getElementById('lux41832-signal-style')){let l=d.createElement('link');l.id='lux41832-signal-style';l.rel='stylesheet';l.href=rootHref('luxdot-signal-header-v41832.css?v=41840');d.head.appendChild(l)}if(!d.getElementById('lux41840-bi-style')){let l=d.createElement('link');l.id='lux41840-bi-style';l.rel='stylesheet';l.href=rootHref('luxdot-bilingual-v41840.css?v=bi3');d.head.appendChild(l)}if(!d.getElementById('lux41827-cosmic-style')){let c=d.createElement('link');c.id='lux41827-cosmic-style';c.rel='stylesheet';c.href=rootHref('luxdot-cosmic-site-v41827.css?v=41827');d.head.appendChild(c)}if(!d.getElementById('lux-compact-entry-style')){const c=d.createElement('link');c.id='lux-compact-entry-style';c.rel='stylesheet';c.href=rootHref('luxdot-compact-entry-v1.css?v=20261217compact2');d.head.appendChild(c)}}
function go(l){if(window.LuxNativeShell?.changeLanguage(l))return;if(registry())return registry().navigate(l);if(!supported().includes(l))l='en';try{localStorage.setItem('luxdot.lang',l);localStorage.setItem('luxdot.lang.explicit','1')}catch{}let u=new URL(location.href);u.searchParams.set('lang',l);location.assign(u.pathname+u.search+u.hash)}
function refreshLocale(){const h=d.querySelector('.lux-header-43108');if(!h)return;const l=lang(),tx=labels(),menu=h.querySelector('.lux-lang-menu');if(menu){menu.replaceChildren();supported().forEach(code=>{let b=d.createElement('button');b.type='button';b.dataset.lang=code;b.lang=code;b.dir=registry()?.dir?.[code]||(['ar','he','fa'].includes(code)?'rtl':'ltr');b.textContent=(registry()?.names?.[code]||FULL[code]||code)+(registry()?.tier?.[code]==='beta'?' · Beta':'');b.classList.toggle('active',code===l);b.setAttribute('aria-current',code===l?'true':'false');b.onclick=()=>go(code);menu.appendChild(b)});h.querySelector('.lux-lang-btn span').textContent=l.toUpperCase()}h.querySelectorAll('[data-bi-key]').forEach(a=>{const k=a.dataset.biKey,t=tx[k];if(t){a.dataset.luxNavLabel=t;a.setAttribute('aria-label',t);const primary=a.querySelector('.lux-bi-primary');if(primary){primary.textContent=t;primary.lang=l}else a.textContent=t}});h.querySelectorAll('[data-sig32]').forEach(a=>{const t=tx[a.dataset.sig32];if(t){a.title=t;a.setAttribute('aria-label',t);const tip=a.querySelector('.lux-sig32-tip');if(tip)tip.textContent=t}});h.querySelectorAll('a[href]').forEach(a=>{try{const u=new URL(a.href,location.href);if(u.origin===location.origin){u.searchParams.set('lang',l);a.href=u.pathname+u.search+u.hash}}catch{}});}
function loadNavLocales(){
 for(const file of ['luxdot-home-locales28.js','luxdot-transformer-locales28.js']){if(d.querySelector('script[src*="'+file+'"]'))continue;const s=d.createElement('script');s.src=rootHref(file+(file==='luxdot-transformer-locales28.js'?'?v=28-maint5':'?v=28'));s.defer=true;s.onload=()=>d.dispatchEvent(new CustomEvent('luxdot-home-locales28-ready'));d.head.append(s)}
}
d.addEventListener('DOMContentLoaded',loadNavLocales,{once:true});if(d.readyState!=='loading')loadNavLocales();
d.addEventListener('luxdot-language-ready',refreshLocale);d.addEventListener('luxlang',refreshLocale);
function ensureLanguageCore(){if(registry()||d.querySelector('script[src*="/language-core.js"],script[src^="language-core.js"],script[src^="../language-core.js"]'))return;const sc=d.createElement('script');sc.src=rootHref('language-core.js?v=lx28');sc.async=false;d.head.append(sc)}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ensureLanguageCore,{once:true});else ensureLanguageCore();
function build(){if(!d.body||d.querySelector('.lux-header-43108'))return;window.LuxNativeShell?.prepare();ensureStyle();d.querySelectorAll('.luxdot-history-arrows,.luxdot-page-actions,.luxdot-breadcrumb').forEach(x=>x.remove());d.querySelectorAll('header.top,header.site-header,.global-header,.legacy-header,.topbar,header.r-top,header.sr-top').forEach(x=>{if(!x.hasAttribute('data-lux-legacy-header'))x.remove()});
d.querySelectorAll('body > .langbar,body > .language-bar,body > .lang-switcher').forEach(x=>x.remove());
 let h=d.createElement('header');h.className='top lux-header-43108';h.innerHTML='<div class="lux-header-inner"><a class="lux-header-brand" data-lux-brand href="'+withLang('home.html')+'">LuxDot</a><button class="lux-menu-toggle" type="button" aria-label="Menu" aria-expanded="false">☰</button><nav class="lux-main-nav"></nav><div class="lux-language"><button class="lux-lang-btn" type="button" aria-expanded="false"><span>'+lang().toUpperCase()+'</span><b>⌄</b></button><div class="lux-lang-menu" role="menu"></div></div><div class="lux-global-search"><button class="lux-search-open" type="button" aria-label="Search">⌕</button></div></div>';d.body.prepend(h);
 let nav=h.querySelector('.lux-main-nav'),tx=labels();
 tx=Object.assign({},tx,{
   radio:tx.radio||({ar:'📻 إذاعة نقطة نور',en:'📻 LuxDot Radio',nl:'📻 LuxDot Radio',he:'📻 רדיו LuxDot',jv:'📻 Radio LuxDot',id:'📻 Radio LuxDot',fr:'📻 Radio LuxDot',es:'📻 Radio LuxDot',de:'📻 LuxDot Radio',tr:'📻 LuxDot Radyo'}[lang()]||'📻 LuxDot Radio'),
   tv:tx.tv||({ar:'● نقطة نور المرئية',en:'● LuxDot TV',nl:'● LuxDot TV',he:'● LuxDot TV',jv:'● LuxDot TV',id:'● LuxDot TV',fr:'● LuxDot TV',es:'● LuxDot TV',de:'● LuxDot TV',tr:'● LuxDot TV'}[lang()]||'● LuxDot TV')
 });[['home.html','home'],['library.html','library'],['faith.html','faith'],['memory.html','memory'],['research.html','research'],['luxdot-hypotheses.html','hypotheses'],['projects.html','projects']].forEach(([href,k])=>{let a=d.createElement('a');a.href=withLang(href);a.textContent=tx[k]||T.en[k];a.dataset.biKey=k;a.dataset.luxNavLabel=a.textContent;a.setAttribute('aria-label',a.textContent);a.setAttribute('translate','no');if(k==='hypotheses')a.dataset.luxHypotheses='1';if(FILE()===href)a.classList.add('active');nav.appendChild(a)});
 let strip=d.createElement('div');strip.className='lux-signal-strip-41832';
 [['media.html','media','signal.svg'],['radio.html','radio','radio.svg'],['tv.html','tv','tv.svg'],['world-calendar.html','calendar','calendar.svg'],['what-is-luxdot.html','help',null]].forEach(([href,k,icon])=>{let a=d.createElement('a');a.className='lux-sig32';a.href=withLang(href);a.title=tx[k]||T.en[k];a.setAttribute('aria-label',a.title);a.dataset.sig32=k;if(FILE()===href)a.classList.add('active');a.innerHTML=icon?'<img src="'+rootHref('assets/icons/luxdot-symbols/'+icon+'?v=stone2')+'" alt=""><span class="lux-sig32-tip">'+a.title+'</span>':'<span class="sig32-char">'+(k==='inquiry'?'?':'i')+'</span><span class="lux-sig32-tip">'+a.title+'</span>';strip.appendChild(a)});
 h.querySelector('.lux-language').before(strip);
 let menu=h.querySelector('.lux-lang-menu');refreshLocale();
 let lb=h.querySelector('.lux-lang-btn');lb.onclick=e=>{e.stopPropagation();let on=menu.classList.toggle('open');lb.setAttribute('aria-expanded',String(on))};
 let mb=h.querySelector('.lux-menu-toggle');mb.onclick=()=>{let on=nav.classList.toggle('open');mb.setAttribute('aria-expanded',String(on));if(on){menu.classList.remove('open');lb.setAttribute('aria-expanded','false');h.querySelector('.lx-header-utility')?.removeAttribute('open')}};
 d.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){menu.classList.remove('open');lb.setAttribute('aria-expanded','false');lb.focus()}});
 lb.addEventListener('click',()=>{if(menu.classList.contains('open')){nav.classList.remove('open');mb.setAttribute('aria-expanded','false');h.querySelector('.lx-header-utility')?.removeAttribute('open')}});
 d.addEventListener('click',e=>{if(!h.querySelector('.lux-language').contains(e.target)){menu.classList.remove('open');lb.setAttribute('aria-expanded','false')}});
 d.body.classList.add('lux-shell-page');if(window.LuxNativeShell)window.LuxNativeShell.refresh();d.documentElement.style.setProperty('--lux-header-h',Math.ceil(h.getBoundingClientRect().height)+'px');
 if(!d.querySelector('script[data-lux-nav-tree]')){
  const tree=d.createElement('script');tree.src=rootHref('luxdot-navigation-tree.js?v=lx28-eti21');tree.defer=true;tree.dataset.luxNavTree='1';d.head.appendChild(tree);
 }
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',build);else build();
window.addEventListener('resize',()=>{let h=d.querySelector('.lux-header-43108');if(h)d.documentElement.style.setProperty('--lux-header-h',Math.ceil(h.getBoundingClientRect().height)+'px')},{passive:true});
})();

(()=>{if(document.querySelector('script[data-lux-bilingual]'))return;const here=document.currentScript&&document.currentScript.src;const s=document.createElement('script');s.src=new URL('luxdot-bilingual-v41840.js?v=bi3',here||location.href).href;s.defer=true;s.dataset.luxBilingual='1';document.head.appendChild(s)})();




/* Shared Pulse: local UI, site-root routes and bounded, safe aggregate-data requests. */
(function(){
 const pulseKeys='title|sub|loading|m15|m24|m7|visit|top|changes|privacy|calendar|method|close|kicker|nowNext|ghouta|pilot|kickoff|witness|witnessStream|values|research|signal|live|setup|degraded|offline|noData|trend'.split('|');
 const pulseRows={
  "ar": "نبض نقطة نور|الشفافية والاستعلام المباشر|تحميل البيانات المجمعة…|آخر 15 دقيقة|آخر 24 ساعة|آخر 7 أيام|زيارة|الأكثر زيارة خلال 24 ساعة|آخر التغييرات|بيانات مجمعة فقط · لا عناوين IP · لا أسماء · لا تتبع فردي|الخط الزمني|كيف نقيس؟|إغلاق|نبض لوكسدوت · الشفافية الحية|الآن / القادم|ذاكرة الغوطة · تم|ثورة الدقة · تجريبي|عصر الدقة · الانطلاق|شاهد|بث الشهادات|القيم|الأبحاث الحية|المرصد|مباشر · تحليلات Cloudflare المجمعة|البيانات الحية بانتظار إعداد التحليلات|القياس الحي غير متاح مؤقتاً|تعذر تحديث القياس الآن|لا بيانات كافية بعد|اتجاه الزيارات خلال 24 ساعة",
  "en": "LuxDot Pulse|Live inquiry and transparency|Loading aggregated data…|Last 15 minutes|Last 24 hours|Last 7 days|visits|Most visited in 24 hours|Latest changes|Aggregated data only · no IP addresses · no names · no individual tracking|Timeline|How do we measure?|Close|LuxDot Pulse · live transparency|Now / next|Ghouta memory · completed|Precision Revolution · pilot|Age of Precision · kickoff|Witness|Witness stream|Values|Live research|Observatory|Live · aggregated Cloudflare analytics|Live data awaits analytics setup|Live metrics temporarily unavailable|Unable to update metrics now|Not enough data yet|24-hour visits trend",
  "nl": "LuxDot-puls|Live onderzoek en transparantie|Geaggregeerde gegevens laden…|Laatste 15 minuten|Laatste 24 uur|Laatste 7 dagen|bezoeken|Meest bezocht in 24 uur|Laatste wijzigingen|Alleen geaggregeerde gegevens · geen IP-adressen · geen namen · geen individuele tracking|Tijdlijn|Hoe meten we?|Sluiten|LuxDot-puls · live transparantie|Nu / hierna|Ghouta-herinnering · voltooid|Precisierevolutie · proef|Tijdperk van precisie · start|Getuige|Getuigenissen|Waarden|Levend onderzoek|Observatorium|Live · geaggregeerde Cloudflare-analyses|Livegegevens wachten op configuratie van analyses|Live metingen tijdelijk niet beschikbaar|Metingen kunnen nu niet worden bijgewerkt|Nog niet genoeg gegevens|Bezoektrend over 24 uur",
  "de": "LuxDot-Puls|Live-Anfragen und Transparenz|Aggregierte Daten werden geladen…|Letzte 15 Minuten|Letzte 24 Stunden|Letzte 7 Tage|Besuche|Meistbesucht in 24 Stunden|Letzte Änderungen|Nur aggregierte Daten · keine IP-Adressen · keine Namen · kein individuelles Tracking|Zeitleiste|Wie messen wir?|Schließen|LuxDot-Puls · Live-Transparenz|Jetzt / als Nächstes|Ghouta-Erinnerung · abgeschlossen|Präzisionsrevolution · Pilot|Zeitalter der Präzision · Auftakt|Zeuge|Zeugnis-Stream|Werte|Live-Forschung|Observatorium|Live · aggregierte Cloudflare-Analysen|Live-Daten warten auf die Analysekonfiguration|Live-Messwerte vorübergehend nicht verfügbar|Messwerte können derzeit nicht aktualisiert werden|Noch nicht genügend Daten|Besuchstrend der letzten 24 Stunden",
  "fr": "Pouls LuxDot|Recherche et transparence en direct|Chargement des données agrégées…|15 dernières minutes|24 dernières heures|7 derniers jours|visites|Les plus consultés en 24 heures|Dernières modifications|Données agrégées uniquement · ni adresses IP, ni noms, ni suivi individuel|Chronologie|Comment mesurons-nous ?|Fermer|Pouls LuxDot · transparence en direct|Maintenant / suivant|Mémoire de la Ghouta · terminé|Révolution de précision · pilote|Ère de la précision · lancement|Témoin|Flux de témoignages|Valeurs|Recherche vivante|Observatoire|En direct · statistiques agrégées Cloudflare|Données en direct en attente de configuration statistique|Mesures en direct temporairement indisponibles|Impossible d’actualiser les mesures actuellement|Pas encore assez de données|Tendance des visites sur 24 heures",
  "es": "Pulso LuxDot|Consulta y transparencia en directo|Cargando datos agregados…|Últimos 15 minutos|Últimas 24 horas|Últimos 7 días|visitas|Más visitados en 24 horas|Últimos cambios|Solo datos agregados · sin direcciones IP · sin nombres · sin seguimiento individual|Cronología|¿Cómo medimos?|Cerrar|Pulso LuxDot · transparencia en directo|Ahora / siguiente|Memoria de Guta · completado|Revolución de la precisión · piloto|Era de la precisión · inicio|Testigo|Flujo de testimonios|Valores|Investigación viva|Observatorio|En directo · análisis agregados de Cloudflare|Datos en directo pendientes de configurar las analíticas|Métricas en directo temporalmente no disponibles|No se pueden actualizar las métricas ahora|Aún no hay datos suficientes|Tendencia de visitas en 24 horas",
  "tr": "LuxDot Nabız|Canlı sorgulama ve şeffaflık|Toplu veriler yükleniyor…|Son 15 dakika|Son 24 saat|Son 7 gün|ziyaret|24 saatte en çok ziyaret edilenler|Son değişiklikler|Yalnızca toplu veriler · IP adresi yok · isim yok · bireysel takip yok|Zaman çizelgesi|Nasıl ölçüyoruz?|Kapat|LuxDot Nabız · canlı şeffaflık|Şimdi / sırada|Guta hafızası · tamamlandı|Hassasiyet Devrimi · pilot|Hassasiyet Çağı · başlangıç|Tanık|Tanıklık akışı|Değerler|Canlı araştırma|Gözlemevi|Canlı · toplu Cloudflare analitiği|Canlı veriler analiz kurulumunu bekliyor|Canlı ölçümler geçici olarak kullanılamıyor|Ölçümler şu anda güncellenemiyor|Henüz yeterli veri yok|24 saatlik ziyaret eğilimi",
  "uk": "Пульс LuxDot|Дослідження й прозорість наживо|Завантаження агрегованих даних…|Останні 15 хвилин|Останні 24 години|Останні 7 днів|відвідування|Найвідвідуваніші за 24 години|Останні зміни|Лише агреговані дані · без IP-адрес, імен і індивідуального відстеження|Хронологія|Як ми вимірюємо?|Закрити|Пульс LuxDot · прозорість наживо|Зараз / далі|Пам’ять Гути · завершено|Революція точності · пілот|Епоха точності · запуск|Свідок|Потік свідчень|Цінності|Живі дослідження|Обсерваторія|Наживо · агрегована аналітика Cloudflare|Дані наживо очікують налаштування аналітики|Показники наживо тимчасово недоступні|Зараз не вдається оновити показники|Поки недостатньо даних|Тенденція відвідувань за 24 години",
  "pl": "Puls LuxDot|Badania i przejrzystość na żywo|Wczytywanie danych zagregowanych…|Ostatnie 15 minut|Ostatnie 24 godziny|Ostatnie 7 dni|wizyty|Najczęściej odwiedzane w 24 godziny|Ostatnie zmiany|Tylko dane zagregowane · bez adresów IP, nazwisk i indywidualnego śledzenia|Oś czasu|Jak mierzymy?|Zamknij|Puls LuxDot · przejrzystość na żywo|Teraz / dalej|Pamięć Ghuty · zakończono|Rewolucja precyzji · pilotaż|Era precyzji · start|Świadek|Strumień świadectw|Wartości|Żywe badania|Obserwatorium|Na żywo · zagregowana analityka Cloudflare|Dane na żywo oczekują konfiguracji analityki|Pomiary na żywo tymczasowo niedostępne|Nie można teraz zaktualizować pomiarów|Za mało danych|Trend wizyt w ciągu 24 godzin",
  "he": "דופק LuxDot|חקירה ושקיפות בזמן אמת|טעינת נתונים מצטברים…|15 הדקות האחרונות|24 השעות האחרונות|7 הימים האחרונים|ביקורים|הנצפים ביותר ב-24 שעות|שינויים אחרונים|נתונים מצטברים בלבד · ללא כתובות IP, שמות או מעקב אישי|ציר זמן|איך מודדים?|סגירה|דופק LuxDot · שקיפות בזמן אמת|עכשיו / בהמשך|זיכרון ע'וטה · הושלם|מהפכת הדיוק · פיילוט|עידן הדיוק · השקה|עד|זרם עדויות|ערכים|מחקר חי|מצפה|בשידור חי · ניתוח מצטבר של Cloudflare|הנתונים ממתינים להגדרת מערכת הניתוח|המדדים בזמן אמת אינם זמינים זמנית|לא ניתן לעדכן מדדים כעת|אין עדיין מספיק נתונים|מגמת ביקורים ב-24 שעות",
  "fa": "نبض لوکس‌دات|پرس‌وجو و شفافیت زنده|در حال بارگیری داده‌های تجمیعی…|15 دقیقهٔ گذشته|24 ساعت گذشته|7 روز گذشته|بازدید|پربازدیدترین در 24 ساعت|آخرین تغییرات|فقط داده‌های تجمیعی · بدون نشانی IP، نام یا ردیابی فردی|خط زمانی|چگونه اندازه می‌گیریم؟|بستن|نبض لوکس‌دات · شفافیت زنده|اکنون / بعدی|یاد غوطه · تکمیل شد|انقلاب دقت · آزمایشی|عصر دقت · آغاز|شاهد|جریان شهادت‌ها|ارزش‌ها|پژوهش زنده|رصدخانه|زنده · تحلیل تجمیعی Cloudflare|داده‌های زنده در انتظار پیکربندی تحلیل‌ها|سنجش زنده موقتاً در دسترس نیست|به‌روزرسانی سنجش اکنون ممکن نیست|هنوز دادهٔ کافی وجود ندارد|روند بازدید در 24 ساعت",
  "hi": "LuxDot की धड़कन|लाइव पूछताछ और पारदर्शिता|समेकित डेटा लोड हो रहा है…|पिछले 15 मिनट|पिछले 24 घंटे|पिछले 7 दिन|विज़िट|24 घंटों में सबसे अधिक देखे गए|नवीनतम परिवर्तन|केवल समेकित डेटा · कोई IP पता नहीं · कोई नाम नहीं · व्यक्तिगत ट्रैकिंग नहीं|समयरेखा|हम कैसे मापते हैं?|बंद करें|LuxDot की धड़कन · लाइव पारदर्शिता|अब / अगला|ग़ूता स्मृति · पूर्ण|सटीकता क्रांति · पायलट|सटीकता का युग · शुरुआत|गवाह|गवाहियों की धारा|मूल्य|जीवंत शोध|वेधशाला|लाइव · समेकित Cloudflare विश्लेषण|लाइव डेटा विश्लेषण की स्थापना की प्रतीक्षा में है|लाइव माप अस्थायी रूप से अनुपलब्ध हैं|अभी माप अपडेट नहीं कर सकते|अभी पर्याप्त डेटा नहीं है|24 घंटे की विज़िट की प्रवृत्ति",
  "id": "Denyut LuxDot|Penyelidikan dan transparansi langsung|Memuat data agregat…|15 menit terakhir|24 jam terakhir|7 hari terakhir|kunjungan|Paling banyak dikunjungi dalam 24 jam|Perubahan terbaru|Hanya data agregat · tanpa alamat IP · tanpa nama · tanpa pelacakan individu|Linimasa|Bagaimana kami mengukur?|Tutup|Denyut LuxDot · transparansi langsung|Sekarang / berikutnya|Memori Ghouta · selesai|Revolusi Presisi · percontohan|Era Presisi · peluncuran|Saksi|Aliran kesaksian|Nilai|Riset hidup|Observatorium|Langsung · analitik agregat Cloudflare|Data langsung menunggu konfigurasi analitik|Metrik langsung sementara tidak tersedia|Tidak dapat memperbarui metrik saat ini|Belum cukup data|Tren kunjungan 24 jam",
  "zh": "LuxDot 脉动|实时查询与透明度|正在加载汇总数据…|最近15分钟|最近24小时|最近7天|访问|24小时内访问最多|最新变更|仅汇总数据 · 无 IP 地址 · 无姓名 · 无个人跟踪|时间轴|我们如何衡量？|关闭|LuxDot 脉动 · 实时透明度|当前 / 下一步|古塔记忆 · 已完成|精准革命 · 试点|精准时代 · 启动|见证者|见证记录流|价值观|持续研究|观察站|实时 · Cloudflare 汇总分析|实时数据正在等待分析配置|实时指标暂不可用|目前无法更新指标|数据暂不足|24小时访问趋势",
  "pt": "Pulso LuxDot|Consulta e transparência em direto|A carregar dados agregados…|Últimos 15 minutos|Últimas 24 horas|Últimos 7 dias|visitas|Mais visitados em 24 horas|Últimas alterações|Apenas dados agregados · sem endereços IP · sem nomes · sem rastreamento individual|Cronologia|Como medimos?|Fechar|Pulso LuxDot · transparência em direto|Agora / a seguir|Memória de Ghouta · concluída|Revolução da precisão · piloto|Era da precisão · início|Testemunha|Fluxo de testemunhos|Valores|Investigação viva|Observatório|Em direto · análise agregada da Cloudflare|Dados em direto aguardam configuração das análises|Métricas em direto temporariamente indisponíveis|Impossível atualizar as métricas agora|Ainda não há dados suficientes|Tendência de visitas em 24 horas",
  "sw": "Mpigo wa LuxDot|Uchunguzi na uwazi wa moja kwa moja|Inapakia data iliyojumlishwa…|Dakika 15 zilizopita|Saa 24 zilizopita|Siku 7 zilizopita|ziara|Zilizotembelewa zaidi ndani ya saa 24|Mabadiliko ya hivi karibuni|Data iliyojumlishwa tu · hakuna anwani za IP · hakuna majina · hakuna ufuatiliaji wa mtu binafsi|Mfuatano wa wakati|Tunapima vipi?|Funga|Mpigo wa LuxDot · uwazi wa moja kwa moja|Sasa / inayofuata|Kumbukumbu ya Ghouta · imekamilika|Mapinduzi ya usahihi · majaribio|Enzi ya usahihi · uzinduzi|Shahidi|Mtiririko wa ushuhuda|Maadili|Utafiti hai|Kituo cha uangalizi|Moja kwa moja · uchambuzi wa jumla wa Cloudflare|Data ya moja kwa moja inasubiri usanidi wa uchambuzi|Vipimo vya moja kwa moja havipatikani kwa muda|Vipimo haviwezi kusasishwa sasa|Data bado haitoshi|Mwenendo wa ziara kwa saa 24",
  "ku": "Neba LuxDot|Lêpirsîn û şefafiyê ya zindî|Daneyên komkirî tên barkirin…|15 deqeyên dawî|24 saetên dawî|7 rojên dawî|serdan|Di 24 saetan de herî zêde hatine dîtin|Guhertinên dawî|Tenê daneyên komkirî · bê navnîşanên IP · bê nav · bê şopandina kesane|Xeta demê|Em çawa dipîvin?|Bigire|Neba LuxDot · şefafiya zindî|Niha / paşê|Bîra Ghouta · qediyaye|Şoreşa rastbîniyê · ceribandin|Serdema rastbîniyê · destpêk|Şahid|Herikîna şahidiyan|Nirx|Lêkolîna zindî|Çavdêrgeh|Zindî · analîza komkirî ya Cloudflare|Daneyên zindî li benda sazkirina analîzê ne|Pîvanên zindî bi demkî tune ne|Pîvan niha nayên nûkirin|Hê dane bes nînin|Meyla serdanan di 24 saetan de",
  "jv": "Denyut LuxDot|Panaliten lan transparansi langsung|Ngunggah data agregat…|15 menit pungkasan|24 jam pungkasan|7 dina pungkasan|kunjungan|Sing paling kerep dibukak sajrone 24 jam|Pangowahan paling anyar|Mung data agregat · tanpa alamat IP · tanpa jeneng · tanpa pelacakan pribadi|Garis wektu|Kepiye carane ngukur?|Tutup|Denyut LuxDot · transparansi langsung|Saiki / sabanjure|Pangeling-eling Ghouta · rampung|Revolusi presisi · uji coba|Jaman presisi · wiwitan|Saksi|Aliran paseksen|Nilai|Panaliten urip|Observatorium|Langsung · analitik agregat Cloudflare|Data langsung ngenteni pangaturan analitik|Ukuran langsung sauntara ora kasedhiya|Ora bisa nganyari ukuran saiki|Data durung cukup|Tren kunjungan sajrone 24 jam"
};
 const pulsePacks=Object.fromEntries(Object.entries(pulseRows).map(([l,row])=>[l,Object.fromEntries(pulseKeys.map((key,i)=>[key,row.split('|')[i]]))]));
 const pulseLocale=()=>{const q=new URLSearchParams(location.search).get('lang');if(Object.hasOwn(pulsePacks,q))return q;const current=window.LuxLang?.get?.();if(Object.hasOwn(pulsePacks,current))return current;let stored;try{stored=localStorage.getItem('luxdot.lang')}catch{};return Object.hasOwn(pulsePacks,stored)?stored:Object.hasOwn(pulsePacks,document.documentElement.lang)?document.documentElement.lang:'en'};
 const pulseHref=(file,l)=>'/'+file+'?lang='+encodeURIComponent(l);
 const finite=n=>(typeof n==='number'||typeof n==='string'&&n.trim()!=='')&&Number.isFinite(Number(n))&&Number(n)>=0;
 const fmt=(n,l)=>finite(n)?new Intl.NumberFormat(l,{numberingSystem:'latn'}).format(Number(n)):'—';
 function spark(values){
  const valid=Array.isArray(values)?values.filter(finite).map(Number):[];
  if(!valid.length)return '';
  const max=Math.max(1,...valid),w=220,h=42,step=valid.length>1?w/(valid.length-1):w;
  const pts=valid.map((v,i)=>`${(i*step).toFixed(1)},${(h-(v/max)*(h-4)-2).toFixed(1)}`).join(' ');
  return `<svg class="lp-spark" viewBox="0 0 ${w} ${h}" role="img"><polyline points="${pts}"/></svg>`;
 }
 async function fetchPulse(){
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),6000);
  try{const response=await fetch('/api/transparency',{headers:{accept:'application/json'},signal:controller.signal});if(!response.ok)throw Error('Pulse unavailable');const data=await response.json();if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Invalid Pulse response');return data}
  finally{clearTimeout(timeout)}
 }
 function installLuxPulse(){
  if(document.getElementById('luxTimelineInfo'))return;
  const host=document.querySelector('.lux-header-43108 .lux-main-nav')||document.querySelector('header .topin,header .wrap,.topin,.top');
  if(!host)return;
  const l=pulseLocale(),t=pulsePacks[l],en=pulsePacks.en,rtl=['ar','he','fa'].includes(l);
  const label=(e,k)=>{if(!e)return;e.textContent=t[k];e.lang=l;e.dataset.luxBiEnglish=en[k];e.setAttribute('translate','no')};
  const labelAll=container=>container.querySelectorAll('[data-pulse-label]').forEach(e=>label(e,e.dataset.pulseLabel));
  const a=document.createElement('button');a.id='luxTimelineInfo';a.type='button';a.className='lux-symbol-nav lux-color-nav lux-pulse-nav';a.setAttribute('aria-label',t.title);a.title=t.title;a.setAttribute('aria-expanded','false');a.setAttribute('aria-controls','luxTimelinePeek');a.setAttribute('translate','no');a.lang=l;a.dataset.luxBiEnglish=en.title;
  a.innerHTML='<img class="lux-color-icon" src="/assets/icons/luxdot-symbols/pulse.svg?v=stone2" alt=""><span class="lux-pulse-label" data-pulse-label="title"></span><span class="lux-symbol-tooltip"><b data-pulse-label="title"></b><small data-pulse-label="sub"></small></span>';labelAll(a);
  const projects=host.querySelector('a[href*="projects.html"]');if(projects)projects.insertAdjacentElement('afterend',a);else host.appendChild(a);
  const panel=document.createElement('aside');panel.id='luxTimelinePeek';panel.lang=l;panel.dir=rtl?'rtl':'ltr';panel.setAttribute('translate','no');panel.classList.add('notranslate');panel.setAttribute('aria-hidden','true');panel.setAttribute('aria-labelledby','lpTitle');panel.inert=true;
  panel.innerHTML=`
    <button type="button" class="lt-close">×</button>
    <div class="lt-k"><span class="lp-dot"></span><span data-pulse-label="kicker"></span></div>
    <div class="lp-head"><h3 id="lpTitle" data-pulse-label="title"></h3><span id="lpVersion">v4.18.39</span></div>
    <div id="lpStatus" class="lp-status" role="status" aria-live="polite"><span data-pulse-label="loading"></span></div>
    <div class="lp-metrics">
      <div><small data-pulse-label="m15"></small><b id="lp15">—</b><em><span data-pulse-label="visit"></span></em></div>
      <div><small data-pulse-label="m24"></small><b id="lp24">—</b><em><span data-pulse-label="visit"></span></em></div>
      <div><small data-pulse-label="m7"></small><b id="lp7">—</b><em><span data-pulse-label="visit"></span></em></div>
    </div>
    <div id="lpSpark"></div>
    <div class="lp-section"><b data-pulse-label="top"></b><div id="lpPages" class="lp-pages"><span>—</span></div></div>
    <div class="lp-section"><b data-pulse-label="changes"></b><div id="lpChanges" class="lp-changes"></div></div>
    <div class="lp-section"><b data-pulse-label="nowNext"></b><div class="lt-line">
      <div><b>21.08</b><span data-pulse-label="ghouta"></span></div>
      <div><b>03.09</b><span data-pulse-label="pilot"></span></div>
      <div><b>07.12</b><span data-pulse-label="kickoff"></span></div>
    </div></div>
    <div class="lp-privacy"><span data-pulse-label="privacy"></span></div>
    <div class="lp-hubs"><a href="${pulseHref('witness.html',l)}" data-pulse-label="witness"></a><a href="${pulseHref('witness-stream.html',l)}" data-pulse-label="witnessStream"></a><a href="${pulseHref('calendar.html',l)}">365</a><a href="${pulseHref('values.html',l)}" data-pulse-label="values"></a><a href="${pulseHref('research.html',l)}" data-pulse-label="research"></a><a href="${pulseHref('media.html',l)}" data-pulse-label="signal"></a></div>
    <div class="lp-links"><a href="${pulseHref('timeline.html',l)}" data-pulse-label="calendar"></a><a href="${pulseHref('pulse-methodology.html',l)}" data-pulse-label="method"></a></div>`;
  labelAll(panel);const close=panel.querySelector('.lt-close');close.setAttribute('aria-label',t.close);close.dataset.luxBiEnglish=en.close;
  document.body.appendChild(panel);
  function openPanel(open){panel.classList.toggle('open',open);panel.setAttribute('aria-hidden',String(!open));panel.inert=!open;a.setAttribute('aria-expanded',String(open));if(open){close.focus({preventScroll:true});void loadPulse()}else a.focus({preventScroll:true})}
  a.addEventListener('click',()=>openPanel(!panel.classList.contains('open')));close.addEventListener('click',()=>openPanel(false));panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();openPanel(false)}});
  let lastLoad=0,busy=false;
  const status=panel.querySelector('#lpStatus'),statusLabel=status.querySelector('span');
  function setStatus(k,good=false){statusLabel.dataset.pulseLabel=k;label(statusLabel,k);status.classList.toggle('lp-good',good);status.classList.toggle('lp-warn',k!=='loading'&&!good)}
  function textNode(tag,value){const e=document.createElement(tag);e.textContent=String(value??'');e.dir='auto';return e}
  function showRows(target,rows,render){const elements=rows.map(render);target.replaceChildren(...(elements.length?elements:[textNode('span','—')]))}
  async function loadPulse(){
   if(busy||Date.now()-lastLoad<45000)return;busy=true;lastLoad=Date.now();setStatus('loading');
   try{
    const data=await fetchPulse();
    panel.querySelector('#lpVersion').textContent='v'+String(data.release?.version||'4.18.39');
    const changes=Array.isArray(data.release?.recentChanges)?data.release.recentChanges.filter(x=>x&&typeof x==='object').slice(0,4):[];
    showRows(panel.querySelector('#lpChanges'),changes,x=>{const row=document.createElement('div');row.append(textNode('strong',x.title),textNode('span',x.detail));return row});
    const an=data.analytics||{};
    if(an.status==='live'){
     setStatus('live',true);
     panel.querySelector('#lp15').textContent=fmt(an.windows?.last15m?.visits,l);
     panel.querySelector('#lp24').textContent=fmt(an.windows?.last24h?.visits,l);
     panel.querySelector('#lp7').textContent=fmt(an.windows?.last7d?.visits,l);
     const graph=panel.querySelector('#lpSpark');
     graph.innerHTML=spark(Array.isArray(an.hourly24h)?an.hourly24h.slice(0,24).map(x=>x?.visits):[]);
     graph.querySelector('svg')?.setAttribute('aria-label',t.trend);
     const pages=Array.isArray(an.topPages)?an.topPages.filter(x=>x&&typeof x==='object').slice(0,5):[],target=panel.querySelector('#lpPages');
     if(pages.length)showRows(target,pages,x=>{const row=document.createElement('div');row.append(textNode('span',x.path),textNode('b',fmt(x.visits,l)));return row});
     else{const span=document.createElement('span');label(span,'noData');target.replaceChildren(span)}
    }else{
     // Never leave stale measurements looking current when a later request fails.
     for(const id of ['lp15','lp24','lp7'])panel.querySelector('#'+id).textContent='—';
     panel.querySelector('#lpSpark').replaceChildren();panel.querySelector('#lpPages').replaceChildren(textNode('span','—'));
     setStatus(an.status==='setup_required'?'setup':'degraded');
    }
   }catch{
    for(const id of ['lp15','lp24','lp7'])panel.querySelector('#'+id).textContent='—';
    panel.querySelector('#lpSpark').replaceChildren();panel.querySelector('#lpPages').replaceChildren(textNode('span','—'));panel.querySelector('#lpChanges').replaceChildren(textNode('span','—'));setStatus('offline');
   }finally{busy=false}
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installLuxPulse);else installLuxPulse();
})();

/* v4.17.3 shared Today Context */
(()=>{if(document.querySelector('script[src*="today-context.js"]'))return;const x=document.createElement("script");x.src="/today-context.js?v=4173";x.defer=true;document.head.append(x)})();

/* v4.4.2 global daily identity loader */
(()=>{if(document.querySelector('script[data-lux-daily]'))return;const x=document.createElement("script");x.src="/daily-identity.js?v=lx28";x.defer=true;x.dataset.luxDaily="1";document.head.append(x)})();

(()=>{if(!document.getElementById('luxPrayerBadge')){let b=document.createElement('div');b.id='luxPrayerBadge';b.setAttribute('data-lux-prayer-next','');b.textContent='الصلاة القادمة…';document.body.append(b)}if(!document.querySelector('script[src*="adhan-clock.js"]')){let x=document.createElement('script');x.src='/adhan-clock.js?v=461';document.head.append(x)}})();

(()=>{let idx=null,fullIdx=null;const txt={ar:['ابحث في LuxDot كله…','لا نتائج'],en:['Search all LuxDot…','No results'],nl:['Doorzoek heel LuxDot…','Geen resultaten'],he:['חיפוש בכל LuxDot…','אין תוצאות'],fr:['Rechercher dans tout LuxDot…','Aucun résultat'],es:['Buscar en todo LuxDot…','Sin resultados'],de:['Ganz LuxDot durchsuchen…','Keine Ergebnisse'],tr:['Tüm LuxDot’ta ara…','Sonuç yok'],id:['Cari di seluruh LuxDot…','Tidak ada hasil'],jv:['Goleki ing kabeh LuxDot…','Ora ana asil']};Object.assign(txt,{"uk":["Пошук у LuxDot…","Немає результатів","Пошук LuxDot"],"pl":["Szukaj w LuxDot…","Brak wyników","Wyszukiwanie LuxDot"],"fa":["جست‌وجو در لوکس‌دات…","نتیجه‌ای یافت نشد","جست‌وجو در لوکس‌دات"],"hi":["लक्सडॉट में खोजें…","कोई परिणाम नहीं","लक्सडॉट खोज"],"zh":["搜索 LuxDot…","没有结果","LuxDot 搜索"],"pt":["Pesquisar em LuxDot…","Sem resultados","Pesquisa LuxDot"],"sw":["Tafuta katika LuxDot…","Hakuna matokeo","Utafutaji wa LuxDot"],"ku":["Li LuxDot bigere…","Encam tune","Lêgerîna LuxDot"]});const searchTitles={"ar":"بحث لوكسدوت","en":"LuxDot Search","nl":"LuxDot zoeken","he":"חיפוש ב-LuxDot","fr":"Recherche LuxDot","es":"Búsqueda LuxDot","de":"LuxDot-Suche","tr":"LuxDot arama","id":"Pencarian LuxDot","jv":"Panelusuran LuxDot"};function lng(){let q=new URLSearchParams(location.search).get('lang')||localStorage.getItem('luxdot.lang')||'en';return txt[q]?q:'en'}function resultHref(href){const u=new URL(String(href).replace(/^\/+/,''),location.origin+'/');u.searchParams.set('lang',lng());return u.pathname+u.search+u.hash}function norm(x){return String(x||'').toLowerCase().normalize('NFKD').replace(/[\u064B-\u065F\u0670]/g,'').replace(/[^\p{L}\p{N}\s]/gu,' ')}async function load(full=false){if(full?fullIdx:idx)return full?fullIdx:idx;try{const r=await fetch(full?'/search-index.json?v=lxknowledge1':'/data/quick-search-index.json?v=lxperf1');if(!r.ok)throw Error();const v=await r.json();if(full)fullIdx=v;else idx=v;return v}catch(e){return []}}function init(){if(document.getElementById('luxSearchOverlay'))return;let t=txt[lng()],o=document.createElement('dialog');o.id='luxSearchOverlay';o.className='lux-search-overlay';o.setAttribute('aria-labelledby','luxSearchTitle');o.dir=lng()==='ar'?'rtl':'ltr';o.lang=lng();o.innerHTML=`<div class="lux-search-panel"><div class="lux-search-top"><b id="luxSearchTitle">${searchTitles[lng()]||t[2]||"LuxDot Search"}</b><button type="button" aria-label="${({ar:"إغلاق البحث",en:"Close search",nl:"Zoekvenster sluiten"})[lng()]||"Close search"}">×</button></div><input id="luxSearchInput" type="search" aria-label="${t[0]}" placeholder="${t[0]}" autocomplete="off"><p class="lux-search-status" id="luxSearchStatus" role="status"></p><div id="luxSearchResults" class="lux-search-results"></div><a id="luxKnowledgeFull" style="display:block;margin:10px 0;color:#e5cc91" href="/knowledge-explorer.html?lang=${lng()}">${({ar:"مستكشف المعرفة · البحث المتقدم",en:"Knowledge explorer · Advanced search",nl:"Kennisverkenner · Geavanceerd zoeken"})[lng()]||"Knowledge explorer"}</a></div>`;document.body.append(o);let inp=o.querySelector('input'),res=o.querySelector('#luxSearchResults');let returnFocus=null;const resultsStatus=o.querySelector('#luxSearchStatus'),countText=n=>n+' '+(({ar:'نتيجة معروضة',en:'results shown',nl:'resultaten getoond'})[lng()]||'results shown');const countObserver=new MutationObserver(()=>{resultsStatus.textContent=inp.value.trim().length<2?'':countText(res.querySelectorAll('a[href]').length)});countObserver.observe(res,{childList:true});
function open(){if(o.open||document.querySelector('dialog[open]'))return;returnFocus=document.activeElement;o.classList.add('on');o.showModal();inp.focus()}function close(){if(o.open)o.close()}o.addEventListener('close',()=>{o.classList.remove('on');returnFocus?.focus?.({preventScroll:true});returnFocus=null});o.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}});o.querySelector('button').onclick=close;o.onclick=e=>{if(e.target===o)close()};document.querySelectorAll('.lux-search-open').forEach(b=>{b.onclick=open;b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','luxSearchOverlay')});addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){e.preventDefault();open()}});inp.oninput=async()=>{o.querySelector('#luxKnowledgeFull').href='/knowledge-explorer.html?lang='+encodeURIComponent(lng())+'&q='+encodeURIComponent(inp.value);let q=norm(inp.value).trim();if(q.length<2){res.innerHTML='';return}const codeHits=window.LuxDotLKI?.search(inp.value)||[];if(codeHits.length){res.replaceChildren(...codeHits.slice(0,14).map(v=>{const a=document.createElement('a');a.href=resultHref('/'+v.path);const b=document.createElement('b');b.textContent=v.code+' · '+v.title;const d=document.createElement('small');d.textContent=window.LuxDotLKI.prefixLabel(v.code.slice(0,2));a.append(b,d);return a}));return}let parts=q.split(/\s+/),db=await load();if(norm(inp.value).trim()!==q)return;const rank=db=>db.map(x=>{let a=norm([x.title,...(x.labels||[]),x.lki,x.headings].join(' ')),b=norm(x.text),score=0;parts.forEach(p=>{if(a.includes(p))score+=7;if(b.includes(p))score++});return{x,score}}).filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,14);let hits=rank(db);if(!hits.length){hits=rank(await load(true));if(norm(inp.value).trim()!==q)return;}res.replaceChildren(...(hits.length?hits.map(v=>{const a=document.createElement('a');a.href=resultHref(v.x.href);const b=document.createElement('b');b.textContent=v.x.labels?.[({ar:0,en:1,nl:2})[lng()]]||v.x.title;const d=document.createElement('small');d.textContent=(v.x.headings||v.x.text||'').slice(0,180);a.append(b,d);return a}):[Object.assign(document.createElement('div'),{className:'lux-search-empty',textContent:t[1]})]))}}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init()})();

(function(){if(document.querySelector('link[href*="memory-invite.css"]')==null){let l=document.createElement('link');l.rel='stylesheet';l.href='/memory-invite.css?v=20261227';document.head.append(l)}})();

/* LuxDot v4.14.0 — living research snapshot reports */
/* LX-RPT-001 — print the selected cartouche or knowledge page. */
(()=>{if(new URLSearchParams(location.search).has('lxreport')||window.__lxReportShared)return;window.__lxReportShared=true;const c=document.createElement('link');c.rel='stylesheet';c.href='/research-report.css?v=20261228rpt2';document.head.append(c);const s=document.createElement('script');s.src='/research-report.js?v=20270101-lx22';s.defer=true;document.head.append(s)})();

// v4.17.4 universal falsification/correction layer
(function(){try{if(!document.querySelector('link[href*="luxdot-challenge.css"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='/luxdot-challenge.css?v=20261227';document.head.appendChild(l)}if(!document.querySelector('script[src*="luxdot-challenge.js"]')){const s=document.createElement('script');s.src='/luxdot-challenge.js?v=20261229-lx26';s.defer=true;document.head.appendChild(s)}}catch(e){console.warn('challenge layer',e)}})();


(function(){
 function add(){
  const f=document.querySelector('footer'); if(!f||f.querySelector('.lux-review-links'))return;
  const d=document.createElement('div');d.className='lux-review-links';
  const lang=window.LuxLang?.get()||'ar',labels={"ar":["صحّح","المعرفة المفتوحة"],"en":["Correct","Open Knowledge"],"nl":["Corrigeren","Open kennis"],"de":["Korrigieren","Offenes Wissen"],"fr":["Corriger","Savoir ouvert"],"es":["Corregir","Conocimiento abierto"],"tr":["Düzelt","Açık bilgi"],"uk":["Виправити","Відкриті знання"],"pl":["Popraw","Otwarta wiedza"],"he":["תיקון","ידע פתוח"],"fa":["اصلاح","دانش باز"],"hi":["सुधारें","खुला ज्ञान"],"id":["Koreksi","Pengetahuan terbuka"],"zh":["纠正","开放知识"],"pt":["Corrigir","Conhecimento aberto"],"sw":["Sahihisha","Maarifa wazi"],"ku":["Rast bike","Zanîna vekirî"],"jv":["Benerake","Kawruh terbuka"]};const t=labels[lang]||labels.ar;d.innerHTML='<a href="corrections.html?lang='+lang+'">⚑ '+t[0]+'</a> · <a href="open-knowledge-covenant.html?lang='+lang+'">'+t[1]+'</a>';d.dataset.luxLocalized=lang;d.setAttribute('translate','no');
  f.appendChild(d);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
})();


// v4.18.2 Symbol-first UI
(function(){
 try{
  if(!document.querySelector('link[href*="luxdot-symbol-ui.css"]')){
   const l=document.createElement('link');l.rel='stylesheet';l.href='/luxdot-symbol-ui.css?v=20261228headerfit1';document.head.appendChild(l);
  }
  if(!document.querySelector('script[src*="luxdot-symbol-ui.js"]')){
   const sc=document.createElement('script');sc.src='/luxdot-symbol-ui.js?v=20270101eti21';sc.defer=true;document.head.appendChild(sc);
  }
 }catch(e){console.warn('symbol-ui',e)}
})();

/* LX9: shared carved surfaces and compact interface accents. */
(()=>{if(document.querySelector('link[data-lx9]'))return;const l=document.createElement('link');l.rel='stylesheet';l.href='/luxdot-lx9.css?v=20261220';l.dataset.lx9='1';document.head.append(l)})();

/* LX-STONE-002 shared materials and engraved symbols. */
(()=>{const d=document;if(!d.head)return;let l=d.getElementById('lx-stone-v2-style');if(!l){l=d.createElement('link');l.id='lx-stone-v2-style';l.rel='stylesheet';l.href='/luxdot-stone-v2.css?v=20261220stone2';d.head.appendChild(l)}if(!d.querySelector('script[data-lx-stone-loader]')){const s=d.createElement('script');s.src='/luxdot-stone-v2.js?v=20261220stone2';s.defer=true;s.dataset.lxStoneLoader='1';d.head.appendChild(s)}})();

/* Install the language layer on shell pages missing the explicit bridge. */
(()=>{function boot(){if(window.__luxContentLanguageFoundation||document.querySelector('script[src*="content-language-core.js"]'))return;const sc=document.createElement('script');sc.src='/content-language-core.js?v=lx28-maint5';sc.defer=true;document.head.appendChild(sc)}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot()})();

/* Illustrated cartouches across the public site. */
(()=>{if(!document.head||window.__lxCartoucheLoader)return;window.__lxCartoucheLoader=true;const l=document.createElement('link');l.rel='stylesheet';l.href='/luxdot-cartouche-art.css?v=20261227';document.head.append(l);const s=document.createElement('script');s.src='/luxdot-cartouche-art.js?v=20261227';s.defer=true;document.head.append(s)})();

/* LX-RESEARCH-QUALITY-001: lazy-load only public research-record routes. */
(()=>{if(document.querySelector('script[data-rq-routes]'))return;const s=document.createElement('script');s.src='/research-quality-routes.js?v=cycle21';s.defer=true;s.dataset.rqRoutes='1';document.head.append(s)})();

/* LX-PERF-001 responsive and reduced-motion safeguards */
(()=>{if(document.querySelector('link[data-lx-perf]'))return;const l=document.createElement('link');l.rel='stylesheet';l.href='/luxdot-performance.css?v=1';l.media='(max-width:760px), (prefers-reduced-motion:reduce)';l.dataset.lxPerf='1';document.head.append(l)})();

/* LX-UX-022 shared reading and navigation accessibility. */
(()=>{if(document.querySelector('script[data-lx-reading]'))return;const c=document.createElement('link');c.rel='stylesheet';c.href='/luxdot-accessibility.css?v=22';document.head.append(c);const s=document.createElement('script');s.src='/luxdot-accessibility.js?v=22';s.dataset.lxReading='1';s.defer=true;document.head.append(s)})();

/* LX-UX-023 reading guide and explicit control labels */
(()=>{if(document.querySelector('script[data-lx-guide]'))return;const c=document.createElement('link');c.rel='stylesheet';c.href='/luxdot-reading-guide.css?v=23';document.head.append(c);const s=document.createElement('script');s.src='/luxdot-reading-guide.js?v=23';s.dataset.lxGuide='1';s.defer=true;document.head.append(s)})();
