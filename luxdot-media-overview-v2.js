(()=>{'use strict';
const copy={
ar:{title:'العروض التعريفية — من هو لوكسدوت؟',description:'عرض مؤسسي مصوّر يشرح رسالة لوكسدوت ومنهجه ومنظوماته الست ومشاريعه الحالية. اختر لغة العرض، وافتح نسخة PDF أو نزّل الملف القابل للتعديل.',archive:'الملفات التعريفية السابقة',jump:'العروض بثلاث لغات ↓'},
en:{title:'Corporate presentations — Who is LuxDot?',description:'An illustrated overview of LuxDot’s purpose, method, six systems and current projects. Choose a language, view the PDF or download the editable deck.',archive:'Previous profile materials',jump:'Presentations in three languages ↓'},
nl:{title:'Presentaties — Wie is LuxDot?',description:'Een geïllustreerd overzicht van de missie, methode, zes systemen en huidige projecten van LuxDot. Kies een taal, bekijk de pdf of download de bewerkbare presentatie.',archive:'Eerdere profielbestanden',jump:'Presentaties in drie talen ↓'}
};
const params=new URLSearchParams(location.search);
const requested=(params.get('lang')||document.documentElement.lang||'ar').split('-')[0];
if(!copy[requested])return;
document.querySelectorAll('[data-lx-overview-copy]').forEach(el=>{const key=el.dataset.lxOverviewCopy;if(copy[requested][key]){el.textContent=copy[requested][key];el.lang=requested;el.dir=requested==='ar'?'rtl':'ltr'}});
})();
