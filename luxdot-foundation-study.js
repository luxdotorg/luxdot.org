/* Switch only the study's authored language and keep internal reader navigation localized. */
(()=>{
"use strict";
const main=document.querySelector(".bs-main");
if(!main)return;
const text={
 ar:{library:"المكتبة",foundation:"الكتب الأحد عشر",study:"دراسة موسّعة",author:"المؤلف والسياق",summary:"ملخص الكتاب",ideas:"الأفكار الأساسية",critical:"قراءة نقدية",practice:"تمرين لوكسدوت",related:"تقاطع معرفي في لوكسدوت",sources:"المصادر والطبعات",gutenberg:"النص الكامل في المصدر",publisher:"صفحة الناشر والوصول المشروع",edition:"مرجع الطبعة والوصول",sourceButton:"الانتقال إلى المصدر",note:"هذه دراسة تحريرية أصلية وليست النص الكامل. الروابط الخارجية تتبع شروط مصادرها.",relatedNote:"روابط موضوعية للمقارنة، لا إثبات لعلاقة تاريخية أو صحة الادعاءات.",cover:"مصدر الغلاف",noteEnglish:"",prev:"الكتاب السابق",next:"الكتاب التالي",index:"العودة إلى الرف",editionHeading:"الطبعة والوصول"},
 en:{library:"Library",foundation:"The eleven books",study:"Extended study",author:"Author and context",summary:"Book overview",ideas:"Key ideas",critical:"Critical reading",practice:"LuxDot exercise",related:"LuxDot knowledge connections",sources:"Sources and editions",gutenberg:"Complete text at source",publisher:"Publisher and lawful access",edition:"Edition and access reference",sourceButton:"Go to source",note:"This is an original editorial study, not the full book. External links remain subject to their own terms.",relatedNote:"Topical connections for comparison, not proof of historical influence or truth.",cover:"Cover source",noteEnglish:"",prev:"Previous book",next:"Next book",index:"Back to shelf",editionHeading:"Edition and access"},
 nl:{library:"Bibliotheek",foundation:"De elf boeken",study:"Uitgebreide studie",author:"Auteur en context",summary:"Boekoverzicht",ideas:"Kernideeën",critical:"Kritische lezing",practice:"LuxDot-oefening",related:"LuxDot-kennisverbanden",sources:"Bronnen en edities",gutenberg:"Volledige tekst bij de bron",publisher:"Uitgever en legale toegang",edition:"Editie en toegang",sourceButton:"Open bron",note:"Dit is een oorspronkelijke redactionele studie, niet het volledige boek. Externe links hebben eigen voorwaarden.",relatedNote:"Thematische verbanden voor vergelijking, geen bewijs voor historische invloed of juistheid.",cover:"Bron van de omslag",noteEnglish:"De uitgebreide studie wordt voorlopig in het Engels weergegeven.",prev:"Vorig boek",next:"Volgend boek",index:"Terug naar boekenplank",editionHeading:"Editie en toegang"}
};
function current(){return window.LuxLang?.get?.()||new URLSearchParams(location.search).get("lang")||document.documentElement.lang||"ar"}
function render(){
 let site=current(),lang=Object.hasOwn(text,site)?site:"en",content=lang==="ar"?"ar":"en";
 main.lang=lang;main.dir=content==="ar"?"rtl":"ltr";
 for(const n of main.querySelectorAll("[data-bs-lang]"))n.hidden=n.dataset.bsLang!==content;
 for(const n of main.querySelectorAll("[data-bs-ui]")){let t=text[lang][n.dataset.bsUi];if(t!==undefined){n.textContent=t;if(n.dataset.bsUi==="noteEnglish")n.hidden=!t}}
 for(const a of main.querySelectorAll("a[data-bs-local]")){let url=new URL(a.getAttribute("href"),location.origin);url.searchParams.set("lang",site);url.searchParams.delete("luxembed");a.href=url.pathname+url.search+url.hash}
 const title=main.querySelector("h1 [data-bs-lang]:not([hidden])");if(title)document.title=title.textContent+" · LuxDot";
}
for(const img of main.querySelectorAll(".bs-cover img")){const fallback=()=>{img.hidden=true;img.parentElement.querySelector(".bs-cover-fallback").hidden=false};img.addEventListener("error",fallback);if(img.complete&&!img.naturalWidth)fallback()}
render();document.addEventListener("luxlang",render);document.addEventListener("luxdot-language-ready",render);
})();
