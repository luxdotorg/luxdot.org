const assert=require("node:assert/strict"),fs=require("fs");
const js=fs.readFileSync("luxdot-accessibility.js","utf8"),css=fs.readFileSync("luxdot-accessibility.css","utf8"),shell=fs.readFileSync("site-shell.js","utf8"),utility=fs.readFileSync("luxdot-symbol-ui.js","utf8"),tree=fs.readFileSync("luxdot-navigation-tree.js","utf8");
for(const x of ["luxdot-accessibility.css?v=22","luxdot-accessibility.js?v=22","document.createElement('dialog')","o.showModal()","o.addEventListener('close'","returnFocus?.focus","luxSearchStatus","aria-label","aria-controls"])assert(shell.includes(x),x);
for(const x of ["data-lx-reading-open","إعدادات القراءة","Reading settings","Leesinstellingen"])assert((utility+js).includes(x),x);
for(const x of ["luxdot.reading.v1","localStorage.setItem","size:","contrast:","motion:","dialog.showModal()","main.focus","aria-labelledby","aria-describedby","returnTo?.focus","lx-main-navigation"])assert(js.includes(x),x);
assert(!/fetch\(|XMLHttpRequest|sendBeacon/.test(js));
for(const x of ["@media(max-width:680px)","@media(max-width:320px)","prefers-reduced-motion","data-lx-reading-size=large","data-lx-reading-size=largest","data-lx-reading-contrast=high","data-lx-reading-motion=reduce","focus-visible","min-height:44px","scroll-padding-block-start","@media print","#luxSearchOverlay[open]"])assert(css.includes(x),x);
assert(tree.includes("e.querySelector('.lux-tree-group')?.focus"));
console.log("Stage 22: shared skip link, localized reading settings, local-only storage, modal search, focus restore, narrow-screen controls, responsive styling and reduced motion contract.");
