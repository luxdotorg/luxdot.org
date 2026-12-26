(()=>{'use strict';
const data={
ar:['مجرة الفلسفة','أطلس الفلسفة العالمية','مسارات الفكر ومدارس الفلسفة والمفاهيم عبر الحضارات.','بحث مرجعي متاح','مسارات','شخصيات ومدارس','مفاهيم','المشاريع والأنظمة'],
en:['Philosophy Galaxy','World Philosophy Atlas','Paths of thought, philosophical traditions and concepts across civilizations.','Open research reference','Tracks','Thinkers & schools','Concepts','Projects & Systems'],
nl:['Filosofiemelkweg','Atlas van de wereldfilosofie','Denkstromingen, filosofische tradities en begrippen uit verschillende beschavingen.','Open onderzoeksreferentie','Trajecten','Denkers en scholen','Begrippen','Projecten en systemen'],
de:['Philosophiegalaxie','Atlas der Weltphilosophie','Denkwege, philosophische Schulen und Begriffe verschiedener Kulturen.','Offene Forschungsreferenz','Themenpfade','Denker und Schulen','Begriffe','Projekte und Systeme'],
fr:['Galaxie de la philosophie','Atlas de la philosophie mondiale','Parcours de pensée, écoles et concepts à travers les civilisations.','Référence de recherche ouverte','Parcours','Penseurs et écoles','Concepts','Projets et systèmes'],
es:['Galaxia de la filosofía','Atlas de filosofía mundial','Caminos del pensamiento, escuelas filosóficas y conceptos de distintas civilizaciones.','Referencia de investigación abierta','Itinerarios','Pensadores y escuelas','Conceptos','Proyectos y sistemas'],
tr:['Felsefe Galaksisi','Dünya Felsefe Atlası','Medeniyetler boyunca düşünce yolları, felsefe okulları ve kavramlar.','Açık araştırma kaynağı','Yollar','Düşünürler ve okullar','Kavramlar','Projeler ve sistemler'],
uk:['Галактика філософії','Атлас світової філософії','Шляхи мислення, філософські школи й поняття різних цивілізацій.','Відкрите дослідницьке джерело','Напрями','Мислителі й школи','Поняття','Проєкти й системи'],
pl:['Galaktyka filozofii','Atlas filozofii świata','Drogi myślenia, szkoły i pojęcia filozoficzne różnych cywilizacji.','Otwarte źródło badawcze','Ścieżki','Myśliciele i szkoły','Pojęcia','Projekty i systemy'],
he:['גלקסיית הפילוסופיה','אטלס הפילוסופיה העולמית','דרכי מחשבה, אסכולות פילוסופיות ומושגים בתרבויות שונות.','מקור מחקר פתוח','מסלולים','הוגים ואסכולות','מושגים','מיזמים ומערכות'],
fa:['کهکشان فلسفه','اطلس فلسفه جهان','مسیرهای اندیشه، مکاتب فلسفی و مفاهیم در تمدن‌های گوناگون.','مرجع پژوهشی باز','مسیرها','اندیشمندان و مکاتب','مفاهیم','پروژه‌ها و سامانه‌ها'],
hi:['दर्शन की आकाशगंगा','विश्व दर्शन एटलस','विभिन्न सभ्यताओं के चिंतन मार्ग, दार्शनिक परंपराएँ और अवधारणाएँ।','खुला शोध संदर्भ','मार्ग','विचारक और मत','अवधारणाएँ','परियोजनाएँ और प्रणालियाँ'],
id:['Galaksi Filsafat','Atlas Filsafat Dunia','Jalur pemikiran, aliran filsafat, dan konsep lintas peradaban.','Referensi riset terbuka','Jalur','Pemikir dan aliran','Konsep','Proyek dan sistem'],
zh:['哲学星系','世界哲学图谱','探索各文明的思想路径、哲学流派与概念。','开放研究参考','研究路径','思想家与流派','概念','项目与系统'],
pt:['Galáxia da filosofia','Atlas da filosofia mundial','Caminhos do pensamento, escolas filosóficas e conceitos de diversas civilizações.','Referência de pesquisa aberta','Percursos','Pensadores e escolas','Conceitos','Projetos e sistemas'],
sw:['Galaksi ya falsafa','Atlasi ya falsafa ya dunia','Njia za mawazo, mikondo ya falsafa na dhana katika ustaarabu mbalimbali.','Rejea wazi ya utafiti','Njia','Wanafikra na mikondo','Dhana','Miradi na mifumo'],
ku:['Galaksiya felsefeyê','Atlasa felsefeya cîhanê','Rêyên ramanê, dibistanên felsefeyê û têgehên şaristaniyên cuda.','Çavkaniya lêkolînê ya vekirî','Rê','Ramanvan û dibistan','Têgeh','Proje û pergal'],
jv:['Galaksi Filsafat','Atlas Filsafat Donya','Lelaku pikir, aliran filsafat lan konsep ing manéka peradaban.','Rujukan panaliten kabuka','Lelaku','Pamikir lan aliran','Konsep','Proyèk lan sistem']
};
const copy=l=>data[l]||data.en;
const url=(lang,hash='')=>'/philosophy-atlas.html?lang='+encodeURIComponent(data[lang]?lang:'en')+hash;
const getLang=()=>{const q=new URLSearchParams(location.search).get('lang'),l=window.LuxLang?.get?.()||document.documentElement.lang;return data[q]?q:data[l]?l:'en'};
const meta={code:'LX-PHI',launch:'2026-12-18',counts:[16,29,24],total:69,art:'/assets/system-art/philosophy.webp',copy,url,data};
if(typeof module==='object'&&module.exports){module.exports=meta;return}
window.LuxDotPhilosophy=meta;
function render(){
 const lang=getLang(),v=copy(lang),card=document.getElementById('luxdotPhilosophyGalaxyCard');
 if(card){card.href=url(lang);card.lang=lang;card.dir=['ar','he','fa'].includes(lang)?'rtl':'ltr';card.dataset.luxLocalized=lang;card.querySelector('h2').textContent=v[0];card.querySelector('p').textContent=v[2];card.setAttribute('aria-label',v[0]);const pet=document.getElementById('luxdotPetGalaxyCard');if(pet&&pet.nextElementSibling!==card)pet.after(card)}
 document.querySelectorAll('[data-phi-label]').forEach(n=>{n.textContent=v[Number(n.dataset.phiLabel)];n.lang=lang});
 if(document.querySelector('.lx-phi-hero')){document.querySelectorAll('main a[href]').forEach(a=>{const u=new URL(a.getAttribute('href'),location.href);if(u.origin!==location.origin)return;if(/^\/(?:phi-\d\d|philosophy-atlas|philosophy-galaxy)(?:\.html)?\/?$/.test(u.pathname)){u.searchParams.set('lang',lang);a.href=u.pathname+u.search+u.hash}})}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render,{once:true});else render();
document.addEventListener('luxdotbuild',render);
})();
