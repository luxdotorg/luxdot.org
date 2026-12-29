/* LX-UX-022: shared, optional visitor reading preferences. Local only. */
(()=>{"use strict";
const d=document,root=d.documentElement,key="luxdot.reading.v1";
if(d.getElementById("lx-reading-dialog"))return;
const labels={
ar:["إعدادات القراءة","الانتقال إلى المحتوى","القائمة الرئيسية","اختيار اللغة","بحث لوكسدوت","حجم نص القراءة","قياسي","أكبر","أكبر بكثير","تباين أعلى للنصوص","تقليل الحركة الزخرفية","استعادة الافتراضي","إغلاق","تُحفظ اختيارات القراءة على هذا الجهاز فقط."],
en:["Reading settings","Skip to content","Main menu","Choose language","Search LuxDot","Reading text size","Standard","Larger","Largest","Higher text contrast","Reduce decorative motion","Reset defaults","Close","Reading preferences are stored only on this device."],
nl:["Leesinstellingen","Ga naar de inhoud","Hoofdmenu","Taal kiezen","Zoeken in LuxDot","Tekstgrootte","Standaard","Groter","Grootst","Hoger tekstcontrast","Minder decoratieve beweging","Herstel standaard","Sluiten","Leesvoorkeuren worden alleen op dit apparaat opgeslagen."]
};
const lang=()=>window.LuxNativeShell?.get?.()||window.LuxLang?.get?.()||new URLSearchParams(location.search).get("lang")||root.lang;
const tr=i=>window.LuxDotLocales24?.get(lang(),i+2)||(labels[lang()]||labels.en)[i];
const defaults=()=>({size:"standard",contrast:false,motion:false});
let state=defaults();try{const p=JSON.parse(localStorage.getItem(key)||"null");if(p&&typeof p==="object"){state.size=["standard","large","largest"].includes(p.size)?p.size:"standard";state.contrast=p.contrast===true;state.motion=p.motion===true}}catch{}
function apply(save=false){root.dataset.lxReadingSize=state.size;root.dataset.lxReadingContrast=state.contrast?"high":"standard";root.dataset.lxReadingMotion=state.motion?"reduce":"system";if(save)try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
apply();
function el(tag,cl,txt){let e=d.createElement(tag);if(cl)e.className=cl;if(txt!==undefined)e.textContent=txt;return e}
function boot(){
 const header=d.querySelector(".lux-header-43108");if(!header||d.getElementById("lx-reading-dialog"))return;
 const main=d.querySelector("main,[role=main],[data-lux-native-content]");let skip;
 if(main){skip=el("a","lx-skip");skip.href="#"+(main.id||"lx-main-content");if(!main.id)main.id="lx-main-content";skip.onclick=e=>{e.preventDefault();if(!main.hasAttribute("tabindex"))main.tabIndex=-1;main.focus({preventScroll:true});main.scrollIntoView({block:"start",behavior:"instant"})};d.body.prepend(skip)}
 const dialog=el("dialog","lx-reading");dialog.id="lx-reading-dialog";dialog.setAttribute("aria-labelledby","lx-reading-title");dialog.setAttribute("aria-describedby","lx-reading-note");
 const panel=el("div","lx-reading-panel"),head=el("div","lx-reading-head"),title=el("h2");title.id="lx-reading-title";const close=el("button","lx-reading-close","×");close.type="button";head.append(title,close);
 const sizeLabel=el("label","lx-reading-field"),sizeText=el("span");const size=el("select");size.id="lx-reading-size";sizeLabel.htmlFor=size.id;const sizes=["standard","large","largest"];for(const v of sizes){const opt=el("option");opt.value=v;size.append(opt)}sizeLabel.append(sizeText,size);
 function choice(id){const l=el("label","lx-reading-check"),input=el("input"),span=el("span");input.type="checkbox";input.id=id;l.append(input,span);return [l,input,span]}
 const [contrastRow,contrast,contrastText]=choice("lx-reading-contrast"),[motionRow,motion,motionText]=choice("lx-reading-motion");
 const note=el("p","lx-reading-note");note.id="lx-reading-note";const reset=el("button","lx-reading-reset");reset.type="button";panel.append(head,sizeLabel,contrastRow,motionRow,note,reset);dialog.append(panel);d.body.append(dialog);
 let returnTo=null;
 function sync(){size.value=state.size;contrast.checked=state.contrast;motion.checked=state.motion}
 function locale(){if(skip)skip.textContent=tr(1);const l=window.LuxLang?.supported?.includes(lang())?lang():(labels[lang()]?lang():"en");dialog.lang=l;dialog.dir=["ar","he","fa"].includes(l)?"rtl":"ltr";title.textContent=tr(0);sizeText.textContent=tr(5);[...size.options].forEach((o,i)=>o.textContent=tr(i+6));contrastText.textContent=tr(9);motionText.textContent=tr(10);reset.textContent=tr(11);close.setAttribute("aria-label",tr(12));note.textContent=tr(13);const nav=header.querySelector(".lux-main-nav"),menu=header.querySelector(".lux-menu-toggle"),lb=header.querySelector(".lux-lang-btn"),search=header.querySelector(".lux-search-open");if(nav){nav.id="lx-main-navigation";nav.setAttribute("aria-label",tr(2))}if(menu){menu.setAttribute("aria-controls","lx-main-navigation");menu.setAttribute("aria-label",tr(2))}if(lb){lb.setAttribute("aria-label",tr(3)+" · "+l.toUpperCase());lb.setAttribute("aria-controls","lx-site-languages")}const lm=header.querySelector(".lux-lang-menu");if(lm){lm.id="lx-site-languages";lm.removeAttribute("role");lm.setAttribute("aria-label",tr(3))}if(search){search.setAttribute("aria-label",tr(4));search.setAttribute("aria-haspopup","dialog");search.setAttribute("aria-controls","luxSearchOverlay")}header.querySelectorAll(".lux-main-nav a[data-bi-key]").forEach(a=>{if(a.classList.contains("active"))a.setAttribute("aria-current","page")});}
 function open(trigger){if(dialog.open)return;returnTo=trigger;const utility=trigger.closest("details");if(utility){utility.open=false;returnTo=utility.querySelector("summary")||trigger}locale();sync();dialog.showModal();size.focus()}
 function closeDialog(){if(dialog.open)dialog.close()}
 close.onclick=closeDialog;dialog.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();closeDialog()}});dialog.addEventListener("click",e=>{if(e.target===dialog)closeDialog()});dialog.addEventListener("close",()=>{returnTo?.focus({preventScroll:true});returnTo=null});
 size.onchange=()=>{state.size=size.value;apply(true)};contrast.onchange=()=>{state.contrast=contrast.checked;apply(true)};motion.onchange=()=>{state.motion=motion.checked;apply(true)};reset.onclick=()=>{state=defaults();apply(true);sync();size.focus()};
 d.addEventListener("click",e=>{const b=e.target.closest?.("[data-lx-reading-open]");if(b){e.preventDefault();open(b)}});
 d.addEventListener("luxdot-language-ready",locale);d.addEventListener("luxlang",locale);d.addEventListener("luxdot-locales24-ready",locale);
 locale();sync();
}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();
