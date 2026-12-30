(function(){
'use strict';
const keys=['title','chrono','places','all','fallback'];
const raw={
 ar:'أطلس شام وبريدا · مراجعة المصادر|التسلسل الزمني|ملفات المواقع|الكل|المحتوى الموثق متاح بالعربية والإنجليزية والهولندية؛ تظهر النسخة الإنجليزية هنا.',
 en:'Chaam & Breda atlas · source review|Timeline|Place dossiers|All|Reviewed content is available in Arabic, English and Dutch; the English edition is shown here.',
 nl:'Atlas Chaam & Breda · broncontrole|Tijdlijn|Locatiedossiers|Alle|Gecontroleerde inhoud is beschikbaar in Arabisch, Engels en Nederlands; hier staat de Engelse editie.',
 de:'Atlas Chaam und Breda · Quellenprüfung|Zeitleiste|Ortsdossiers|Alle|Geprüfte Inhalte sind auf Arabisch, Englisch und Niederländisch verfügbar; hier erscheint die englische Fassung.',
 fr:'Atlas de Chaam et Breda · examen des sources|Chronologie|Dossiers des lieux|Tous|Le contenu vérifié est disponible en arabe, anglais et néerlandais ; la version anglaise est affichée.',
 es:'Atlas de Chaam y Breda · revisión de fuentes|Cronología|Fichas de lugares|Todos|El contenido revisado está disponible en árabe, inglés y neerlandés; se muestra la edición inglesa.',
 tr:'Chaam ve Breda atlası · kaynak incelemesi|Zaman çizelgesi|Yer dosyaları|Tümü|İncelenen içerik Arapça, İngilizce ve Hollandaca mevcuttur; burada İngilizce sürüm gösterilir.',
 uk:'Атлас Шама і Бреди · перевірка джерел|Хронологія|Досьє місць|Усі|Перевірений зміст доступний арабською, англійською та нідерландською; тут англійська версія.',
 pl:'Atlas Chaam i Bredy · przegląd źródeł|Oś czasu|Akta miejsc|Wszystkie|Zweryfikowana treść dostępna jest po arabsku, angielsku i niderlandzku; pokazano wersję angielską.',
 he:'אטלס שאם וברדה · בדיקת מקורות|ציר זמן|תיקי מקומות|הכול|התוכן שנבדק זמין בערבית, באנגלית ובהולנדית; כאן מוצגת הגרסה האנגלית.',
 fa:'اطلس شام و بردا · بازبینی منابع|خط زمانی|پرونده‌های مکان‌ها|همه|محتوای بررسی‌شده به عربی، انگلیسی و هلندی موجود است؛ نسخه انگلیسی نمایش داده می‌شود.',
 hi:'चाम और ब्रेडा एटलस · स्रोत समीक्षा|समयरेखा|स्थान विवरण|सभी|समीक्षित सामग्री अरबी, अंग्रेज़ी और डच में उपलब्ध है; यहाँ अंग्रेज़ी संस्करण दिखाया गया है।',
 id:'Atlas Chaam dan Breda · tinjauan sumber|Linimasa|Berkas tempat|Semua|Konten yang ditinjau tersedia dalam bahasa Arab, Inggris, dan Belanda; edisi Inggris ditampilkan.',
 zh:'沙姆与布雷达图集 · 来源审查|时间线|地点档案|全部|已审查内容提供阿拉伯语、英语和荷兰语；此处显示英语版本。',
 pt:'Atlas de Chaam e Breda · revisão de fontes|Cronologia|Dossiês de locais|Todos|O conteúdo revisto está disponível em árabe, inglês e neerlandês; mostra-se a edição inglesa.',
 sw:'Atlasi ya Chaam na Breda · ukaguzi wa vyanzo|Mfuatano wa wakati|Majalada ya maeneo|Zote|Maudhui yaliyokaguliwa yanapatikana kwa Kiarabu, Kiingereza na Kiholanzi; toleo la Kiingereza linaonyeshwa.',
 ku:'Atlasa Chaam û Breda · kontrola çavkaniyan|Rêza demê|Dosyeyên cihan|Hemû|Naveroka kontrolkirî bi erebî, îngilîzî û holendî heye; li vir weşana îngilîzî tê nîşandan.',
 jv:'Atlas Chaam lan Breda · pamriksan sumber|Urutan wektu|Berkas papan|Kabeh|Isine wis dipriksa ing basa Arab, Inggris lan Walanda; versi Inggris ditampilake.'
};
const packs={};for(const [l,s] of Object.entries(raw)){const v=s.split('|');if(v.length!==keys.length)throw Error('LX42 '+l);packs[l]=Object.fromEntries(keys.map((k,i)=>[k,v[i]]))}
// The shared registry determines which 18 languages are selectable.
const languages=['ar','en','nl','de','fr','es','tr','uk','pl','he','fa','hi','id','zh','pt','sw','ku','jv'];
const api={keys,packs,languages,lookup:(l,k)=>packs[l]?.[k]||packs.en[k]||k};
if(typeof module==='object'&&module.exports)module.exports=api;else window.LuxDotLocalAtlas42Locales=api;
})();
