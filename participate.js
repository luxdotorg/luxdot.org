/* LuxDot — institutional and community participation. All draft generation is local. */
(function(root){
"use strict";
const roles=["public","research","culture","nonprofit","volunteer","other"],topicsByRole={
 public:["dialogue","pilot","resources"],research:["jointResearch","review","learning","dialogue"],culture:["learning","community","dialogue"],nonprofit:["community","pilot","resources","dialogue"],volunteer:["review","translation","accessibility","learning","technical","community"],other:["dialogue","review","learning","community"]
};
const DATA={
ar:{
 title:"الشراكات والمشاركة",intro:"لنبنِ معاً معرفةً مفتوحةً موثّقة، ونحوّلها إلى تعلم ومسؤولية مشتركة.",start:"ابدأ حوار تعاون",media:"المركز الإعلامي",partners:"التعاون المؤسسي",partnersIntro:"نرحب بالحوار مع المؤسسات التي تتقاطع أهدافها مع مشروع نقطة نور.",contribute:"المساهمة المجتمعية والمعرفية",contributeIntro:"ساهم حسب اهتمامك ووقتك دون التزام مالي أو عضوية تلقائية.",process:"كيف يبدأ التعاون؟",scope:"أي تعاون رسمي يحتاج توافقاً ومراجعة وتوثيقاً. لا تمنح المشاركة أو المساهمة صفة عضوية أو صلاحيات تلقائية.",contact:"جهّز رسالة اهتمام بالتعاون",contactIntro:"اختر صفتك والمجال الذي تود مناقشته. ستنشأ مسودة مناسبة باللغة المختارة، تراجعها وترسلها بنفسك من بريدك.",role:"صفتك",topic:"مجال الاهتمام",note:"ملاحظات إضافية (اختياري)",privacy:"لا تضع بيانات حساسة. المسودة تُنشأ في متصفحك ولا تُرسل أو تخزّن عبر هذه الصفحة.",subject:"عنوان الرسالة",body:"معاينة الرسالة",mail:"فتح تطبيق البريد",copy:"نسخ المسودة",recipient:"إلى",copied:"تم نسخ المسودة. يمكنك لصقها في بريدك.",copyFallback:"حدد نص المسودة وانسخه يدوياً، أو افتح تطبيق البريد.",transparent:"الشفافية المؤسسية",registerTitle:"سجل الشراكات الموثقة",registerEmpty:"لا توجد اتفاقيات منشورة وموثقة في هذا السجل حتى الآن. الدعوة للتعاون لا تعني قيام شراكة، وظهور الجهات مستقبلاً يتطلب موافقتها وتوثيق نطاق التعاون.",legal:"الشؤون القانونية والتأسيس",mediaDesc:"المواد التعريفية والعروض بثلاث لغات.",support:"دعم التشغيل والشفافية المالية",supportDesc:"دعم اختياري منفصل عن التعاون، دون امتيازات للمتبرع.",quality:"سجل جودة الأبحاث",qualityDesc:"المعايير والتوثيق وحالة مراجعة الادعاءات.",covenant:"ميثاق المعرفة المفتوحة",covenantDesc:"المبادئ التي نسترشد بها.",select:"ناقش التعاون",volunteer:"أبدِ اهتمامك",correct:"افتح بوابة المراجعة",supportAction:"اذهب إلى صفحة الدعم",
 roleNames:{public:"جهة حكومية أو عامة",research:"جامعة أو مؤسسة بحثية",culture:"مؤسسة تعليمية أو ثقافية",nonprofit:"مؤسسة خيرية أو مجتمعية",volunteer:"مساهم أو متطوع مستقل",other:"جهة أو شخص آخر"},
 topics:{dialogue:"لقاء تعريفي وتبادل الأفكار",pilot:"مشروع تجريبي مشترك",resources:"دعم تشغيلي أو موارد مؤسسية",jointResearch:"بحث أو توثيق مشترك",review:"مراجعة المصادر والادعاءات",learning:"التعلم وإعداد المواد التعليمية",community:"المشاركة المجتمعية والتواصل",translation:"الترجمة والمراجعة اللغوية",accessibility:"إتاحة المعرفة وتجربة الاستخدام",technical:"التطوير التقني والأدوات"},
 partnersCards:[
 ["public","الجهات العامة والبلديات","الحوار حول احتياجات المجتمع والتعلّم والإدماج ومبادرات المنفعة العامة.","charter"],
 ["research","الجامعات ومراكز البحث","تعاون بحثي قابل للمراجعة، مصادر موثوقة ومناهج تقييم الأدلة.","science"],
 ["culture","المكتبات والمدارس والمؤسسات الثقافية","تطوير موارد التعلم والمعرفة متعددة اللغات والتبادل الثقافي.","reading"],
 ["nonprofit","المنظمات الخيرية والمجتمعية","مبادرات مجتمعية، موارد، وخبرات في خدمة المعرفة والكرامة الإنسانية.","field"]
 ],
 contributions:[
 ["volunteer","شارك بخبرتك","المراجعة البحثية والترجمة وتحسين الإتاحة والمواد التعليمية أو التطوير التقني.","symbols"],
 ["corrections","صحّح أو اقترح","أرسل ملاحظة على ادعاء محدد أو مصدر؛ لا يلزم أن تتفق معنا لتساهم.","decision"],
 ["support","ادعم التشغيل","تبرع طوعي للمصاريف التشغيلية؛ لا اشتراك ولا شراء خدمة ولا ميزة مقابل التبرع.","spectrum"]
 ],
 steps:[["التعارف","نحدد الاهتمام المتبادل، دون التزام مسبق."],["تحديد النطاق","نتفق على العمل والموارد، وأسلوب المراجعة والخصوصية."],["التوثيق والمتابعة","يبدأ تنفيذ ما اتُّفق عليه بعد المراجعة؛ تنشر النتائج أو الاتفاقات فقط عند الإذن."]],
 draftSubject:"لوكسدوت — اهتمام بالتعاون",
 greeting:"إلى فريق نقطة نور (LuxDot)،\nتحية طيبة،",
 opening:"أرغب في بدء حوار للتعرف إلى إمكانات التعاون مع مشروع لوكسدوت.",
 roleLine:"الصفة",topicLine:"مجال الاهتمام",noteLine:"ملاحظات إضافية",closing:"يسعدني مناقشة نطاق تعاون ممكن والخطوات التالية، دون التزام مسبق.\nمع التحية"
},
en:{
 title:"Partnerships & participation",intro:"Build open, documented knowledge together and turn it into shared learning and responsibility.",start:"Start a collaboration conversation",media:"Media center",partners:"Institutional collaboration",partnersIntro:"We welcome conversations with institutions whose goals align with LuxDot.",contribute:"Community and knowledge contributions",contributeIntro:"Contribute according to your interests and time, without financial commitment or automatic membership.",process:"How does collaboration begin?",scope:"Formal cooperation requires mutual agreement, review and documentation. Participation does not automatically confer membership or authority.",contact:"Prepare an expression of interest",contactIntro:"Choose your role and the area you wish to discuss. A draft in the selected language is prepared for you to review and send from your own email.",role:"Your role",topic:"Area of interest",note:"Additional notes (optional)",privacy:"Do not enter sensitive information. The draft is created in your browser and is not sent or stored through this page.",subject:"Email subject",body:"Draft preview",mail:"Open email app",copy:"Copy draft",recipient:"To",copied:"Draft copied. You can paste it into your email.",copyFallback:"Select and copy the draft manually, or open your email app.",transparent:"Institutional transparency",registerTitle:"Documented partnership register",registerEmpty:"No documented agreements have been published in this register yet. An invitation is not a confirmed partnership. Future listings require permission and documentation of the collaboration scope.",legal:"Legal affairs & establishment",mediaDesc:"Project profiles and presentations in three languages.",support:"Operational support & financial transparency",supportDesc:"Voluntary support separate from collaboration, without donor privileges.",quality:"Research Quality Register",qualityDesc:"Standards, documentation and scoped claim reviews.",covenant:"Open Knowledge Covenant",covenantDesc:"The principles that guide our work.",select:"Discuss collaboration",volunteer:"Express interest",correct:"Open review portal",supportAction:"Go to support",
 roleNames:{public:"Government or public institution",research:"University or research institution",culture:"Educational or cultural institution",nonprofit:"Charity or community organisation",volunteer:"Independent contributor or volunteer",other:"Other person or organisation"},
 topics:{dialogue:"Introductory meeting and exchange of ideas",pilot:"Joint pilot project",resources:"Operational support or institutional resources",jointResearch:"Joint research or documentation",review:"Reviewing sources and claims",learning:"Learning and educational materials",community:"Community participation and outreach",translation:"Translation and language review",accessibility:"Knowledge accessibility and user experience",technical:"Technical development and tools"},
 partnersCards:[
 ["public","Public bodies & municipalities","Dialogue about community needs, learning, inclusion and public-benefit initiatives.","charter"],
 ["research","Universities & research centres","Reviewable research collaboration, reliable sources and evidence assessment.","science"],
 ["culture","Libraries, schools & cultural institutions","Multilingual learning resources and cultural exchange.","reading"],
 ["nonprofit","Charities & community organisations","Community initiatives, resources and expertise in knowledge and human dignity.","field"]
 ],
 contributions:[
 ["volunteer","Share your expertise","Research review, translation, accessibility, learning materials or technical development.","symbols"],
 ["corrections","Correct or suggest","Raise a specific claim or source for review; you do not have to agree with us to contribute.","decision"],
 ["support","Support operations","Voluntary contributions to operating expenses; no subscription, service purchase or donor advantage.","spectrum"]
 ],
 steps:[["Introduction","Identify mutual interests without prior commitment."],["Define scope","Agree on work, resources, review and privacy."],["Document & follow up","Begin agreed work after review; publish results or agreements only with permission."]],
 draftSubject:"LuxDot — expression of interest in collaboration",
 greeting:"Dear LuxDot team,",
 opening:"I would like to start a conversation about possible collaboration with the LuxDot project.",
 roleLine:"Role",topicLine:"Area of interest",noteLine:"Additional notes",closing:"I would welcome a discussion of possible scope and next steps, without prior commitment.\nKind regards"
},
nl:{
 title:"Samenwerking & deelname",intro:"Bouw samen open, gedocumenteerde kennis en zet die om in gezamenlijk leren en verantwoordelijkheid.",start:"Start een gesprek over samenwerking",media:"Mediacentrum",partners:"Institutionele samenwerking",partnersIntro:"We staan open voor gesprekken met instellingen waarvan de doelen aansluiten bij LuxDot.",contribute:"Maatschappelijke en kennisbijdragen",contributeIntro:"Draag bij naar interesse en beschikbare tijd, zonder financiële verplichting of automatisch lidmaatschap.",process:"Hoe begint samenwerking?",scope:"Formele samenwerking vereist wederzijdse overeenstemming, beoordeling en documentatie. Deelname geeft niet automatisch lidmaatschap of bevoegdheden.",contact:"Stel een interessebericht op",contactIntro:"Kies je rol en het onderwerp. Er wordt een concept in de gekozen taal opgesteld dat je zelf kunt bekijken en per e-mail versturen.",role:"Je rol",topic:"Interessegebied",note:"Aanvullende opmerkingen (optioneel)",privacy:"Voer geen gevoelige gegevens in. Het concept wordt in je browser gemaakt en niet via deze pagina opgeslagen of verstuurd.",subject:"Onderwerp van de e-mail",body:"Concept bekijken",mail:"Open e-mailprogramma",copy:"Kopieer concept",recipient:"Aan",copied:"Concept gekopieerd. Je kunt het in je e-mail plakken.",copyFallback:"Selecteer en kopieer het concept handmatig, of open je e-mailprogramma.",transparent:"Institutionele transparantie",registerTitle:"Register gedocumenteerde samenwerkingen",registerEmpty:"Er zijn nog geen gedocumenteerde overeenkomsten in dit register gepubliceerd. Een uitnodiging is geen bevestigde samenwerking. Vermelding vereist toestemming en documentatie van de reikwijdte.",legal:"Juridische zaken en oprichting",mediaDesc:"Projectprofielen en presentaties in drie talen.",support:"Operationele steun en financiële transparantie",supportDesc:"Vrijwillige steun los van samenwerking, zonder donateursvoordelen.",quality:"Register onderzoekskwaliteit",qualityDesc:"Normen, documentatie en afgebakende claimcontroles.",covenant:"Openkennisconvenant",covenantDesc:"De principes die ons werk richting geven.",select:"Bespreek samenwerking",volunteer:"Toon interesse",correct:"Open beoordelingsportaal",supportAction:"Ga naar steun",
 roleNames:{public:"Overheids- of publieke instelling",research:"Universiteit of onderzoeksinstelling",culture:"Onderwijs- of culturele instelling",nonprofit:"Goed doel of maatschappelijke organisatie",volunteer:"Onafhankelijke bijdrager of vrijwilliger",other:"Andere persoon of organisatie"},
 topics:{dialogue:"Kennismaking en uitwisseling van ideeën",pilot:"Gezamenlijk proefproject",resources:"Operationele steun of institutionele middelen",jointResearch:"Gezamenlijk onderzoek of documentatie",review:"Bronnen en beweringen beoordelen",learning:"Leren en onderwijsmateriaal",community:"Maatschappelijke deelname en communicatie",translation:"Vertaling en taalcontrole",accessibility:"Toegankelijkheid van kennis en gebruikservaring",technical:"Technische ontwikkeling en hulpmiddelen"},
 partnersCards:[
 ["public","Publieke instellingen en gemeenten","Gesprekken over maatschappelijke behoeften, leren, inclusie en initiatieven van algemeen belang.","charter"],
 ["research","Universiteiten en onderzoekscentra","Controleerbare onderzoekssamenwerking, betrouwbare bronnen en bewijsbeoordeling.","science"],
 ["culture","Bibliotheken, scholen en culturele instellingen","Meertalige leermiddelen en culturele uitwisseling.","reading"],
 ["nonprofit","Goede doelen en maatschappelijke organisaties","Gemeenschapsinitiatieven, middelen en expertise in kennis en menselijke waardigheid.","field"]
 ],
 contributions:[
 ["volunteer","Deel je expertise","Onderzoek beoordelen, vertalen, toegankelijkheid, onderwijsmateriaal of technische ontwikkeling.","symbols"],
 ["corrections","Corrigeer of stel iets voor","Breng een specifieke bewering of bron ter beoordeling in; je hoeft het niet eens te zijn om bij te dragen.","decision"],
 ["support","Steun de werking","Vrijwillige bijdragen aan operationele kosten; geen abonnement, aankoop van diensten of donateursvoordeel.","spectrum"]
 ],
 steps:[["Kennismaken","Verken wederzijdse interesses zonder voorafgaande verplichting."],["Reikwijdte bepalen","Maak afspraken over werk, middelen, beoordeling en privacy."],["Documenteren en opvolgen","Begin afgesproken werk na beoordeling; publiceer resultaten of overeenkomsten alleen met toestemming."]],
 draftSubject:"LuxDot — interesse in samenwerking",
 greeting:"Beste LuxDot-team,",
 opening:"Ik zou graag een gesprek beginnen over mogelijke samenwerking met het LuxDot-project.",
 roleLine:"Rol",topicLine:"Interessegebied",noteLine:"Aanvullende opmerkingen",closing:"Ik bespreek graag een mogelijke reikwijdte en vervolgstappen, zonder voorafgaande verplichting.\nMet vriendelijke groet"
}};
function makeDraft(language,role,topic,note=""){
 const d=DATA[language]||DATA.en;if(!roles.includes(role))role="other";if(!topicsByRole[role].includes(topic))topic=topicsByRole[role][0];const short=Array.from(String(note||"").trim()).slice(0,400).join("");
 const subject=d.draftSubject+" — "+d.roleNames[role],body=[d.greeting,d.opening,d.roleLine+": "+d.roleNames[role]+"\n"+d.topicLine+": "+d.topics[topic],short?d.noteLine+":\n"+short:"",d.closing].filter(Boolean).join("\n\n");
 return {subject,body,mailto:"mailto:guardian@luxdot.org?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(body)};
}
const api={DATA,roles,topicsByRole,makeDraft};if(typeof module!=="undefined"&&module.exports){module.exports=api;return}const $=id=>document.getElementById(id),main=$("partnership");if(!main)return;
let lang="ar";try{lang=new URLSearchParams(location.search).get("lang")||localStorage.getItem("luxdot.lang")||"ar"}catch{}if(!DATA[lang])lang="en";const d=DATA[lang];
document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";document.title=d.title+" · LuxDot";main.querySelectorAll("[data-p]").forEach(n=>{if(typeof d[n.dataset.p]==="string")n.textContent=d[n.dataset.p]});
function link(page){let u=new URL(page,location.origin);u.searchParams.set("lang",lang);return u.pathname+u.search+u.hash}
main.querySelectorAll("[data-route]").forEach(a=>a.href=link(a.dataset.route));
const role=$("pp-role"),topic=$("pp-topic"),note=$("pp-note"),subject=$("pp-subject"),body=$("pp-body"),mail=$("pp-mail"),status=$("pp-copy-status");
function el(tag,txt,cls){let n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n}
function opt(value,label){let o=el("option",label);o.value=value;return o}
roles.forEach(r=>role.add(opt(r,d.roleNames[r])));
function update(){const draft=makeDraft(lang,role.value,topic.value,note.value);subject.value=draft.subject;body.value=draft.body;mail.href=draft.mailto;status.textContent="";status.className="pp-note"}
function choose(roleValue,go=false){const prev=topic.value;role.value=roleValue;topic.replaceChildren(...topicsByRole[roleValue].map(t=>opt(t,d.topics[t])));if(topicsByRole[roleValue].includes(prev))topic.value=prev;update();if(go){$("contact").scrollIntoView({block:"start",behavior:"smooth"});role.focus({preventScroll:true})}}
function makeCard(info,institutional){const [id,title,desc,art]=info,c=el("article",null,"pp-card"),img=el("img");img.src="/assets/cartouche-art/"+art+".webp";img.width=378;img.height=250;img.alt="";img.loading="lazy";img.decoding="async";c.append(img,el("h3",title),el("p",desc));if(id==="corrections"||id==="support"){let a=el("a",id==="corrections"?d.correct:d.supportAction);a.href=link(id==="corrections"?"/corrections.html":"/support.html");c.append(a)}else{let b=el("button",institutional?d.select:d.volunteer);b.type="button";b.dataset.ppRole=id;b.addEventListener("click",()=>choose(id,true));c.append(b)}return c}
$("pp-partners").append(...d.partnersCards.map(r=>makeCard(r,true)));$("pp-contributions").append(...d.contributions.map(r=>makeCard(r,false)));
for(const [head,desc] of d.steps){let li=el("li");li.append(el("strong",head),el("span",desc));$("pp-steps").append(li)}
role.addEventListener("change",()=>choose(role.value));topic.addEventListener("change",update);note.addEventListener("input",update);
$("pp-copy").addEventListener("click",async()=>{const draft=makeDraft(lang,role.value,topic.value,note.value),text=d.subject+": "+draft.subject+"\n\n"+draft.body;try{await navigator.clipboard.writeText(text);status.textContent=d.copied;status.className="pp-note pp-copy-ok"}catch{body.focus();body.select();status.textContent=d.copyFallback;status.className="pp-note pp-copy-info"}});
const requested=new URLSearchParams(location.search).get("role");choose(roles.includes(requested)?requested:"public");
})(typeof window==="undefined"?globalThis:window);
