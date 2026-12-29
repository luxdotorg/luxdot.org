/* LX-KNOWLEDGE-001: public search and recorded knowledge relations. */
(function(root){
"use strict";
const normalize=v=>String(v||"").toLowerCase().normalize("NFKD").replace(/\p{M}/gu,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/[^\p{L}\p{N}\s]/gu," ").replace(/\s+/g," ").trim();
const aliases=[["الضوء","ضوء","نور","light","licht"],["راعوث","روث","ruth","rut"],["الفلسفة","فلسفة","philosophy","filosofie"],["الموسيقا","الموسيقى","موسيقى","music","muziek"],["الذاكرة","ذاكرة","memory","geheugen"],["شام","chaam"],["العلم","العلوم","science","wetenschap"],["الدعم","تبرع","donation","support","steun","donatie"]];
const expand=t=>aliases.find(a=>a.map(normalize).includes(t))?.map(normalize)||[t];
const topical=v=>normalize(v).replace(/نقطة نور/g,"").replace(/luxdot/g,"");
const docText=r=>topical([r.title,...(r.labels||[]),r.lki,r.headings,r.text].join(" "));
const titleText=r=>topical([r.title,...(r.labels||[]),r.lki].join(" "));
const searchCache=new WeakMap();function prepared(r){let v=searchCache.get(r);if(!v){v={title:titleText(r),heading:topical(r.headings),text:docText(r)};searchCache.set(r,v)}return v}
function rank(records,query,domain,confidence){
 const q=normalize(query), terms=q.split(" ").filter(Boolean);
 return records.filter(r=>(!domain||r.domains.includes(domain))&&(!confidence||(confidence==="unassigned"?(!r.confidence||r.confidence==="not-assigned"):r.confidence===confidence))).map(r=>{
  if(!terms.length)return {r,score:1};
  const {title,heading,text}=prepared(r);
  if(r.lki&&normalize(r.lki)===q)return {r,score:1000};
  let score=0;for(const term of terms){let best=0;for(const alias of expand(term)){const has=(hay)=>/^[a-z0-9]+$/.test(alias)?hay.split(" ").some(w=>w===alias||(alias.length>4&&w.startsWith(alias))):hay.includes(alias);best=Math.max(best,has(title)?25:has(heading)?9:has(text)?2:0)}if(!best)return {r,score:0};score+=best}
  if(title.includes(q))score+=20;
  return {r,score};
 }).filter(x=>x.score).sort((a,b)=>b.score-a.score||a.r.href.localeCompare(b.r.href)).map(x=>x.r);
}
const api={normalize,rank};if(typeof module!=="undefined"&&module.exports){module.exports=api;return}root.LuxDotKnowledge=api;
const el=id=>document.getElementById(id);if(!el("kx"))return;
const lang=()=>{const l=new URLSearchParams(location.search).get("lang")||localStorage.getItem("luxdot.lang")||"ar";return ["ar","en","nl"].includes(l)?l:"en"};let locale=lang(),li=({ar:0,en:1,nl:2})[locale];
const L={ar:{title:"مستكشف المعرفة",intro:"ابحث عبر مجالات لوكسدوت، ثم اكتشف العلاقات المسجّلة بين صفحاتها وأبحاثها.",searchLabel:"ابحث عن موضوع أو شخص أو رمز LKI",search:"بحث",domain:"مجال المعرفة",confidence:"درجة الثقة المسجلة",reset:"إزالة الفلاتر",resultsHint:"اختر نتيجة لاستكشاف علاقاتها",network:"شبكة المعرفة",networkIntro:"الروابط البحثية وفروع التنقل المسجّلة؛ لا تعني العلاقة تأكيد فرضية.",select:"اختر نتيجة من القائمة.",more:"عرض المزيد",all:"الكل",unassigned:"غير معيّنة",pages:"صفحة عامة مفهرسة",classified:"مصنّفة بـ SLS",found:"نتيجة",open:"فتح الصفحة",trace:"استكشف العلاقات",none:"لا نتائج. جرّب كلمة أخرى أو أزل الفلاتر.",notags:"بلا تصنيف SLS مسجّل",empty:"لا توجد علاقات مسجّلة لهذه الصفحة.",research:"رابط بحثي مسجّل",parent:"القسم الأعلى",child:"فرع تنقّل",error:"تعذّر تحميل الفهرس. أعد تحميل الصفحة.",placeholder:"الضوء، راعوث، VA01…",focus:"العلاقات مع",quick:["الضوء","راعوث","الفلسفة","شام"],confidenceLabel:"الثقة"},en:{title:"Knowledge explorer",intro:"Search LuxDot's fields of knowledge and explore recorded connections between its pages and research.",searchLabel:"Search a topic, person or LKI code",search:"Search",domain:"Knowledge domain",confidence:"Recorded confidence",reset:"Clear filters",resultsHint:"Select a result to trace its connections",network:"Knowledge network",networkIntro:"Recorded research links and navigation branches; a connection is not proof of a hypothesis.",select:"Select a result from the list.",more:"Show more",all:"All",unassigned:"Unassigned",pages:"public pages indexed",classified:"SLS-classified",found:"results",open:"Open page",trace:"Explore connections",none:"No results. Try another term or clear filters.",notags:"No recorded SLS classification",empty:"No recorded connections for this page.",research:"Recorded research link",parent:"Parent section",child:"Navigation branch",error:"The index could not load. Reload the page.",placeholder:"Light, Ruth, VA01…",focus:"Connections with",quick:["light","Ruth","philosophy","Chaam"],confidenceLabel:"Confidence"},nl:{title:"Kennisverkenner",intro:"Doorzoek de kennisgebieden van LuxDot en bekijk vastgelegde relaties tussen pagina’s en onderzoeken.",searchLabel:"Zoek op onderwerp, persoon of LKI-code",search:"Zoeken",domain:"Kennisgebied",confidence:"Vastgelegde betrouwbaarheid",reset:"Filters wissen",resultsHint:"Kies een resultaat om relaties te bekijken",network:"Kennisnetwerk",networkIntro:"Vastgelegde onderzoekslinks en navigatietakken; een relatie bewijst geen hypothese.",select:"Kies een resultaat uit de lijst.",more:"Meer tonen",all:"Alles",unassigned:"Niet toegekend",pages:"openbare pagina’s geïndexeerd",classified:"SLS-geclassificeerd",found:"resultaten",open:"Pagina openen",trace:"Relaties verkennen",none:"Geen resultaten. Probeer een andere term of wis de filters.",notags:"Geen SLS-classificatie vastgelegd",empty:"Geen vastgelegde relaties voor deze pagina.",research:"Vastgelegde onderzoekslink",parent:"Bovenliggende sectie",child:"Navigatietak",error:"De index kon niet laden. Herlaad de pagina.",placeholder:"Licht, Ruth, VA01…",focus:"Relaties met",quick:["licht","Ruth","filosofie","Chaam"],confidenceLabel:"Betrouwbaarheid"}};
const t=k=>L[locale][k]||k;
document.documentElement.lang=locale;document.documentElement.dir=locale==="ar"?"rtl":"ltr";document.title=t("title")+" · LuxDot";
L.ar.connections="شبكة العلاقات المعرفية";L.en.connections="Knowledge Connections";L.nl.connections="Kennisverbindingen";el("kx-connections").href="/knowledge-graph.html?lang="+locale;L.ar.memory="الذاكرة المؤسسية";L.en.memory="Institutional memory";L.nl.memory="Institutioneel geheugen";el("kx-memory").href="/institutional-memory.html?lang="+locale;L.ar.workbench="منصة أدوات المعرفة";L.en.workbench="Knowledge Workbench";L.nl.workbench="Kenniswerkplaats";el("kx-workbench").href="/knowledge-workbench.html?lang="+locale;L.ar.learn="تعلّم البحث في شبكة المعرفة";L.en.learn="Learn to search the knowledge network";L.nl.learn="Leer zoeken in het kennisnetwerk";el("kx-learn").href="/academy.html?lang="+locale+"#knowledge-search";L.ar.atlasTime="الأطلس الزمني";L.en.atlasTime="Knowledge timeline";L.nl.atlasTime="Kennis-tijdatlas";L.ar.atlasMap="الأطلس الجغرافي العالمي";L.en.atlasMap="World knowledge atlas";L.nl.atlasMap="Wereldkennisatlas";el("kx-time").href="/knowledge-timeline.html?lang="+locale;el("kx-map").href="/world-knowledge-atlas.html?lang="+locale;L.ar.quality="سجل جودة الأبحاث";L.en.quality="Research quality register";L.nl.quality="Register onderzoekskwaliteit";document.querySelectorAll("#kx [data-k]").forEach(n=>n.textContent=t(n.dataset.k));el("kx-quality").href="/research-quality.html?lang="+locale;const input=el("kx-query"),domain=el("kx-domain"),confidence=el("kx-confidence");input.placeholder=t("placeholder");
const make=(tag,txt,cls)=>{let n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
const href=r=>"/"+r.href+"?lang="+locale;
const name=r=>r.labels?.[li]||r.labels?.[1]||r.labels?.[0]||r.title;
let records=[],byPath=new Map(),meta,visible=[],limit=20,selected=null;
function option(select,val,txt){let o=make("option",txt);o.value=val;select.append(o)}
function badge(text,color){let b=make("span",text,"kx-tag");if(color)b.style.borderColor=color;return b}
function tags(r){let f=make("div",undefined,"kx-tags");if(r.lki)f.append(badge(r.lki,"#d5bd79"));for(const id of r.domains.slice(0,5)){const d=meta.domains.find(x=>x.id===id);if(d)f.append(badge(d.labels[li],d.color))}if(!r.domains.length)f.append(badge(t("notags")));if(r.confidence&&r.confidence!=="not-assigned")f.append(badge(t("confidenceLabel")+" "+r.confidence));return f}
function showNetwork(r,scroll=false){
 selected=r.href;document.querySelectorAll(".kx-row").forEach(n=>n.classList.toggle("active",n.dataset.href===selected));
 const focus=el("kx-focus");focus.replaceChildren();let card=make("div",undefined,"kx-focus-card");let a=make("a",name(r));a.href=href(r);card.append(a,tags(r));let work=make("a",t("workbench"));work.href="/knowledge-workbench.html?lang="+locale+"&record="+encodeURIComponent(r.href);let memory=make("a",t("memory"));memory.href="/institutional-memory.html?lang="+locale+"&record="+encodeURIComponent(r.href);card.append(work,memory);focus.append(card);
 const edges=el("kx-edges");edges.replaceChildren();const relations=r.related.filter(x=>byPath.has(x.href));if(!relations.length)edges.append(make("p",t("empty"),"kx-empty"));
 const seen=new Set();for(const e of relations){const key=e.href+"|"+e.kind;if(seen.has(key))continue;seen.add(key);let target=byPath.get(e.href),wrap=make("div",undefined,"kx-edge"),b=make("button",name(target));b.type="button";b.append(make("small",t(e.kind)));b.onclick=()=>showNetwork(target);wrap.append(b);edges.append(wrap)}
 if(scroll&&matchMedia("(max-width:800px)").matches)focus.scrollIntoView({block:"start",behavior:"smooth"});
}
function render(reset=true){
 if(reset)limit=20;
 visible=rank(records,input.value,domain.value,confidence.value);
 el("kx-count").textContent=visible.length+" "+t("found");let box=el("kx-results");box.replaceChildren();
 for(const r of visible.slice(0,limit)){
 let card=make("article",undefined,"kx-row");card.dataset.href=r.href;card.classList.toggle("active",r.href===selected);let a=make("a",name(r),"kx-title");a.href=href(r);let snippet=make("p",(r.headings||r.text||"").slice(0,185));let b=make("button",t("trace"),"kx-graphbtn");b.type="button";b.onclick=()=>showNetwork(r,true);card.append(a,snippet,tags(r),b);box.append(card);
 }
 if(!visible.length)box.append(make("p",t("none"),"kx-empty"));el("kx-more").hidden=visible.length<=limit;
}
const params=new URLSearchParams(location.search);input.value=params.get("q")||"";
let timer;input.addEventListener("input",()=>{clearTimeout(timer);timer=setTimeout(()=>render(),120)});el("kx-form").addEventListener("submit",e=>{e.preventDefault();render()});domain.addEventListener("change",()=>render());confidence.addEventListener("change",()=>render());el("kx-reset").onclick=()=>{input.value="";domain.value="";confidence.value="";render();input.focus()};el("kx-more").onclick=()=>{limit+=20;render(false)};
for(const q of L[locale].quick){let b=make("button",q);b.type="button";b.onclick=()=>{input.value=q;render()};el("kx-quick").append(b)}
Promise.all([fetch("/search-index.json?v=lxknowledge1").then(r=>{if(!r.ok)throw Error();return r.json()}),fetch("/data/knowledge-spectrum.json?v=lxknowledge1").then(r=>{if(!r.ok)throw Error();return r.json()})]).then(([db,m])=>{
 records=db;meta=m;byPath=new Map(records.map(r=>[r.href,r]));option(domain,"",t("all"));domain.options[0].remove();for(const d of meta.domains)option(domain,d.id,d.labels[li]);option(confidence,"",t("all"));confidence.options[0].remove();for(const c of ["A","B","C","D","E","unassigned"])option(confidence,c,c==="unassigned"?t(c):c);
 for(const [n,k] of [[meta.count,"pages"],[meta.classified,"classified"]]){let span=make("span");span.append(make("strong",String(n)),document.createTextNode(t(k)));el("kx-metrics").append(span)}render();const node=byPath.get(params.get("node"));if(node)showNetwork(node);
}).catch(()=>{el("kx-count").textContent=t("error");el("kx-count").classList.add("kx-error")});
})(typeof window!=="undefined"?window:globalThis);
