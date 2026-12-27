(()=>{'use strict';
const copy={
ar:{title:'العروض التعريفية — من هو لوكسدوت؟',description:'عرض مؤسسي مصوّر محدّث في 27 ديسمبر 2026 يشرح رسالة لوكسدوت ومنهجه وبنيته الجديدة ومنظوماته الست وتطوراته المنشورة، بما فيها مجرة الموسيقا والصوت. اختر لغة العرض، وافتح نسخة PDF أو نزّل الملف القابل للتعديل.',archive:'الملفات التعريفية السابقة',jump:'العروض بثلاث لغات ↓'},
en:{title:'Corporate presentations — Who is LuxDot?',description:'Updated 27 December 2026: an illustrated overview of LuxDot’s purpose, method, new knowledge architecture, six systems and published developments including Music & Sound. Choose a language, view the PDF or download the editable deck.',archive:'Previous profile materials',jump:'Presentations in three languages ↓'},
nl:{title:'Presentaties — Wie is LuxDot?',description:'Bijgewerkt op 27 december 2026: een geïllustreerd overzicht van de missie, methode, nieuwe kennisstructuur, zes systemen en gepubliceerde ontwikkelingen, inclusief Muziek en Geluid. Kies een taal, bekijk de pdf of download de bewerkbare presentatie.',archive:'Eerdere profielbestanden',jump:'Presentaties in drie talen ↓'}
};
const params=new URLSearchParams(location.search);
const requested=(params.get('lang')||document.documentElement.lang||'ar').split('-')[0];
if(!copy[requested])return;
document.querySelectorAll('[data-lx-overview-copy]').forEach(el=>{const key=el.dataset.lxOverviewCopy;if(copy[requested][key]){el.textContent=copy[requested][key];el.lang=requested;el.dir=requested==='ar'?'rtl':'ltr'}});
})();
