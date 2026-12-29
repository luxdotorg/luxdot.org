/* LX-UX-023 — explicit localized control labels + in-document research navigation. */
(()=>{"use strict";
const d=document,root=d.documentElement;
const controlLabels={"language":["اختيار اللغة","Choose language","Taal kiezen"],"fullText":["البحث داخل النص الكامل","Search full text","Doorzoek de volledige tekst"],"humanity":["البحث بالاسم أو التصنيف","Search by name or category","Zoek op naam of categorie"],"calendar":["البحث في الرزنامة","Search the calendar","Doorzoek de kalender"],"research":["البحث في فهرس الأبحاث","Search the research index","Doorzoek de onderzoeksindex"],"quran":["البحث عن سورة","Find a surah","Zoek een soera"],"hikma":["البحث داخل النص","Search within the text","Zoek in de tekst"],"civilization":["البحث بالاسم أو المجال أو الأثر","Search by name, field or impact","Zoek op naam, domein of invloed"],"mapSearch":["البحث في خريطة شام وبريدا","Search the Chaam–Breda map","Doorzoek de kaart van Chaam en Breda"],"mapCategory":["تصفية الخريطة حسب التصنيف","Filter map by category","Filter kaart op categorie"],"mapTown":["تصفية الخريطة حسب البلدة","Filter map by town","Filter kaart op plaats"],"belief":["التصفية حسب التقليد","Filter by tradition","Filter op traditie"],"mediaType":["التصفية حسب نوع الوسائط","Filter by media type","Filter op mediatype"],"stance":["التصفية حسب الحالة","Filter by status","Filter op status"],"sort":["ترتيب النتائج","Sort results","Sorteer resultaten"],"email":["البريد الإلكتروني","Email address","E-mailadres"],"password":["كلمة المرور","Password","Wachtwoord"]};
const strings={ar:["في هذا البحث","أقسام البحث","العودة إلى فهرس البحث"],en:["In this research","Research sections","Back to research contents"],nl:["In dit onderzoek","Onderzoekssecties","Terug naar de inhoudsopgave"]};
function locale(){const l=window.LuxNativeShell?.get?.()||window.LuxLang?.get?.()||new URLSearchParams(location.search).get("lang")||root.lang;return window.LuxLang?.supported?.includes(l)?l:(["ar","nl"].includes(l)?l:"en")}
function tr(i){return window.LuxDotLocales24?.get(locale(),i)||(strings[locale()]||strings.en)[i]}
function localizeControls(){const li={ar:0,en:1,nl:2}[locale()]??1;for(const e of d.querySelectorAll("[data-lx-control-label]")){const label=controlLabels[e.dataset.lxControlLabel];if(label)e.setAttribute("aria-label",e.dataset.lxControlLabel==="language"?(window.LuxDotLocales24?.get(locale(),5)||label[li]):label[li])}}
function element(tag,cls,text){const e=d.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function boot(){
 localizeControls();
 const main=d.querySelector("main.dossier,main.re-dossier");if(!main||main.querySelector(".lx-reading-guide")||main.closest("[hidden]"))return;
 const headings=[...main.querySelectorAll(":scope > section > h2,:scope > article > h2")].filter(h=>h.textContent.trim()&&!h.closest("[hidden],[aria-hidden=true]")&&h.getClientRects().length);
 if(headings.length<4||headings.length>20)return;
 const details=element("details","lx-reading-guide");details.id="lx-research-contents";
 const summary=element("summary"),title=element("span","lx-guide-title",tr(0)),total=element("span","lx-guide-count",String(headings.length));summary.append(title,total);details.append(summary);
 const nav=element("nav","lx-guide-nav"),list=element("ol");nav.setAttribute("aria-label",tr(1));nav.append(list);details.append(nav);
 const entries=[];
 for(const [i,h] of headings.entries()){
  if(!h.id){let id="lx-section-"+(i+1),n=1;while(d.getElementById(id))id="lx-section-"+(i+1)+"-"+(n++);h.id=id}
  h.classList.add("lx-guide-target");if(!h.hasAttribute("tabindex"))h.tabIndex=-1;
  const a=element("a",null,h.textContent.trim());a.href="#"+encodeURIComponent(h.id);a.addEventListener("click",()=>{h.focus({preventScroll:true})});const li=element("li");li.append(a);list.append(li);entries.push([a,h]);
 }
 const marker=main.querySelector(":scope > header, :scope > .re-header");if(marker)marker.after(details);else headings[0].parentElement.before(details);
 function update(){localizeControls();title.textContent=tr(0);nav.setAttribute("aria-label",tr(1));details.lang=locale();details.dir=["ar","he","fa"].includes(locale())?"rtl":"ltr";entries.forEach(([a,h])=>{a.textContent=h.innerText.trim()||h.textContent.trim();const lang=h.closest("[lang]")?.lang||document.documentElement.dataset.luxNativeContentLang||null;if(lang)a.lang=lang;else a.removeAttribute("lang");a.dir="auto"})}
 update();d.addEventListener("luxdot-language-ready",update);d.addEventListener("luxlang",update);d.addEventListener("luxdot-locales24-ready",update);
 // Focus and scroll a direct section fragment only when requested; leave other anchors untouched.
 let hash;try{hash=decodeURIComponent(location.hash.slice(1))}catch{};if(hash&&entries.some(([,h])=>h.id===hash)){const h=d.getElementById(hash);h?.scrollIntoView({block:"start"})}
}
d.addEventListener("luxdot-language-ready",localizeControls);d.addEventListener("luxlang",localizeControls);d.addEventListener("luxdot-locales24-ready",localizeControls);
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();
