(function(root){
'use strict';
const ids='luxdot rnis luxdotation luxcent cos sls living-research living-memory living-book common-ground knowledge-spectrum cartouche signal noise context observation inference hypothesis evidence counterevidence uncertainty source revision dignity kaizen five-s luxicon'.split(' ');
const META=[
['foundations','institutional','/what-is-luxdot.html','rnis luxdotation luxcent luxicon'],
['foundations','institutional','/what-is-luxdot.html#framework','signal noise luxdotation'],
['method','institutional','/luxdot-method.html','rnis context evidence revision'],
['foundations','institutional','/luxdot-philosophy.html','dignity rnis uncertainty'],
['systems','institutional','/cos.html','observation inference evidence revision'],
['systems','institutional','/sls-system.html','signal cartouche knowledge-spectrum'],
['method','institutional','/research.html','hypothesis evidence counterevidence revision'],
['systems','institutional','/memory.html','dignity source context'],
['systems','institutional','/living-book.html','living-research revision luxicon'],
['values','institutional','/common-ground.html','dignity context uncertainty'],
['systems','institutional','/sls-spectrum.html','sls cartouche uncertainty'],
['systems','institutional','/sls-system.html','sls knowledge-spectrum signal'],
['method','adapted','/luxdot-method.html','noise rnis context'],
['method','adapted','/luxdot-method.html','signal rnis luxdotation'],
['method','general','/cos.html','source observation inference'],
['evidence','general','/cos.html','inference source context'],
['evidence','general','/cos.html','observation hypothesis evidence'],
['evidence','general','/research.html','evidence counterevidence uncertainty'],
['evidence','general','/cos.html','source counterevidence hypothesis'],
['evidence','general','/cos.html','evidence hypothesis revision'],
['evidence','general','/cos.html','hypothesis evidence revision'],
['evidence','general','/cos.html','context evidence observation'],
['method','adapted','/research.html','living-research counterevidence kaizen'],
['values','general','/luxdot-philosophy.html','luxcent living-memory common-ground'],
['practices','general','/praxis.html','revision five-s luxdotation'],
['practices','general','/praxis.html','kaizen noise luxdotation'],
['foundations','institutional','/luxicon.html','luxdot living-book revision']
];
const refs={
observation:['OpenStax · Biology 2e','https://openstax.org/books/biology-2e/pages/1-1-the-science-of-biology'],
inference:['OpenStax · Biology 2e','https://openstax.org/books/biology-2e/pages/1-1-the-science-of-biology'],
hypothesis:['OpenStax · Biology 2e','https://openstax.org/books/biology-2e/pages/1-1-the-science-of-biology'],
evidence:['Stanford Encyclopedia of Philosophy','https://plato.stanford.edu/entries/evidence/'],
counterevidence:['Stanford Encyclopedia of Philosophy','https://plato.stanford.edu/entries/evidence/'],
source:['University of Western Australia Library · SIFT','https://guides.library.uwa.edu.au/evaluate_info/evaluation_tools'],
dignity:['United Nations · Universal Declaration of Human Rights','https://www.un.org/en/about-us/universal-declaration-of-human-rights'],
kaizen:['ASQ · Continuous improvement','https://asq.org/quality-resources/continuous-improvement/'],
'five-s':['ASQ · 5S','https://asq.org/quality-resources/five-s-tutorial']
};
const raw={
ar:`لوكسدوت|إطار مفاهيمي إنساني مفتوح لتحسين الإدراك والمعرفة والتواصل والعمل وصون الكرامة.
تخفيض التشويش وتقوية الإشارة (RNIS)|المبدأ الجامع: كل إضافة ينبغي أن تقوّي الإشارة أو تخفّض التشويش.
لوكسدوتيشن|عملية تحسين وضوح المعلومة وتقليل التشويش مع الاحتفاظ بالسياق والدليل؛ لا تعني حذف الاختلاف أو الشك.
لوكسنت|مفهوم يربط الوضوح بالمسؤولية الأخلاقية؛ تعريف مفاهيمي لا مقياس كمي.
نظام التشغيل الإدراكي (COS)|إطار تعليمي مقترح لاستقبال الملاحظة وفحص الأدلة والبدائل واختيار خطوة قابلة للمراجعة؛ ليس تشخيصاً طبياً.
نظام الإشارات والترميز (SLS)|إطار للإشارات والترميز والتواصل، يضم الطيف المعرفي وقاموس الهوية ومختبر الترميز بمراحل تطوير مختلفة.
البحث الحي|بحث تتغير نسخته مع المصادر والاعتراضات والاختبارات، مع حفظ السجل وقابلية المراجعة.
الذاكرة الحية|حفظ الأسماء والقصص والشهادات الإنسانية مع الخصوصية والمراجعة، لا اختزال الأشخاص في أرقام.
الكتاب الحي|كتاب تفاعلي يسجل تطور فكر المشروع ويحفظ نسخه السابقة والمراجع والرسائل التأسيسية.
المشتركات الإنسانية|أطلس يقارن القيم في نصوص دينية وإنسانية محددة، مع حفظ السياق والاختلافات.
الطيف المعرفي|طبقة بصرية لتنظيم مجالات المعرفة بألوان ورموز، تميّز تصنيف الموضوع من حالة الدليل.
الخرطوش المعرفي|في لوكسدوت، إطار بصري يحمل هوية موضوع أو مشروع ورموزه؛ لا يمنح المحتوى سلطة أو قداسة.
الإشارة|في استعمال لوكسدوت، المعلومة ذات الصلة بسؤال أو مهمة معيّنة؛ قيمتها تعتمد على السياق والدليل.
التشويش|في استعمال لوكسدوت، ما يعيق الفهم أو يشتت الانتباه عن السؤال، دون أن يعني ذلك أن كل اختلاف غير مهم.
السياق|الظروف والزمن والمكان واللغة التي تساعد على فهم معنى معلومة أو حدث.
الملاحظة|وصف ما شوهد أو قيس أو سُجّل مباشرة؛ لا تثبت الملاحظة وحدها تفسيره.
الاستنتاج|نتيجة تستخلص من ملاحظات أو مقدمات؛ قد تتغير عند ظهور معلومات جديدة.
الفرضية|تفسير أو ادعاء مؤقت يمكن فحصه بالأدلة؛ الفرضية العلمية تحتاج اختباراً يمكن أن يدعمها أو يضعفها.
الدليل|معلومة أو سجل أو قياس ذو صلة يمكن أن يدعم ادعاءً أو يضعفه؛ ليس كل ما يتفق مع الفرضية برهاناً.
الدليل المضاد|معلومة ذات صلة تتعارض مع ادعاء أو تحد من قوته، وتستدعي إعادة النظر فيه.
عدم اليقين|الحدود المعروفة لما نستطيع الجزم به، بسبب نقص المعلومات أو اختلاف التفسيرات أو محدودية القياس.
المصدر|الأصل الذي نُقلت عنه معلومة؛ يُفحص قربه من الحدث وموثوقيته وسياقه واستقلاله.
المراجعة|في منهج لوكسدوت، إعادة فحص التعريف أو القرار مع تسجيل سبب التعديل وحفظ النسخة السابقة.
الكرامة الإنسانية|القيمة المتأصلة والمتساوية لكل إنسان، بغض النظر عن اختلافه أو مكانته أو اعتقاده.
كايزن|نهج التحسين المستمر عبر خطوات صغيرة ومراجعتها والتعلّم من نتائجها؛ ليس مطالبة بالكمال.
منهج 5S|تنظيم مكان العمل عبر الفرز والترتيب والتنظيف والتوحيد والاستدامة؛ يطبّق بحسب احتياج المكان.
لوكسكون|المعجم الحي لمفاهيم لوكسدوت والمصطلحات العامة المستخدمة فيه، مع توضيح مصدر التعريف وصلاته وإمكانية مراجعته.`,
en:`LuxDot|An open human conceptual framework for cognition, knowledge, communication, action and dignity.
Reduce Noise · Increase Signal (RNIS)|The guiding principle: every addition should increase the signal or reduce the noise.
Luxdotation|Improving information clarity and reducing noise while retaining context and evidence; it does not mean suppressing disagreement or doubt.
Luxcent|A concept connecting clarity to ethical responsibility; a conceptual definition, not a numerical measure.
Cognitive Operating System (COS)|A proposed educational framework for observing, examining evidence and alternatives, and choosing a reviewable step; not a medical diagnosis.
Signal Language System (SLS)|A framework for signals, encoding and communication, comprising the Knowledge Spectrum, identity dictionary and encoding lab at different development stages.
Living Research|Research whose version evolves with sources, objections and tests while preserving the record and reviewability.
Living Memory|Preserving names, stories and testimonies with privacy and review rather than reducing people to numbers.
Living Book|An interactive record of the evolving framework, preserving earlier editions, references and founding messages.
Common Ground|An atlas comparing values in selected religious and humanist texts while preserving context and differences.
Knowledge Spectrum|A visual layer organising fields of knowledge by colour and symbols, distinguishing topic classification from evidence status.
Knowledge cartouche|In LuxDot, a visual frame carrying a topic or project's identity and symbols; it grants no authority or sacred status.
Signal|In LuxDot usage, information relevant to a question or task; its value depends on context and evidence.
Noise|In LuxDot usage, material that obscures understanding or distracts from a question; disagreement is not inherently noise.
Context|The circumstances, time, place and language that help explain the meaning of information or an event.
Observation|A description of what was directly seen, measured or recorded; observation alone does not establish its interpretation.
Inference|A conclusion drawn from observations or premises, which may change when new information appears.
Hypothesis|A provisional explanation or claim to be evaluated against evidence; a scientific hypothesis needs a test that can support or weaken it.
Evidence|Relevant information, records or measurements that can support or weaken a claim; agreement alone is not proof.
Counterevidence|Relevant information that conflicts with a claim or limits its strength and therefore invites reconsideration.
Uncertainty|Known limits to what can be asserted, owing to incomplete information, differing explanations or measurement limitations.
Source|The origin of information, evaluated for proximity to the event, reliability, context and independence.
Revision|In LuxDot's method, re-examining a definition or decision, recording why it changed and preserving the earlier version.
Human dignity|The inherent and equal worth of every person, regardless of difference, status or belief.
Kaizen|An approach to continuous improvement through small steps, review and learning from results; not a demand for perfection.
5S method|Organising a workplace through sort, set in order, shine, standardise and sustain, adapted to the setting.
Luxicon|LuxDot's living dictionary of institutional concepts and general terms, showing definition provenance, connections and reviewability.`,
nl:`LuxDot|Een open menselijk conceptueel kader voor denken, kennis, communicatie, handelen en waardigheid.
Verminder ruis · versterk het signaal (RNIS)|Het leidende beginsel: elke toevoeging moet het signaal versterken of de ruis verminderen.
Luxdotation|Informatie verduidelijken en ruis verminderen met behoud van context en bewijs; verschillen of twijfel blijven mogelijk.
Luxcent|Een concept dat helderheid met ethische verantwoordelijkheid verbindt; geen numerieke maat.
Cognitief besturingssysteem (COS)|Een educatief kader om waar te nemen, bewijs en alternatieven te toetsen en een herzienbare stap te kiezen; geen diagnose.
Signaal- en coderingssysteem (SLS)|Een kader voor signalen, codering en communicatie, met het kennisspectrum, identiteitswoordenboek en coderingslab in verschillende ontwikkelfasen.
Levend onderzoek|Onderzoek dat evolueert met bronnen, bezwaren en toetsen, met behoud van het verslag en herzienbaarheid.
Levend geheugen|Namen, verhalen en getuigenissen bewaren met privacy en beoordeling, in plaats van mensen te reduceren tot cijfers.
Levend boek|Een interactief verslag van het kader in ontwikkeling, met bewaarde edities, verwijzingen en oorspronkelijke boodschappen.
Gemeenschappelijke grond|Een atlas die waarden in geselecteerde religieuze en humanistische teksten vergelijkt, met behoud van context en verschillen.
Kennisspectrum|Een visuele laag die kennisgebieden ordent met kleuren en symbolen en onderwerpclassificatie onderscheidt van bewijsstatus.
Kenniscartouche|Bij LuxDot een visueel kader voor de identiteit en symbolen van een onderwerp of project; geen gezag of heilige status.
Signaal|Bij LuxDot informatie die relevant is voor een vraag of taak; de waarde hangt af van context en bewijs.
Ruis|Bij LuxDot materiaal dat begrip belemmert of afleidt van een vraag; onenigheid is niet vanzelf ruis.
Context|Omstandigheden, tijd, plaats en taal die de betekenis van informatie of een gebeurtenis helpen verklaren.
Waarneming|Een beschrijving van wat rechtstreeks is gezien, gemeten of vastgelegd; op zichzelf bewijst dit geen interpretatie.
Gevolgtrekking|Een conclusie uit waarnemingen of premissen, die bij nieuwe informatie kan veranderen.
Hypothese|Een voorlopige verklaring of bewering die aan bewijs wordt getoetst; een wetenschappelijke hypothese vereist een toets.
Bewijs|Relevante informatie, gegevens of metingen die een bewering kunnen ondersteunen of verzwakken; overeenstemming alleen is geen bewijs.
Tegenbewijs|Relevante informatie die een bewering tegenspreekt of begrenst en tot heroverweging uitnodigt.
Onzekerheid|Bekende grenzen aan wat we kunnen beweren door ontbrekende informatie, andere verklaringen of meetbeperkingen.
Bron|De herkomst van informatie, beoordeeld op nabijheid, betrouwbaarheid, context en onafhankelijkheid.
Herziening|In de LuxDot-methode een definitie of besluit opnieuw onderzoeken, de reden noteren en de eerdere versie bewaren.
Menselijke waardigheid|De intrinsieke en gelijke waarde van ieder mens, ongeacht verschillen, positie of overtuiging.
Kaizen|Voortdurend verbeteren via kleine stappen, evaluatie en leren van resultaten; geen eis van perfectie.
5S-methode|Werkplek organiseren door scheiden, schikken, schoonmaken, standaardiseren en standhouden, aangepast aan de situatie.
Luxicon|Het levende woordenboek van LuxDot-concepten en algemene termen, met herkomst, relaties en herzienbare definities.`,
de:`LuxDot|Offener menschlicher Begriffsrahmen für Denken, Wissen, Kommunikation, Handeln und Würde.
Rauschen mindern · Signal stärken (RNIS)|Jede Ergänzung soll das Signal stärken oder das Rauschen mindern.
Luxdotation|Informationen klären und Rauschen verringern, ohne Kontext, Belege oder begründete Zweifel zu verlieren.
Luxcent|Konzept, das Klarheit mit ethischer Verantwortung verbindet; kein Zahlenmaß.
Kognitives Betriebssystem (COS)|Pädagogischer Rahmen für Beobachtung, Belegprüfung, Alternativen und überprüfbare Schritte; keine Diagnose.
Signal- und Kodiersystem (SLS)|Rahmen für Signale, Kodierung und Kommunikation mit Wissensspektrum, Identitätswörterbuch und Kodierlabor in verschiedenen Entwicklungsphasen.
Lebendige Forschung|Forschung, die sich mit Quellen, Einwänden und Prüfungen verändert und frühere Fassungen bewahrt.
Lebendige Erinnerung|Namen, Geschichten und Zeugnisse mit Privatsphäre und Prüfung bewahren, statt Menschen auf Zahlen zu reduzieren.
Lebendiges Buch|Interaktiver Bericht über die Entwicklung des Rahmens mit älteren Fassungen, Quellen und Grundbotschaften.
Gemeinsame Grundlagen|Atlas, der Werte ausgewählter religiöser und humanistischer Texte vergleicht und Unterschiede sowie Kontext bewahrt.
Wissensspektrum|Visuelle Ordnung von Wissensgebieten durch Farben und Symbole, getrennt vom Belegstatus.
Wissenskartusche|Bei LuxDot ein visueller Rahmen für Identität und Symbole eines Themas oder Projekts, ohne Autorität zu verleihen.
Signal|Bei LuxDot relevante Information für eine Frage oder Aufgabe; Wert abhängig von Kontext und Belegen.
Rauschen|Bei LuxDot Material, das Verständnis erschwert oder ablenkt; Widerspruch ist nicht automatisch Rauschen.
Kontext|Umstände, Zeit, Ort und Sprache, die die Bedeutung einer Information oder eines Ereignisses erklären helfen.
Beobachtung|Beschreibung dessen, was direkt gesehen, gemessen oder aufgezeichnet wurde; keine alleinige Bestätigung einer Deutung.
Schlussfolgerung|Aus Beobachtungen oder Prämissen abgeleiteter Schluss, der sich mit neuen Informationen ändern kann.
Hypothese|Vorläufige Erklärung oder Behauptung, die an Belegen geprüft wird; wissenschaftliche Hypothesen brauchen einen Test.
Beleg|Relevante Information, Aufzeichnung oder Messung, die eine Behauptung stützen oder schwächen kann.
Gegenbeleg|Relevante Information, die einer Behauptung widerspricht oder ihre Stärke begrenzt.
Unsicherheit|Bekannte Grenzen von Aussagen durch fehlende Informationen, andere Deutungen oder Messgrenzen.
Quelle|Herkunft einer Information, beurteilt nach Nähe, Verlässlichkeit, Kontext und Unabhängigkeit.
Revision|Bei LuxDot Definition oder Entscheidung erneut prüfen, Änderungsgrund und frühere Fassung bewahren.
Menschenwürde|Der gleiche, innewohnende Wert jedes Menschen unabhängig von Unterschied, Stellung oder Überzeugung.
Kaizen|Kontinuierliche Verbesserung durch kleine Schritte und Prüfung ihrer Ergebnisse; kein Perfektionszwang.
5S-Methode|Arbeitsplatz durch Sortieren, Ordnen, Säubern, Standardisieren und Beibehalten organisieren.
Luxicon|Lebendiges Wörterbuch institutioneller und allgemeiner Begriffe mit Herkunft, Verbindungen und überprüfbaren Definitionen.`,
fr:`LuxDot|Cadre conceptuel humain ouvert pour la cognition, le savoir, la communication, l’action et la dignité.
Réduire le bruit · renforcer le signal (RNIS)|Toute addition devrait renforcer le signal ou réduire le bruit.
Luxdotation|Clarifier l’information et réduire le bruit en conservant le contexte, les preuves et les doutes pertinents.
Luxcent|Concept reliant clarté et responsabilité éthique, sans mesure numérique.
Système opératoire cognitif (COS)|Cadre éducatif pour observer, examiner les preuves et alternatives, et choisir une étape révisable ; pas un diagnostic.
Système de signaux et de codage (SLS)|Cadre de signaux, codage et communication, avec spectre des connaissances, dictionnaire d’identité et laboratoire de codage à divers stades.
Recherche vivante|Recherche qui évolue avec les sources, objections et tests tout en conservant les versions antérieures.
Mémoire vivante|Préserver les noms, récits et témoignages avec confidentialité et examen, sans réduire les personnes à des chiffres.
Livre vivant|Registre interactif de l’évolution du cadre, conservant éditions, références et messages fondateurs.
Terrain commun|Atlas comparant des valeurs de textes religieux et humanistes choisis, sans effacer contexte et différences.
Spectre des connaissances|Organisation visuelle des domaines par couleurs et symboles, distincte du statut des preuves.
Cartouche de connaissance|Chez LuxDot, cadre visuel portant l’identité et les symboles d’un thème ou projet, sans lui conférer d’autorité.
Signal|Chez LuxDot, information pertinente pour une question ou tâche ; sa valeur dépend du contexte et des preuves.
Bruit|Chez LuxDot, élément qui gêne la compréhension ou détourne de la question ; le désaccord n’est pas nécessairement du bruit.
Contexte|Circonstances, moment, lieu et langue éclairant le sens d’une information ou d’un événement.
Observation|Description de ce qui a été directement vu, mesuré ou enregistré, sans confirmer à elle seule une interprétation.
Inférence|Conclusion tirée d’observations ou de prémisses, révisable avec de nouvelles informations.
Hypothèse|Explication ou affirmation provisoire à confronter aux preuves ; une hypothèse scientifique doit pouvoir être testée.
Preuve|Information, trace ou mesure pertinente pouvant étayer ou affaiblir une affirmation.
Contre-preuve|Information pertinente qui contredit une affirmation ou limite sa portée.
Incertitude|Limites connues de ce qu’on peut affirmer, liées aux informations incomplètes, interprétations ou mesures.
Source|Origine d’une information à examiner selon proximité, fiabilité, contexte et indépendance.
Révision|Chez LuxDot, réexaminer une définition ou décision, noter le motif et conserver la version antérieure.
Dignité humaine|Valeur intrinsèque et égale de chaque personne, indépendamment de ses différences, statut ou croyances.
Kaizen|Amélioration continue par petits pas, examen et apprentissage des résultats ; pas une exigence de perfection.
Méthode 5S|Organiser le lieu de travail par tri, rangement, nettoyage, standardisation et maintien.
Luxicon|Dictionnaire vivant des concepts LuxDot et termes généraux, avec origine, relations et définitions révisables.`,
es:`LuxDot|Marco conceptual humano abierto para cognición, conocimiento, comunicación, acción y dignidad.
Reducir ruido · aumentar señal (RNIS)|Cada adición debe aumentar la señal o reducir el ruido.
Luxdotation|Aclarar información y reducir ruido conservando contexto, pruebas y dudas pertinentes.
Luxcent|Concepto que vincula claridad con responsabilidad ética; no es una medida numérica.
Sistema operativo cognitivo (COS)|Marco educativo para observar, examinar pruebas y alternativas y elegir un paso revisable; no es diagnóstico.
Sistema de señales y codificación (SLS)|Marco de señales, codificación y comunicación con espectro del conocimiento, diccionario de identidad y laboratorio en distintas fases.
Investigación viva|Investigación que cambia con fuentes, objeciones y pruebas, conservando el historial y la revisión.
Memoria viva|Conservar nombres, relatos y testimonios con privacidad y revisión, sin reducir personas a cifras.
Libro vivo|Registro interactivo de la evolución del marco que conserva ediciones, referencias y mensajes fundadores.
Terreno común|Atlas que compara valores de textos religiosos y humanistas seleccionados, preservando el contexto y diferencias.
Espectro del conocimiento|Organización visual de campos mediante colores y símbolos, separada del estado de las pruebas.
Cartucho de conocimiento|En LuxDot, marco visual con identidad y símbolos de un tema o proyecto, sin conferir autoridad.
Señal|En LuxDot, información relevante para una pregunta o tarea; depende del contexto y las pruebas.
Ruido|En LuxDot, material que impide comprender o distrae de la pregunta; el desacuerdo no es necesariamente ruido.
Contexto|Circunstancias, tiempo, lugar e idioma que ayudan a comprender una información o evento.
Observación|Descripción de lo visto, medido o registrado directamente; no demuestra por sí sola una interpretación.
Inferencia|Conclusión a partir de observaciones o premisas, que puede cambiar con nueva información.
Hipótesis|Explicación o afirmación provisional que se contrasta con pruebas; una hipótesis científica debe ser comprobable.
Prueba|Información, registro o medición pertinente que puede apoyar o debilitar una afirmación.
Contraprueba|Información pertinente que contradice una afirmación o limita su fuerza.
Incertidumbre|Límites conocidos de lo que se puede afirmar por datos incompletos, interpretaciones o mediciones.
Fuente|Origen de información, evaluado por cercanía, fiabilidad, contexto e independencia.
Revisión|En LuxDot, reexaminar una definición o decisión, registrar el motivo y conservar la versión anterior.
Dignidad humana|Valor inherente e igual de toda persona, sin importar diferencias, posición o creencias.
Kaizen|Mejora continua mediante pequeños pasos, revisión y aprendizaje de resultados; no exige perfección.
Método 5S|Organizar el trabajo mediante clasificación, orden, limpieza, estandarización y mantenimiento.
Luxicon|Diccionario vivo de conceptos LuxDot y términos generales, con origen, relaciones y definiciones revisables.`,
he:`LuxDot|מסגרת מושגית אנושית פתוחה לקוגניציה, ידע, תקשורת, פעולה וכבוד האדם.
הפחתת רעש · חיזוק אות (RNIS)|כל תוספת צריכה לחזק את האות או להפחית את הרעש.
Luxdotation|הבהרת מידע והפחתת רעש תוך שמירה על הקשר, ראיות וספקות רלוונטיים.
Luxcent|מושג המחבר בהירות לאחריות אתית; אינו מדד מספרי.
מערכת הפעלה קוגניטיבית (COS)|מסגרת לימודית לתצפית, בחינת ראיות וחלופות ובחירת צעד הניתן לבחינה מחדש; לא אבחון.
מערכת אותות וקידוד (SLS)|מסגרת לאותות, קידוד ותקשורת הכוללת ספקטרום ידע, מילון זהות ומעבדת קידוד בשלבי פיתוח שונים.
מחקר חי|מחקר המתעדכן בעקבות מקורות, התנגדויות ובדיקות תוך שמירת גרסאות קודמות.
זיכרון חי|שימור שמות, סיפורים ועדויות תוך פרטיות ובדיקה, בלי לצמצם אנשים למספרים.
ספר חי|תיעוד אינטראקטיבי של התפתחות המסגרת תוך שמירת גרסאות, מקורות ומסרים מכוננים.
בסיס משותף|אטלס המשווה ערכים בטקסטים דתיים והומניסטיים נבחרים תוך שמירת ההקשר וההבדלים.
ספקטרום הידע|ארגון חזותי של תחומי ידע בצבעים וסמלים, הנפרד ממעמד הראיות.
מסגרת ידע|ב־LuxDot, מסגרת חזותית לזהות ולסמלים של נושא או פרויקט, שאינה מעניקה סמכות.
אות|ב־LuxDot, מידע רלוונטי לשאלה או למשימה; ערכו תלוי בהקשר ובראיות.
רעש|ב־LuxDot, תכנים המקשים על הבנה או מסיחים מהשאלה; מחלוקת אינה בהכרח רעש.
הקשר|הנסיבות, הזמן, המקום והשפה המסייעים בהבנת מידע או אירוע.
תצפית|תיאור מה שנראה, נמדד או תועד ישירות; אינו מוכיח לבדו פרשנות.
מסקנה|תוצאה הנגזרת מתצפיות או מהנחות ויכולה להשתנות עם מידע חדש.
השערה|הסבר או טענה זמניים לבחינה מול ראיות; השערה מדעית זקוקה למבחן.
ראיה|מידע, תיעוד או מדידה רלוונטיים שעשויים לתמוך בטענה או להחלישה.
ראיה נגדית|מידע רלוונטי הסותר טענה או מגביל את תוקפה.
אי־ודאות|הגבולות הידועים של מה שניתן לקבוע בשל מידע חסר, פרשנויות או מגבלות מדידה.
מקור|מוצא המידע, הנבדק לפי קרבה, מהימנות, הקשר ועצמאות.
בחינה מחדש|ב־LuxDot, בחינה מחדש של הגדרה או החלטה, תיעוד הסיבה ושמירת הגרסה הקודמת.
כבוד האדם|ערך שווה ומולד לכל אדם ללא תלות בהבדלים, במעמד או באמונה.
קייזן|שיפור מתמשך בצעדים קטנים, בדיקה ולמידה מהתוצאות; אינו דרישה לשלמות.
שיטת 5S|ארגון מקום העבודה במיון, סידור, ניקוי, תקנון ושימור ההרגלים.
Luxicon|מילון חי למושגי LuxDot ולמונחים כלליים, עם מקורות, קשרים והגדרות הניתנות לבחינה מחדש.`,
tr:`LuxDot|Biliş, bilgi, iletişim, eylem ve insan onuru için açık kavramsal çerçeve.
Gürültüyü azalt · sinyali güçlendir (RNIS)|Her ekleme sinyali güçlendirmeli veya gürültüyü azaltmalıdır.
Luxdotation|Bilgiyi açıklığa kavuşturmak ve bağlamı, kanıtı, ilgili şüpheleri koruyarak gürültüyü azaltmak.
Luxcent|Açıklığı etik sorumluluğa bağlayan kavram; sayısal ölçü değildir.
Bilişsel İşletim Sistemi (COS)|Gözlem, kanıt ve alternatif inceleme, gözden geçirilebilir adım seçme için eğitsel çerçeve; teşhis değildir.
Sinyal ve Kodlama Sistemi (SLS)|Farklı gelişim aşamalarındaki bilgi spektrumu, kimlik sözlüğü ve kodlama laboratuvarını içeren çerçeve.
Canlı araştırma|Kaynak, itiraz ve testlerle değişen, önceki sürümleri koruyan araştırma.
Canlı hafıza|İsimleri, öyküleri ve tanıklıkları gizlilikle ve inceleyerek korumak; insanları sayıya indirgememek.
Canlı kitap|Çerçevenin gelişimini ve önceki sürümleri, kaynakları, kurucu mesajları koruyan etkileşimli kayıt.
Ortak zemin|Seçili dinî ve hümanist metinlerin değerlerini bağlamı ve farklılıkları koruyarak karşılaştıran atlas.
Bilgi spektrumu|Bilgi alanlarını renk ve sembollerle düzenleyen, kanıt durumundan ayrı görsel katman.
Bilgi kartuşu|LuxDot'ta bir konu veya projenin kimliğini ve sembollerini taşıyan, otorite vermeyen görsel çerçeve.
Sinyal|LuxDot'ta bir soru veya göreve ilişkin bilgi; değeri bağlam ve kanıta bağlıdır.
Gürültü|LuxDot'ta anlamayı zorlaştıran veya sorudan uzaklaştıran içerik; anlaşmazlık kendiliğinden gürültü değildir.
Bağlam|Bilginin veya olayın anlamını açıklamaya yardımcı olan koşullar, zaman, yer ve dil.
Gözlem|Doğrudan görülen, ölçülen veya kaydedilenin tanımı; tek başına yorumu kanıtlamaz.
Çıkarım|Gözlem veya öncüllerden çıkan, yeni bilgiyle değişebilen sonuç.
Hipotez|Kanıtla değerlendirilecek geçici açıklama veya iddia; bilimsel hipotez sınanabilir olmalıdır.
Kanıt|İddiayı güçlendiren veya zayıflatan ilgili bilgi, kayıt veya ölçüm.
Karşı kanıt|İddiayla çelişen veya gücünü sınırlayan ilgili bilgi.
Belirsizlik|Eksik bilgi, farklı yorumlar veya ölçüm sınırları yüzünden kesin söyleyebileceklerimizin sınırı.
Kaynak|Bilginin kökeni; yakınlık, güvenilirlik, bağlam ve bağımsızlığa göre değerlendirilir.
Gözden geçirme|LuxDot'ta bir tanım veya kararı tekrar incelemek, nedeni kaydetmek ve önceki sürümü korumak.
İnsan onuru|Her insanın farklılık, konum veya inançtan bağımsız eşit ve doğuştan gelen değeri.
Kaizen|Küçük adımlar, inceleme ve sonuçlardan öğrenmeyle sürekli iyileştirme; kusursuzluk talebi değil.
5S yöntemi|Çalışma alanını ayıklama, düzenleme, temizleme, standartlaştırma ve sürdürmeyle örgütlemek.
Luxicon|LuxDot kavramları ve genel terimleri kaynakları, bağlantıları ve gözden geçirilebilir tanımlarıyla içeren canlı sözlük.`,
uk:`LuxDot|Відкрита гуманістична концептуальна основа для пізнання, знання, спілкування, дії та гідності.
Зменшити шум · посилити сигнал (RNIS)|Кожне доповнення має посилити сигнал або зменшити шум.
Luxdotation|Уточнення інформації та зменшення шуму зі збереженням контексту, доказів і доречних сумнівів.
Luxcent|Поняття, що поєднує ясність з етичною відповідальністю; не числова міра.
Когнітивна операційна система (COS)|Навчальна основа для спостережень, перевірки доказів і альтернатив, вибору переглядного кроку; не діагноз.
Система сигналів і кодування (SLS)|Основа сигналів, кодування й комунікації зі спектром знань, словником ідентичності й лабораторією на різних етапах.
Живе дослідження|Дослідження, що змінюється з джерелами, запереченнями й перевірками, зберігаючи попередні версії.
Жива пам’ять|Збереження імен, історій і свідчень з приватністю та перевіркою, без зведення людей до чисел.
Жива книга|Інтерактивний запис розвитку основи зі збереженням видань, джерел і засадничих послань.
Спільна основа|Атлас порівняння цінностей вибраних релігійних і гуманістичних текстів зі збереженням контексту та відмінностей.
Спектр знань|Візуальна організація галузей знань кольорами й символами, окрема від статусу доказів.
Картуш знань|У LuxDot візуальна рамка ідентичності й символів теми або проєкту, що не надає авторитету.
Сигнал|У LuxDot інформація, доречна для питання чи завдання; її цінність залежить від контексту та доказів.
Шум|У LuxDot матеріал, що заважає розумінню або відволікає; незгода не обов’язково є шумом.
Контекст|Обставини, час, місце та мова, що допомагають зрозуміти інформацію чи подію.
Спостереження|Опис безпосередньо побаченого, виміряного чи записаного; сам собою не доводить тлумачення.
Висновок|Результат міркування зі спостережень чи передумов, який може змінитися.
Гіпотеза|Попереднє пояснення або твердження для перевірки доказами; наукова гіпотеза потребує тесту.
Доказ|Доречна інформація, запис чи вимірювання, що може підтримати або послабити твердження.
Контрдоказ|Доречна інформація, що суперечить твердженню або обмежує його силу.
Невизначеність|Відомі межі тверджень через неповну інформацію, інші тлумачення чи обмеження вимірювань.
Джерело|Походження інформації, оцінене за близькістю, надійністю, контекстом і незалежністю.
Перегляд|У LuxDot повторна перевірка визначення чи рішення із збереженням причини й попередньої версії.
Людська гідність|Вроджена рівна цінність кожної людини незалежно від відмінностей, статусу або віри.
Кайдзен|Безперервне покращення малими кроками, переглядом і навчанням; не вимога досконалості.
Метод 5S|Організація робочого місця через сортування, впорядкування, очищення, стандартизацію й підтримання.
Luxicon|Живий словник понять LuxDot і загальних термінів з походженням, зв’язками та переглядними визначеннями.`,
pl:`LuxDot|Otwarta humanistyczna rama pojęciowa poznania, wiedzy, komunikacji, działania i godności.
Zmniejsz szum · wzmocnij sygnał (RNIS)|Każdy dodatek powinien wzmocnić sygnał lub zmniejszyć szum.
Luxdotation|Rozjaśnianie informacji i ograniczanie szumu z zachowaniem kontekstu, dowodów i istotnych wątpliwości.
Luxcent|Pojęcie łączące jasność z odpowiedzialnością etyczną; nie miara liczbowa.
Poznawczy system operacyjny (COS)|Ramy edukacyjne obserwacji, badania dowodów i alternatyw oraz wyboru odwracalnego kroku; nie diagnoza.
System sygnałów i kodowania (SLS)|Ramy sygnałów, kodowania i komunikacji ze spektrum wiedzy, słownikiem tożsamości i laboratorium w różnych fazach.
Żywe badania|Badania zmieniające się wraz ze źródłami, zastrzeżeniami i testami, zachowujące wcześniejsze wersje.
Żywa pamięć|Zachowanie imion, historii i świadectw z prywatnością i przeglądem, bez redukowania ludzi do liczb.
Żywa księga|Interaktywny zapis rozwoju ram, zachowujący edycje, źródła i przesłania założycielskie.
Wspólna płaszczyzna|Atlas porównujący wartości wybranych tekstów religijnych i humanistycznych z zachowaniem kontekstu i różnic.
Spektrum wiedzy|Wizualna organizacja dziedzin wiedzy kolorami i symbolami, odrębna od statusu dowodów.
Kartusz wiedzy|W LuxDot wizualna rama tożsamości i symboli tematu lub projektu, nie nadająca autorytetu.
Sygnał|W LuxDot informacja istotna dla pytania lub zadania; jej wartość zależy od kontekstu i dowodów.
Szum|W LuxDot materiał utrudniający zrozumienie lub rozpraszający; niezgoda nie musi być szumem.
Kontekst|Okoliczności, czas, miejsce i język pomagające zrozumieć informację lub wydarzenie.
Obserwacja|Opis tego, co bezpośrednio widziano, zmierzono lub zapisano; sam nie dowodzi interpretacji.
Wniosek|Wynik wyprowadzony z obserwacji lub przesłanek, możliwy do zmiany przy nowych informacjach.
Hipoteza|Wstępne wyjaśnienie lub twierdzenie do sprawdzenia dowodami; hipoteza naukowa wymaga testu.
Dowód|Istotna informacja, zapis lub pomiar mogący wspierać lub osłabiać twierdzenie.
Kontrdowód|Istotna informacja sprzeczna z twierdzeniem lub ograniczająca jego moc.
Niepewność|Znane granice twierdzeń wynikające z braków informacji, interpretacji lub pomiarów.
Źródło|Pochodzenie informacji oceniane według bliskości, wiarygodności, kontekstu i niezależności.
Rewizja|W LuxDot ponowne badanie definicji lub decyzji, zapisanie powodu i zachowanie wcześniejszej wersji.
Godność człowieka|Przyrodzona i równa wartość każdej osoby niezależnie od różnic, pozycji czy wiary.
Kaizen|Ciągłe doskonalenie małymi krokami, przeglądem i nauką z wyników; nie wymóg perfekcji.
Metoda 5S|Organizacja stanowiska pracy przez sortowanie, systematykę, sprzątanie, standaryzację i samodyscyplinę.
Luxicon|Żywy słownik pojęć LuxDot i ogólnych terminów, z pochodzeniem, powiązaniami i definicjami do rewizji.`,
fa:`LuxDot|چارچوب مفهومی انسانی و باز برای شناخت، دانش، ارتباط، عمل و کرامت.
کاهش نویز · تقویت سیگنال (RNIS)|هر افزوده باید سیگنال را تقویت یا نویز را کاهش دهد.
لوکسدوتیشن|روشن‌کردن اطلاعات و کاهش نویز با حفظ زمینه، شواهد و تردیدهای مرتبط.
لوکسنت|مفهومی پیونددهندهٔ وضوح با مسئولیت اخلاقی؛ نه معیار عددی.
سامانهٔ عامل شناختی (COS)|چارچوب آموزشی برای مشاهده، بررسی شواهد و گزینه‌ها و انتخاب گام قابل بازبینی؛ نه تشخیص.
سامانهٔ سیگنال و کدگذاری (SLS)|چارچوب سیگنال و ارتباط با طیف دانش، واژه‌نامهٔ هویت و آزمایشگاه کدگذاری در مراحل گوناگون.
پژوهش زنده|پژوهشی که با منابع، اعتراض‌ها و آزمون‌ها تغییر می‌کند و نسخه‌های پیشین را نگه می‌دارد.
حافظهٔ زنده|حفظ نام‌ها، داستان‌ها و شهادت‌ها با رعایت حریم خصوصی و بازبینی، نه تقلیل انسان به اعداد.
کتاب زنده|ثبت تعاملی تحول چارچوب با حفظ نسخه‌ها، منابع و پیام‌های بنیان‌گذار.
زمینهٔ مشترک|اطلس مقایسهٔ ارزش‌ها در متون دینی و انسان‌گرای منتخب با حفظ زمینه و تفاوت‌ها.
طیف دانش|سازمان‌دهی دیداری حوزه‌های دانش با رنگ و نماد، جدا از وضعیت شواهد.
کارتوش دانش|در LuxDot قاب دیداری هویت و نمادهای موضوع یا پروژه، بدون اعطای اعتبار ویژه.
سیگنال|در LuxDot اطلاعات مرتبط با پرسش یا کار؛ ارزش آن وابسته به زمینه و شواهد است.
نویز|در LuxDot محتوایی که فهم را مختل یا توجه را منحرف می‌کند؛ اختلاف لزوماً نویز نیست.
زمینه|شرایط، زمان، مکان و زبان که به فهم معنا کمک می‌کنند.
مشاهده|توصیف آنچه مستقیم دیده، اندازه‌گیری یا ثبت شده؛ به‌تنهایی تفسیر را اثبات نمی‌کند.
استنتاج|نتیجه‌ای از مشاهدات یا مقدمات که با اطلاعات تازه تغییرپذیر است.
فرضیه|توضیح یا ادعای موقت برای سنجش با شواهد؛ فرضیهٔ علمی به آزمون نیاز دارد.
شاهد|اطلاعات، ثبت یا اندازه‌گیری مرتبط که می‌تواند ادعا را تقویت یا تضعیف کند.
شاهد مخالف|اطلاعات مرتبط که با ادعا ناسازگار است یا قوت آن را محدود می‌کند.
عدم قطعیت|مرزهای دانسته‌های ما به دلیل کمبود اطلاعات، تفسیرها یا محدودیت اندازه‌گیری.
منبع|خاستگاه اطلاعات، قابل ارزیابی از نظر نزدیکی، اعتبار، زمینه و استقلال.
بازبینی|در LuxDot بررسی دوبارهٔ تعریف یا تصمیم، ثبت دلیل و نگهداری نسخهٔ قبلی.
کرامت انسانی|ارزش ذاتی و برابر هر انسان با هر تفاوت، جایگاه یا باور.
کایزن|بهبود پیوسته با گام‌های کوچک، بازبینی و یادگیری؛ نه الزام به کمال.
روش 5S|سامان‌دهی کار با جداسازی، نظم‌دهی، پاکیزگی، استانداردسازی و استمرار.
لوکسیکون|واژه‌نامهٔ زندهٔ مفاهیم LuxDot و اصطلاحات عمومی با منشأ، پیوندها و تعریف‌های قابل بازبینی.`,
hi:`LuxDot|संज्ञान, ज्ञान, संवाद, कार्य और गरिमा के लिए खुला मानवीय वैचारिक ढाँचा।
शोर घटाएँ · संकेत बढ़ाएँ (RNIS)|हर जोड़ संकेत मजबूत करे या शोर घटाए।
Luxdotation|संदर्भ, साक्ष्य और उचित संदेह बनाए रखकर सूचना स्पष्ट करना और शोर कम करना।
Luxcent|स्पष्टता को नैतिक जिम्मेदारी से जोड़ने की अवधारणा; संख्यात्मक माप नहीं।
संज्ञानात्मक संचालन तंत्र (COS)|अवलोकन, साक्ष्य व विकल्पों की जाँच और समीक्षा योग्य कदम का शैक्षिक ढाँचा; निदान नहीं।
संकेत और कूट प्रणाली (SLS)|संकेत, कूट और संवाद का ढाँचा, जिसमें ज्ञान स्पेक्ट्रम, पहचान शब्दकोश और कूट प्रयोगशाला हैं।
जीवंत शोध|स्रोतों, आपत्तियों और जाँचों के साथ बदलता शोध, जो पुराने संस्करण सुरक्षित रखता है।
जीवंत स्मृति|गोपनीयता और समीक्षा के साथ नाम, कथाएँ और गवाहियाँ सहेजना, लोगों को संख्या न बनाना।
जीवंत पुस्तक|ढाँचे के विकास का संवादात्मक रिकॉर्ड, पुराने संस्करण, संदर्भ और संस्थापक संदेश सहित।
साझा आधार|चुने धार्मिक व मानवतावादी ग्रंथों के मूल्यों का तुलनात्मक एटलस, संदर्भ और अंतर सहित।
ज्ञान स्पेक्ट्रम|रंग और प्रतीकों से ज्ञान क्षेत्रों का दृश्य संगठन, साक्ष्य की स्थिति से अलग।
ज्ञान कार्टूश|LuxDot में विषय या परियोजना की पहचान और प्रतीक दिखाने वाला दृश्य फ्रेम; अधिकार नहीं देता।
संकेत|LuxDot में प्रश्न या कार्य से जुड़ी सूचना; मूल्य संदर्भ और साक्ष्य पर निर्भर है।
शोर|LuxDot में समझ रोकने या ध्यान भटकाने वाली सामग्री; असहमति अपने आप शोर नहीं।
संदर्भ|परिस्थिति, समय, स्थान और भाषा जो सूचना या घटना का अर्थ समझने में मदद करते हैं।
अवलोकन|सीधे देखे, मापे या दर्ज किए गए का वर्णन; अकेले व्याख्या सिद्ध नहीं करता।
निष्कर्ष|अवलोकनों या आधारों से निकला परिणाम, जो नई सूचना से बदल सकता है।
परिकल्पना|साक्ष्य से परखने योग्य अस्थायी व्याख्या या दावा; वैज्ञानिक परिकल्पना को परीक्षण चाहिए।
साक्ष्य|प्रासंगिक सूचना, रिकॉर्ड या माप जो दावे को मजबूत या कमजोर कर सके।
विपरीत साक्ष्य|प्रासंगिक सूचना जो दावे का विरोध करे या उसकी शक्ति सीमित करे।
अनिश्चितता|अधूरी सूचना, अलग व्याख्याओं या मापन सीमाओं के कारण कथनों की ज्ञात सीमा।
स्रोत|सूचना की उत्पत्ति, जिसकी निकटता, विश्वसनीयता, संदर्भ और स्वतंत्रता जाँची जाती है।
समीक्षा|LuxDot में परिभाषा या निर्णय फिर परखना, कारण दर्ज करना और पूर्व संस्करण रखना।
मानव गरिमा|हर मनुष्य का जन्मजात समान मूल्य, भेद, पद या आस्था से स्वतंत्र।
काइज़ेन|छोटे कदमों, समीक्षा और परिणामों से सीखकर सतत सुधार; पूर्णता की माँग नहीं।
5S विधि|कार्यस्थल का छँटाई, व्यवस्था, सफाई, मानकीकरण और निरंतरता से संगठन।
Luxicon|LuxDot की अवधारणाओं और सामान्य शब्दों का जीवंत शब्दकोश, स्रोत, संबंध और समीक्षा योग्य परिभाषाओं सहित।`,
id:`LuxDot|Kerangka konseptual manusia terbuka untuk kognisi, pengetahuan, komunikasi, tindakan dan martabat.
Kurangi gangguan · kuatkan sinyal (RNIS)|Setiap tambahan harus memperkuat sinyal atau mengurangi gangguan.
Luxdotation|Memperjelas informasi dan mengurangi gangguan sambil menjaga konteks, bukti dan keraguan relevan.
Luxcent|Konsep yang menghubungkan kejernihan dengan tanggung jawab etis; bukan ukuran angka.
Sistem Operasi Kognitif (COS)|Kerangka edukatif untuk mengamati, memeriksa bukti dan alternatif serta memilih langkah yang dapat ditinjau; bukan diagnosis.
Sistem sinyal dan pengodean (SLS)|Kerangka sinyal, pengodean dan komunikasi dengan spektrum pengetahuan, kamus identitas dan laboratorium pada beragam tahap.
Riset hidup|Riset yang berubah dengan sumber, sanggahan dan pengujian sambil menjaga versi sebelumnya.
Memori hidup|Menyimpan nama, cerita dan kesaksian dengan privasi dan peninjauan, bukan mereduksi manusia menjadi angka.
Buku hidup|Catatan interaktif perkembangan kerangka, dengan edisi, referensi dan pesan pendirian yang terpelihara.
Landasan bersama|Atlas membandingkan nilai teks agama dan humanis terpilih dengan menjaga konteks dan perbedaan.
Spektrum pengetahuan|Pengaturan visual bidang pengetahuan dengan warna dan simbol, terpisah dari status bukti.
Kartus pengetahuan|Dalam LuxDot, bingkai visual identitas dan simbol topik atau proyek; tidak memberi otoritas.
Sinyal|Dalam LuxDot, informasi relevan bagi pertanyaan atau tugas; nilainya bergantung pada konteks dan bukti.
Gangguan|Dalam LuxDot, materi yang menghambat pemahaman atau mengalihkan perhatian; perbedaan pendapat tidak selalu gangguan.
Konteks|Keadaan, waktu, tempat dan bahasa yang membantu memahami informasi atau peristiwa.
Pengamatan|Deskripsi apa yang langsung dilihat, diukur atau dicatat; sendiri tidak membuktikan penafsiran.
Inferensi|Kesimpulan dari pengamatan atau premis yang dapat berubah jika ada informasi baru.
Hipotesis|Penjelasan atau klaim sementara untuk dinilai dengan bukti; hipotesis ilmiah perlu diuji.
Bukti|Informasi, catatan atau pengukuran relevan yang dapat mendukung atau melemahkan klaim.
Bukti tandingan|Informasi relevan yang bertentangan dengan klaim atau membatasi kekuatannya.
Ketidakpastian|Batas yang diketahui dari pernyataan karena informasi tidak lengkap, penafsiran atau keterbatasan pengukuran.
Sumber|Asal informasi yang dinilai atas kedekatan, keandalan, konteks dan independensi.
Revisi|Dalam LuxDot, meninjau ulang definisi atau keputusan, mencatat alasan dan menyimpan versi sebelumnya.
Martabat manusia|Nilai yang melekat dan setara pada setiap orang, terlepas dari perbedaan, status atau keyakinan.
Kaizen|Perbaikan berkelanjutan melalui langkah kecil, tinjauan dan belajar dari hasil; bukan tuntutan kesempurnaan.
Metode 5S|Mengatur tempat kerja dengan pemilahan, penataan, pembersihan, standardisasi dan pemeliharaan.
Luxicon|Kamus hidup konsep LuxDot dan istilah umum dengan asal, hubungan dan definisi yang dapat ditinjau.`,
zh:`LuxDot|面向认知、知识、交流、行动及尊严的开放人文概念框架。
降低噪声 · 增强信号（RNIS）|每一项新增内容都应增强信号或减少噪声。
Luxdotation|在保留背景、证据和合理疑问的同时澄清信息并减少噪声。
Luxcent|将清晰性与伦理责任相联系的概念，并非数值指标。
认知操作系统（COS）|用于观察、核查证据与备选解释、选择可复核行动的教育框架，不是诊断。
信号与编码系统（SLS）|信号、编码和交流框架，涵盖处于不同开发阶段的知识光谱、身份词典和编码实验室。
动态研究|随来源、质疑及检验而演进，并保留先前版本的研究。
活的记忆|在保护隐私和核查的前提下保存姓名、故事和见证，不把人简化为数字。
活的书|记录框架发展的交互式著作，保留先前版本、参考资料和创始信息。
共同基础|比较选定宗教及人文文本中的价值观并保留背景和差异的图谱。
知识光谱|用颜色与符号组织知识领域的视觉层，与证据状态相区分。
知识铭框|LuxDot 中承载主题或项目身份与符号的视觉框架，不赋予权威。
信号|LuxDot 中与问题或任务相关的信息，价值取决于背景和证据。
噪声|LuxDot 中妨碍理解或使注意力偏离问题的内容；不同意见并不必然是噪声。
背景|帮助理解信息或事件含义的情境、时间、地点与语言。
观察|描述直接看到、测量或记录的内容；本身不能证明某种解释。
推断|从观察或前提得出的结论，可随新信息而变化。
假设|需用证据评估的暂时解释或主张；科学假设需要可检验性。
证据|可能支持或削弱主张的相关信息、记录或测量结果。
反证|与主张冲突或限制其支持力度的相关信息。
不确定性|因信息不足、解释不同或测量限制而产生的已知断言边界。
来源|信息的出处，从接近性、可靠性、背景及独立性评估。
修订|在 LuxDot 中重新审查定义或决定、记录变更理由并保留前一版本。
人的尊严|每个人固有且平等的价值，无关差异、地位或信仰。
改善（Kaizen）|通过小步骤、复核和从结果学习来持续改善，并非要求完美。
5S 方法|通过整理、整顿、清扫、清洁规范与维持素养来组织工作场所。
Luxicon|LuxDot 概念及通用术语的活词典，呈现定义出处、关联及可修订性。`,
pt:`LuxDot|Estrutura conceitual humana aberta para cognição, conhecimento, comunicação, ação e dignidade.
Reduzir ruído · aumentar sinal (RNIS)|Cada adição deve fortalecer o sinal ou reduzir o ruído.
Luxdotation|Esclarecer informação e reduzir ruído preservando contexto, evidências e dúvidas pertinentes.
Luxcent|Conceito que liga clareza à responsabilidade ética; não é medida numérica.
Sistema Operacional Cognitivo (COS)|Estrutura educativa para observar, examinar evidências e alternativas e escolher passo revisável; não é diagnóstico.
Sistema de sinais e codificação (SLS)|Estrutura de sinais, codificação e comunicação com espectro do conhecimento, dicionário de identidade e laboratório em estágios diferentes.
Pesquisa viva|Pesquisa que muda com fontes, objeções e testes, preservando versões anteriores.
Memória viva|Preservar nomes, histórias e testemunhos com privacidade e revisão, sem reduzir pessoas a números.
Livro vivo|Registro interativo da evolução da estrutura, preservando edições, referências e mensagens fundadoras.
Base comum|Atlas comparando valores em textos religiosos e humanistas selecionados, preservando contexto e diferenças.
Espectro do conhecimento|Organização visual dos campos por cores e símbolos, distinta do estado das evidências.
Cartucho de conhecimento|No LuxDot, moldura visual de identidade e símbolos de tema ou projeto, sem conferir autoridade.
Sinal|No LuxDot, informação pertinente a pergunta ou tarefa; valor depende de contexto e evidência.
Ruído|No LuxDot, material que dificulta compreensão ou distrai da pergunta; discordância não é necessariamente ruído.
Contexto|Circunstâncias, tempo, lugar e língua que ajudam a entender informação ou evento.
Observação|Descrição do que foi diretamente visto, medido ou registrado; sozinha não prova uma interpretação.
Inferência|Conclusão derivada de observações ou premissas, sujeita a mudança com novas informações.
Hipótese|Explicação ou afirmação provisória avaliada por evidências; hipótese científica precisa ser testável.
Evidência|Informação, registro ou medida pertinente que pode apoiar ou enfraquecer uma afirmação.
Contraevidência|Informação pertinente que contraria uma afirmação ou limita sua força.
Incerteza|Limites conhecidos das afirmações por informação incompleta, interpretações ou restrições de medida.
Fonte|Origem da informação, avaliada por proximidade, confiabilidade, contexto e independência.
Revisão|No LuxDot, reexaminar definição ou decisão, registrar motivo e preservar a versão anterior.
Dignidade humana|Valor inerente e igual de toda pessoa, independente de diferenças, posição ou crença.
Kaizen|Melhoria contínua por pequenos passos, revisão e aprendizagem dos resultados; não exige perfeição.
Método 5S|Organização do trabalho por classificação, ordenação, limpeza, padronização e manutenção.
Luxicon|Dicionário vivo de conceitos LuxDot e termos gerais, com origem, relações e definições revisáveis.`,
sw:`LuxDot|Mfumo wazi wa dhana za kibinadamu kwa utambuzi, maarifa, mawasiliano, tendo na utu.
Punguza kelele · imarisha ishara (RNIS)|Kila nyongeza iimarishe ishara au ipunguze kelele.
Luxdotation|Kufafanua taarifa na kupunguza kelele huku ukihifadhi muktadha, ushahidi na shaka zinazofaa.
Luxcent|Dhana inayounganisha uwazi na wajibu wa kimaadili; si kipimo cha nambari.
Mfumo wa uendeshaji wa utambuzi (COS)|Mfumo wa elimu wa kuchunguza, kukagua ushahidi na mbadala, kuchagua hatua inayokaguliwa; si utambuzi wa ugonjwa.
Mfumo wa ishara na usimbaji (SLS)|Mfumo wa ishara, usimbaji na mawasiliano wenye wigo wa maarifa, kamusi ya utambulisho na maabara katika hatua tofauti.
Utafiti hai|Utafiti unaobadilika kwa vyanzo, pingamizi na majaribio, ukihifadhi matoleo ya awali.
Kumbukumbu hai|Kuhifadhi majina, hadithi na shuhuda kwa faragha na ukaguzi, bila kuwafanya watu nambari.
Kitabu hai|Rekodi shirikishi ya maendeleo ya mfumo, inayohifadhi matoleo, marejeleo na ujumbe wa msingi.
Msingi wa pamoja|Atlasi inayolinganisha maadili katika maandiko ya dini na ya kibinadamu yaliyochaguliwa, ikihifadhi muktadha na tofauti.
Wigo wa maarifa|Mpangilio wa kuona wa maeneo ya maarifa kwa rangi na alama, tofauti na hali ya ushahidi.
Fremu ya maarifa|Katika LuxDot, fremu ya kuona ya utambulisho na alama za mada au mradi, bila kutoa mamlaka.
Ishara|Katika LuxDot, taarifa muhimu kwa swali au kazi; thamani hutegemea muktadha na ushahidi.
Kelele|Katika LuxDot, yaliyomo yanayozuia uelewa au kuvuruga umakini; kutokubaliana si kelele kila mara.
Muktadha|Hali, wakati, mahali na lugha zinazosaidia kuelewa taarifa au tukio.
Uchunguzi|Maelezo ya kilichoonekana, kupimwa au kurekodiwa moja kwa moja; pekee hayathibitishi tafsiri.
Hitimisho|Jibu linalotokana na uchunguzi au hoja za awali, linaloweza kubadilika kwa taarifa mpya.
Dhana tete|Maelezo au dai la muda la kupimwa kwa ushahidi; dhana ya kisayansi huhitaji jaribio.
Ushahidi|Taarifa, rekodi au kipimo husika ambacho kinaweza kuunga mkono au kudhoofisha dai.
Ushahidi wa kupinga|Taarifa husika inayopingana na dai au inayopunguza nguvu yake.
Kutokuwa na uhakika|Mipaka inayojulikana ya madai kwa sababu ya taarifa pungufu, tafsiri au vipimo.
Chanzo|Asili ya taarifa, inayotathminiwa kwa ukaribu, uaminifu, muktadha na uhuru.
Mapitio|Katika LuxDot, kukagua ufafanuzi au uamuzi tena, kurekodi sababu na kuhifadhi toleo la awali.
Utu wa binadamu|Thamani ya asili na sawa ya kila mtu bila kujali tofauti, hadhi au imani.
Kaizen|Uboreshaji endelevu kwa hatua ndogo, ukaguzi na kujifunza matokeo; si hitaji la ukamilifu.
Mbinu ya 5S|Kupanga mahali pa kazi kwa kuchambua, kupanga, kusafisha, kuweka viwango na kudumisha.
Luxicon|Kamusi hai ya dhana za LuxDot na istilahi za jumla yenye asili, uhusiano na ufafanuzi unaokaguliwa.`,
ku:`LuxDot|Çarçoveya têgehî ya vekirî ji bo têgihiştin, zanîn, ragihandin, kiryar û rûmeta mirovan.
Gurçokê kêm bike · sînyalê bihêz bike (RNIS)|Her zêdekirin divê sînyalê bihêz bike an gurçokê kêm bike.
Luxdotation|Agahî zelal kirin û gurçok kêm kirin, bi parastina çarçove, delîl û gumanên têkildar.
Luxcent|Têgeha zelaliyê bi berpirsiyariya exlaqî ve girê dide; ne pîvana hejmarî ye.
Pergala xebitandina têgihiştinê (COS)|Çarçoveya perwerdeyî ji bo çavdêrî, kontrola delîl û alternatîfan, hilbijartina gavê; ne teşxîs e.
Pergala sînyal û kodkirinê (SLS)|Çarçoveya sînyal, kodkirin û ragihandinê bi spektruma zanînê, ferhenga nasnameyê û laboratoriyê.
Lêkolîna zindî|Lêkolîna bi çavkanî, îtîraz û ceribandinan diguhere, guhertoyên berê diparêze.
Bîranîna zindî|Parastina nav, çîrok û şahidiyê bi taybetî û kontrolê, ne veguherandina mirovan bo hejmaran.
Pirtûka zindî|Tomara têkildar a pêşveçûna çarçoveyê, bi parastina guherto, referans û peyamên bingehîn.
Bingeha hevpar|Atlasek ku nirxên nivîsên olî û mirovparêz berhev dike, çarçove û cudahiyan diparêze.
Spektruma zanînê|Rêxistina dîtbarî ya qadên zanînê bi reng û sembolan, ji rewşa delîlan cuda.
Çarçoveya zanînê|Di LuxDot de çarçoveya dîtbarî ya nasname û sembolên mijar an projeyê, ne desthilatî.
Sînyal|Di LuxDot de agahiya têkildarî pirs an karê; nirx girêdayî çarçove û delîlan e.
Gurçok|Di LuxDot de tiştê têgihiştinê asteng dike an balê belav dike; nakokî her tim gurçok nîne.
Çarçove|Rewş, dem, cih û ziman ku alîkariya têgihiştina agahî an bûyerê dikin.
Çavdêrî|Danasîna tiştê rasterast dîtî, pîvandî an tomarkirî; bi tena xwe şîrove îspat nake.
Encam|Encama ji çavdêrî an pêşmercên hatî derxistin, ku bi agahiya nû diguhere.
Hîpotez|Şîrove an îdiaya demkî ji bo nirxandina bi delîlan; hîpoteza zanistî ceribandinê dixwaze.
Delîl|Agahî, tomar an pîvana têkildar ku îdiayê piştgirî an lawaz dike.
Delîla dijber|Agahiya têkildar ku dijî îdiayê ye an hêza wê sînordar dike.
Nediyarî|Sînorên zanînê ji ber agahiya kêm, şîroveyên cuda an sînorên pîvanê.
Çavkanî|Koka agahiyê, li gorî nêzîkbûn, pêbawerî, çarçove û serbixwebûnê tê nirxandin.
Nirxandina nû|Di LuxDot de kontrolkirina nû ya pênase an biryarê, tomarkirina sedemê û parastina guhertoya berê.
Rûmeta mirovî|Nirxê xwezayî û wekhev ê her mirovî, bêyî cudahî, statû an bawerî.
Kaizen|Pêşxistina domdar bi gavên biçûk, kontrol û fêrbûna ji encaman; ne daxwaza temambûnê.
Rêbaza 5S|Rêxistina cihê kar bi tesnîf, rêzkirin, paqijkirin, standardkirin û domandinê.
Luxicon|Ferhenga zindî ya têgehên LuxDot û terimên giştî bi kok, girêdan û pênaseyên kontrolbar.`,
jv:`LuxDot|Kerangka konseptual manungsa sing mbukak kanggo kognisi, kawruh, komunikasi, tumindak lan martabat.
Kurangi gangguan · kuwatake sinyal (RNIS)|Saben tambahan kudu nguwatake sinyal utawa nyuda gangguan.
Luxdotation|Njlentrehake informasi lan nyuda gangguan kanthi njaga konteks, bukti lan rasa mangu sing cocog.
Luxcent|Konsep sing nggandhengake kajelasan karo tanggung jawab etis; dudu ukuran angka.
Sistem Operasi Kognitif (COS)|Kerangka pendidikan kanggo ngamati, mriksa bukti lan pilihan, milih langkah sing bisa dipriksa maneh; dudu diagnosis.
Sistem sinyal lan pengodean (SLS)|Kerangka sinyal, pengodean lan komunikasi kanthi spektrum kawruh, kamus identitas lan laboratorium ing tataran beda.
Panaliten urip|Panaliten sing owah manut sumber, bantahan lan pacoban, lan njaga versi sadurunge.
Pangeling urip|Njaga jeneng, crita lan paseksen kanthi privasi lan pamriksan, ora nyuda manungsa dadi angka.
Buku urip|Cathetan interaktif pangembangan kerangka sing njaga edisi, rujukan lan pesen dhasar.
Landhesan bebarengan|Atlas mbandhingake nilai ing teks agama lan humanis sing dipilih kanthi njaga konteks lan bedane.
Spektrum kawruh|Tatanan visual bidang kawruh nganggo warna lan simbol, kapisah saka status bukti.
Kartus kawruh|Ing LuxDot, bingkai visual identitas lan simbol topik utawa proyèk, ora menehi wewenang.
Sinyal|Ing LuxDot, informasi sing cocog karo pitakon utawa tugas; ajine gumantung konteks lan bukti.
Gangguan|Ing LuxDot, materi sing ngalangi pangerten utawa ngowahi perhatian; ora saben padudon dadi gangguan.
Konteks|Kahanan, wektu, papan lan basa sing mbantu mangerteni informasi utawa kedadeyan.
Pengamatan|Katrangan apa sing langsung katon, diukur utawa kacathet; ora mbuktekake tafsir dhewe.
Kesimpulan|Asil saka pengamatan utawa premis sing bisa owah nalika ana informasi anyar.
Hipotesis|Tafsir utawa pratelan sementara kanggo dipriksa nganggo bukti; hipotesis ilmiah butuh pacoban.
Bukti|Informasi, cathetan utawa pangukuran sing cocog lan bisa ndhukung utawa nglemahake pratelan.
Bukti bantahan|Informasi sing cocog lan mbantah pratelan utawa mbatesi kekuwatane.
Ketidakpastian|Wates sing dingerteni amarga informasi kurang, tafsir beda utawa wates pangukuran.
Sumber|Asal informasi sing ditliti saka cedhak, bisa dipercaya, konteks lan kamardikan.
Pamriksan maneh|Ing LuxDot, mriksa definisi utawa keputusan maneh, nyathet sebab lan njaga versi lawas.
Martabat manungsa|Aji alami lan padha kanggo saben wong, ora gumantung beda, status utawa kapercayan.
Kaizen|Pangapikan terus liwat langkah cilik, pamriksan lan sinau saka asil; ora nuntut sampurna.
Metode 5S|Ngatur papan kerja kanthi memilah, nata, ngresiki, nggawe standar lan njaga.
Luxicon|Kamus urip konsep LuxDot lan istilah umum kanthi asal, sesambungan lan definisi sing bisa dipriksa maneh.`
};
const keys='home projects language title lead terms languages edition browse search category origin reset editorial policy updated export framework cos spectrum all found none foundations method systems values evidence practices institutional adapted general related source context copy link copied failed definition firstAdded version'.split(' ');
const uiRaw={
ar:`الرئيسية|المشاريع والأنظمة|اللغة|معجم لوكسدوت الحي|معجم يربط المصطلحات بالمفاهيم والممارسات والسياقات، ويميّز التعريف المؤسسي عن المصطلح المعرفي العام.|مصطلحاً|لغة|إصدار المعجم|استكشف المعجم|ابحث بالاسم أو الرمز أو التعريف|المجال|طبيعة المصطلح|إعادة ضبط|كيف يُقرأ المعجم؟|التعريفات قابلة للمراجعة؛ المصطلح المؤسسي ليس برهاناً علمياً ولا يعني أن المشروع المرتبط به مفعّل. المصطلحات العامة مبسّطة تعليمياً، مع ذكر المراجع المناسبة.|آخر تحديث|تنزيل المعجم بهذه اللغة|الإطار المفاهيمي|مختبر الإدراك|الطيف المعرفي|الكل|المصطلحات المطابقة|لا توجد نتائج مطابقة.|التأسيس والفلسفة|المنهج|الأنظمة|القيم|الأدلة والمعرفة|الممارسات|مصطلح مؤسسي|استعمال خاص بلوكسدوت|مصطلح معرفي عام|مفاهيم مرتبطة|مرجع للقراءة|السياق والمشروع|نسخ التعريف|نسخ رابط المصطلح|تم النسخ|تعذّر النسخ؛ يمكنك تحديد النص يدوياً.|التعريف|أضيف إلى المعجم|نسخة التعريف`,
en:`Home|Projects & systems|Language|LuxDot Living Lexicon|A dictionary connecting concepts, practices and contexts, distinguishing institutional definitions from general knowledge terms.|terms|languages|Lexicon edition|Explore the lexicon|Search by name, code or definition|Domain|Term origin|Reset|How to read the lexicon|Definitions are reviewable. An institutional term is neither scientific proof nor evidence that a related project is active. General terms are educational summaries, with relevant references.|Last updated|Download lexicon in this language|Conceptual framework|Cognitive lab|Knowledge Spectrum|All|Matching terms|No matching results.|Foundations & philosophy|Method|Systems|Values|Evidence & knowledge|Practices|Institutional term|LuxDot-specific usage|General knowledge term|Related concepts|Further reading|Context and project|Copy definition|Copy term link|Copied|Copy unavailable; select text manually.|Definition|Added to lexicon|Definition version`,
nl:`Home|Projecten & systemen|Taal|Levend LuxDot-lexicon|Een woordenboek dat begrippen, praktijken en contexten verbindt en institutionele definities van algemene kennistermen onderscheidt.|termen|talen|Lexiconeditie|Verken het lexicon|Zoek op naam, code of definitie|Domein|Herkomst term|Herstellen|Hoe lees je het lexicon?|Definities zijn herzienbaar. Een institutionele term is geen wetenschappelijk bewijs en bewijst niet dat een project actief is. Algemene termen zijn educatieve samenvattingen met relevante bronnen.|Laatst bijgewerkt|Lexicon in deze taal downloaden|Conceptueel kader|Cognitief lab|Kennisspectrum|Alles|Passende termen|Geen passende resultaten.|Grondslagen & filosofie|Methode|Systemen|Waarden|Bewijs & kennis|Praktijken|Institutionele term|LuxDot-specifiek gebruik|Algemene kennisterm|Verwante begrippen|Verder lezen|Context en project|Definitie kopiëren|Termlink kopiëren|Gekopieerd|Kopiëren lukt niet; selecteer de tekst handmatig.|Definitie|Toegevoegd aan lexicon|Definitieversie`,
de:`Start|Projekte & Systeme|Sprache|Lebendiges LuxDot-Lexikon|Ein Wörterbuch, das Begriffe, Praktiken und Kontexte verbindet und institutionelle Definitionen von allgemeinen Fachbegriffen trennt.|Begriffe|Sprachen|Lexikonausgabe|Lexikon erkunden|Nach Name, Code oder Definition suchen|Bereich|Begriffsherkunft|Zurücksetzen|Wie liest man das Lexikon?|Definitionen sind überprüfbar. Ein institutioneller Begriff ist kein wissenschaftlicher Beleg und beweist kein aktives Projekt. Allgemeine Begriffe sind Lernzusammenfassungen mit relevanten Quellen.|Zuletzt aktualisiert|Lexikon in dieser Sprache herunterladen|Konzeptioneller Rahmen|Kognitionslabor|Wissensspektrum|Alle|Passende Begriffe|Keine passenden Ergebnisse.|Grundlagen & Philosophie|Methode|Systeme|Werte|Belege & Wissen|Praktiken|Institutioneller Begriff|LuxDot-spezifische Verwendung|Allgemeiner Wissensbegriff|Verwandte Begriffe|Weiterführende Literatur|Kontext und Projekt|Definition kopieren|Begriffslink kopieren|Kopiert|Kopieren nicht möglich; Text manuell auswählen.|Definition|Ins Lexikon aufgenommen|Definitionsversion`,
fr:`Accueil|Projets et systèmes|Langue|Lexique vivant LuxDot|Un lexique qui relie concepts, pratiques et contextes en distinguant définitions institutionnelles et termes généraux.|termes|langues|Édition du lexique|Explorer le lexique|Chercher par nom, code ou définition|Domaine|Origine du terme|Réinitialiser|Comment lire le lexique ?|Les définitions sont révisables. Un terme institutionnel n’est pas une preuve scientifique ni une preuve qu’un projet est actif. Les termes généraux sont des résumés éducatifs avec références adaptées.|Dernière mise à jour|Télécharger le lexique dans cette langue|Cadre conceptuel|Laboratoire cognitif|Spectre des connaissances|Tout|Termes correspondants|Aucun résultat correspondant.|Fondements et philosophie|Méthode|Systèmes|Valeurs|Preuves et connaissances|Pratiques|Terme institutionnel|Usage propre à LuxDot|Terme général|Concepts liés|Pour aller plus loin|Contexte et projet|Copier la définition|Copier le lien du terme|Copié|Copie impossible ; sélectionnez le texte manuellement.|Définition|Ajouté au lexique|Version de définition`,
es:`Inicio|Proyectos y sistemas|Idioma|Léxico vivo LuxDot|Diccionario que conecta conceptos, prácticas y contextos, diferenciando definiciones institucionales de términos generales.|términos|idiomas|Edición del léxico|Explorar el léxico|Buscar por nombre, código o definición|Dominio|Origen del término|Restablecer|¿Cómo leer el léxico?|Las definiciones son revisables. Un término institucional no es prueba científica ni demuestra que un proyecto esté activo. Los términos generales son resúmenes educativos con referencias pertinentes.|Última actualización|Descargar léxico en este idioma|Marco conceptual|Laboratorio cognitivo|Espectro del conocimiento|Todo|Términos coincidentes|No hay resultados coincidentes.|Fundamentos y filosofía|Método|Sistemas|Valores|Pruebas y conocimiento|Prácticas|Término institucional|Uso propio de LuxDot|Término general|Conceptos relacionados|Lectura adicional|Contexto y proyecto|Copiar definición|Copiar enlace del término|Copiado|No se pudo copiar; selecciona el texto.|Definición|Añadido al léxico|Versión de definición`,
he:`ראשי|פרויקטים ומערכות|שפה|המילון החי של LuxDot|מילון המקשר מושגים, שיטות והקשרים ומבחין בין הגדרות מוסדיות למונחים כלליים.|מונחים|שפות|מהדורת המילון|עיון במילון|חיפוש לפי שם, קוד או הגדרה|תחום|מקור המונח|איפוס|איך לקרוא את המילון?|ההגדרות ניתנות לבחינה מחדש. מונח מוסדי אינו ראיה מדעית ואינו מעיד שפרויקט פעיל. מונחים כלליים הם תקצירים לימודיים עם מקורות מתאימים.|עדכון אחרון|הורדת המילון בשפה זו|מסגרת מושגית|מעבדת קוגניציה|ספקטרום הידע|הכול|מונחים מתאימים|אין תוצאות מתאימות.|יסודות ופילוסופיה|שיטה|מערכות|ערכים|ראיות וידע|שיטות מעשיות|מונח מוסדי|שימוש ייחודי ל־LuxDot|מונח ידע כללי|מושגים קשורים|קריאה נוספת|הקשר ופרויקט|העתקת הגדרה|העתקת קישור למונח|הועתק|ההעתקה לא זמינה; סמנו את הטקסט ידנית.|הגדרה|נוסף למילון|גרסת הגדרה`,
tr:`Ana sayfa|Projeler ve sistemler|Dil|LuxDot yaşayan sözlük|Kavramları, uygulamaları ve bağlamları birleştiren, kurumsal tanımları genel terimlerden ayıran sözlük.|terim|dil|Sözlük sürümü|Sözlüğü keşfet|Ad, kod veya tanımla ara|Alan|Terim kökeni|Sıfırla|Sözlük nasıl okunur?|Tanımlar gözden geçirilebilir. Kurumsal terim bilimsel kanıt değildir ve projenin aktif olduğunu göstermez. Genel terimler ilgili kaynaklarıyla eğitsel özetlerdir.|Son güncelleme|Bu dilde sözlüğü indir|Kavramsal çerçeve|Biliş laboratuvarı|Bilgi spektrumu|Tümü|Eşleşen terimler|Eşleşen sonuç yok.|Temeller ve felsefe|Yöntem|Sistemler|Değerler|Kanıt ve bilgi|Uygulamalar|Kurumsal terim|LuxDot'a özgü kullanım|Genel bilgi terimi|İlgili kavramlar|Ek okuma|Bağlam ve proje|Tanımı kopyala|Terim bağlantısını kopyala|Kopyalandı|Kopyalanamadı; metni elle seç.|Tanım|Sözlüğe eklendi|Tanım sürümü`,
uk:`Головна|Проєкти й системи|Мова|Живий словник LuxDot|Словник, що пов’язує поняття, практики й контексти та розрізняє інституційні визначення і загальні терміни.|термінів|мов|Видання словника|Оглянути словник|Шукати за назвою, кодом чи визначенням|Галузь|Походження терміна|Скинути|Як читати словник?|Визначення можна переглядати. Інституційний термін не є науковим доказом і не підтверджує активність проєкту. Загальні терміни — навчальні виклади з відповідними джерелами.|Оновлено|Завантажити словник цією мовою|Концептуальна основа|Лабораторія пізнання|Спектр знань|Усі|Відповідні терміни|Немає відповідних результатів.|Основи й філософія|Метод|Системи|Цінності|Докази й знання|Практики|Інституційний термін|Особливе вживання LuxDot|Загальний термін знань|Пов’язані поняття|Додаткове читання|Контекст і проєкт|Копіювати визначення|Копіювати посилання|Скопійовано|Копіювання недоступне; виділіть текст вручну.|Визначення|Додано до словника|Версія визначення`,
pl:`Strona główna|Projekty i systemy|Język|Żywy leksykon LuxDot|Słownik łączący pojęcia, praktyki i konteksty, odróżniający definicje instytucjonalne od terminów ogólnych.|terminów|języków|Wydanie leksykonu|Odkrywaj leksykon|Szukaj według nazwy, kodu lub definicji|Dziedzina|Pochodzenie terminu|Resetuj|Jak czytać leksykon?|Definicje można rewidować. Termin instytucjonalny nie jest dowodem naukowym ani dowodem aktywności projektu. Terminy ogólne to edukacyjne streszczenia z odpowiednimi źródłami.|Ostatnia aktualizacja|Pobierz leksykon w tym języku|Ramy pojęciowe|Laboratorium poznawcze|Spektrum wiedzy|Wszystkie|Pasujące terminy|Brak pasujących wyników.|Podstawy i filozofia|Metoda|Systemy|Wartości|Dowody i wiedza|Praktyki|Termin instytucjonalny|Użycie właściwe LuxDot|Ogólny termin wiedzy|Pojęcia powiązane|Dalsza lektura|Kontekst i projekt|Kopiuj definicję|Kopiuj link terminu|Skopiowano|Kopiowanie niemożliwe; zaznacz tekst ręcznie.|Definicja|Dodano do leksykonu|Wersja definicji`,
fa:`خانه|پروژه‌ها و سامانه‌ها|زبان|واژه‌نامهٔ زندهٔ LuxDot|واژه‌نامه‌ای که مفاهیم، روش‌ها و زمینه‌ها را پیوند می‌دهد و تعریف‌های نهادی را از اصطلاحات عمومی جدا می‌کند.|اصطلاح|زبان|ویرایش واژه‌نامه|کاوش واژه‌نامه|جست‌وجو با نام، کد یا تعریف|حوزه|منشأ اصطلاح|بازنشانی|چگونه واژه‌نامه را بخوانیم؟|تعریف‌ها قابل بازبینی‌اند. اصطلاح نهادی اثبات علمی یا نشانهٔ فعال بودن پروژه نیست. اصطلاحات عمومی خلاصه‌های آموزشی با منابع مرتبط‌اند.|آخرین به‌روزرسانی|دریافت واژه‌نامه به این زبان|چارچوب مفهومی|آزمایشگاه شناخت|طیف دانش|همه|اصطلاحات منطبق|نتیجه‌ای یافت نشد.|بنیادها و فلسفه|روش|سامانه‌ها|ارزش‌ها|شواهد و دانش|روش‌های عملی|اصطلاح نهادی|کاربرد ویژهٔ LuxDot|اصطلاح عمومی|مفاهیم مرتبط|مطالعهٔ بیشتر|زمینه و پروژه|کپی تعریف|کپی پیوند اصطلاح|کپی شد|کپی ممکن نیست؛ متن را دستی انتخاب کنید.|تعریف|افزوده‌شده به واژه‌نامه|نسخهٔ تعریف`,
hi:`मुखपृष्ठ|परियोजनाएँ और प्रणालियाँ|भाषा|LuxDot जीवंत शब्दकोश|अवधारणाओं, प्रथाओं और संदर्भों को जोड़ने वाला शब्दकोश, जो संस्थागत परिभाषाओं को सामान्य शब्दों से अलग करता है।|शब्द|भाषाएँ|शब्दकोश संस्करण|शब्दकोश खोजें|नाम, कोड या परिभाषा से खोजें|क्षेत्र|शब्द का मूल|रीसेट|शब्दकोश कैसे पढ़ें?|परिभाषाएँ समीक्षा योग्य हैं। संस्थागत शब्द वैज्ञानिक प्रमाण या परियोजना सक्रिय होने का प्रमाण नहीं है। सामान्य शब्द उपयुक्त संदर्भों के साथ शिक्षापरक सार हैं।|अंतिम अपडेट|इस भाषा में शब्दकोश डाउनलोड करें|वैचारिक ढाँचा|संज्ञान प्रयोगशाला|ज्ञान स्पेक्ट्रम|सभी|मिलते शब्द|कोई मेल नहीं।|आधार और दर्शन|विधि|प्रणालियाँ|मूल्य|साक्ष्य और ज्ञान|अभ्यास|संस्थागत शब्द|LuxDot का विशेष प्रयोग|सामान्य ज्ञान शब्द|संबंधित अवधारणाएँ|आगे पढ़ें|संदर्भ और परियोजना|परिभाषा कॉपी करें|शब्द लिंक कॉपी करें|कॉपी हो गया|कॉपी उपलब्ध नहीं; पाठ चुनें।|परिभाषा|शब्दकोश में जोड़ा|परिभाषा संस्करण`,
id:`Beranda|Proyek dan sistem|Bahasa|Leksikon hidup LuxDot|Kamus yang menghubungkan konsep, praktik dan konteks serta membedakan definisi institusional dan istilah umum.|istilah|bahasa|Edisi leksikon|Jelajahi leksikon|Cari nama, kode atau definisi|Bidang|Asal istilah|Atur ulang|Cara membaca leksikon|Definisi dapat ditinjau. Istilah institusional bukan bukti ilmiah atau bukti proyek aktif. Istilah umum adalah ringkasan edukatif dengan rujukan relevan.|Terakhir diperbarui|Unduh leksikon dalam bahasa ini|Kerangka konseptual|Laboratorium kognisi|Spektrum pengetahuan|Semua|Istilah cocok|Tidak ada hasil cocok.|Dasar dan filsafat|Metode|Sistem|Nilai|Bukti dan pengetahuan|Praktik|Istilah institusional|Penggunaan khusus LuxDot|Istilah umum|Konsep terkait|Bacaan tambahan|Konteks dan proyek|Salin definisi|Salin tautan istilah|Tersalin|Gagal menyalin; pilih teks manual.|Definisi|Ditambahkan ke leksikon|Versi definisi`,
zh:`首页|项目与系统|语言|LuxDot 活词典|连接概念、实践与背景，并区分机构定义和通用知识术语的词典。|术语|种语言|词典版本|探索词典|按名称、代码或定义搜索|领域|术语来源|重置|如何阅读词典？|定义可以修订。机构术语不构成科学证据，也不能证明相关项目已启动。通用术语为教育性摘要，附相关参考资料。|最后更新|下载此语言的词典|概念框架|认知实验室|知识光谱|全部|匹配术语|没有匹配结果。|基础与哲学|方法|系统|价值观|证据与知识|实践|机构术语|LuxDot 特定用法|通用知识术语|相关概念|延伸阅读|背景与项目|复制定义|复制术语链接|已复制|无法复制，请手动选中文字。|定义|加入词典|定义版本`,
pt:`Início|Projetos e sistemas|Idioma|Léxico vivo LuxDot|Dicionário que conecta conceitos, práticas e contextos e distingue definições institucionais de termos gerais.|termos|idiomas|Edição do léxico|Explore o léxico|Buscar por nome, código ou definição|Domínio|Origem do termo|Redefinir|Como ler o léxico?|Definições são revisáveis. Um termo institucional não é prova científica nem indica que o projeto está ativo. Termos gerais são resumos educativos com referências pertinentes.|Última atualização|Baixar léxico neste idioma|Estrutura conceitual|Laboratório cognitivo|Espectro do conhecimento|Todos|Termos correspondentes|Nenhum resultado correspondente.|Fundamentos e filosofia|Método|Sistemas|Valores|Evidência e conhecimento|Práticas|Termo institucional|Uso específico LuxDot|Termo geral|Conceitos relacionados|Leitura adicional|Contexto e projeto|Copiar definição|Copiar link do termo|Copiado|Cópia indisponível; selecione o texto manualmente.|Definição|Adicionado ao léxico|Versão da definição`,
sw:`Mwanzo|Miradi na mifumo|Lugha|Kamusi hai ya LuxDot|Kamusi inayounganisha dhana, mbinu na miktadha na kutenganisha ufafanuzi wa taasisi na istilahi za jumla.|istilahi|lugha|Toleo la kamusi|Chunguza kamusi|Tafuta kwa jina, msimbo au ufafanuzi|Eneo|Asili ya istilahi|Weka upya|Jinsi ya kusoma kamusi|Ufafanuzi unaweza kukaguliwa. Istilahi ya taasisi si ushahidi wa kisayansi wala uthibitisho wa mradi hai. Istilahi za jumla ni muhtasari wa elimu wenye marejeleo.|Ilisasishwa|Pakua kamusi kwa lugha hii|Mfumo wa dhana|Maabara ya utambuzi|Wigo wa maarifa|Zote|Istilahi zinazolingana|Hakuna zinazolingana.|Misingi na falsafa|Mbinu|Mifumo|Maadili|Ushahidi na maarifa|Mazoea|Istilahi ya taasisi|Matumizi maalum ya LuxDot|Istilahi ya jumla|Dhana zinazohusiana|Soma zaidi|Muktadha na mradi|Nakili ufafanuzi|Nakili kiungo cha istilahi|Imenakiliwa|Kunakili hakupatikani; chagua maandishi mwenyewe.|Ufafanuzi|Imeongezwa kamusini|Toleo la ufafanuzi`,
ku:`Destpêk|Proje û pergal|Ziman|Ferhenga zindî ya LuxDot|Ferhengek ku têgeh, pratîk û çarçoveyan girê dide û pênaseyên sazûmanî ji terimên giştî veqetîne.|terim|ziman|Guhertoya ferhengê|Ferhengê keşif bike|Li gorî nav, kod an pênase bigere|Qad|Koka terimê|Ji nû ve saz bike|Ferheng çawa tê xwendin?|Pênase kontrolbar in. Terima sazûmanî ne delîla zanistî ye û ne belgeya projeya çalak e. Terimên giştî kurtedanasînên perwerdeyî bi referansên têkildar in.|Rojanekirina dawî|Ferhengê bi vî zimanî daxîne|Çarçoveya têgehî|Laboratoriya têgihiştinê|Spektruma zanînê|Hemû|Terimên li hev tên|Encamên li hev tune ne.|Bingeh û felsefe|Rêbaz|Pergal|Nirx|Delîl û zanîn|Pratîk|Terima sazûmanî|Bikaranîna taybet a LuxDot|Terima giştî|Têgehên têkildar|Xwendina zêdetir|Çarçove û proje|Pênaseyê kopî bike|Girêdana terimê kopî bike|Hat kopîkirin|Kopî ne gengaz e; nivîsê bi dest hilbijêre.|Pênase|Li ferhengê hat zêdekirin|Guhertoya pênaseyê`,
jv:`Ngarep|Proyèk lan sistem|Basa|Leksikon urip LuxDot|Kamus sing nggandhengake konsep, praktik lan konteks lan mbedakake definisi lembaga saka istilah umum.|istilah|basa|Edisi leksikon|Jelajahi leksikon|Goleki jeneng, kode utawa definisi|Bidang|Asal istilah|Atur maneh|Carane maca leksikon?|Definisi bisa dipriksa maneh. Istilah lembaga dudu bukti ilmiah utawa bukti proyèk aktif. Istilah umum minangka ringkesan pendidikan kanthi rujukan cocog.|Pungkasan dianyari|Undhuh leksikon nganggo basa iki|Kerangka konseptual|Laboratorium kognisi|Spektrum kawruh|Kabeh|Istilah cocog|Ora ana asil sing cocog.|Dhasar lan filsafat|Metode|Sistem|Nilai|Bukti lan kawruh|Praktik|Istilah lembaga|Panganggone khusus LuxDot|Istilah umum|Konsep sing gegandhengan|Wacan tambahan|Konteks lan proyèk|Salin definisi|Salin pranala istilah|Wis disalin|Ora bisa nyalin; pilih teks kanthi manual.|Definisi|Ditambahake ing leksikon|Versi definisi`
};
const names={ar:'العربية',en:'English',nl:'Nederlands',de:'Deutsch',fr:'Français',es:'Español',tr:'Türkçe',uk:'Українська',pl:'Polski',he:'עברית',fa:'فارسی',hi:'हिन्दी',id:'Bahasa Indonesia',zh:'中文',pt:'Português',sw:'Kiswahili',ku:'Kurdî · Kurmancî',jv:'Basa Jawa'};
const entries={},ui={};
if(META.length!==ids.length)throw Error('metadata count');
for(const [lang,name] of Object.entries(names)){
 const terms=raw[lang].split('\n');if(terms.length!==ids.length)throw Error(lang+' term count '+terms.length);
 entries[lang]=Object.fromEntries(terms.map((line,i)=>{const a=line.split('|');if(a.length!==2||a.some(v=>!v.trim()))throw Error(lang+' term '+i);return [ids[i],{title:a[0],definition:a[1]}]}));
 const labels=uiRaw[lang].split('|');if(labels.length!==keys.length||labels.some(v=>!v.trim()))throw Error(lang+' UI count '+labels.length+'/'+keys.length);
 ui[lang]=Object.fromEntries(keys.map((k,i)=>[k,labels[i]]));
}
const meta=Object.fromEntries(ids.map((id,i)=>{const [category,origin,path,related]=META[i];return [id,{category,origin,path,related:related.split(' '),source:refs[id]||null,added:i<10?'2026-12-17':'2026-12-21',version:i<10?'2.0':'1.0'}]}));
const data={ids,meta,entries,ui,names,keys,updated:'2026-12-21',version:'2.0'};
if(typeof module==='object'&&module.exports)module.exports=data;else root.LuxiconData=data;
})(typeof globalThis!=='undefined'?globalThis:this);
