const assert=require("node:assert/strict"),fs=require("node:fs");
global.window=global;require("../academy-original-data.js");require("../academy-v2-data.js");
const base=JSON.stringify(AcademyData.courses);require("../academy-knowledge-data.js");const D=AcademyData,A=require("../academy-v2.js");
assert.equal(D.ids.length,18);assert.equal(new Set(D.ids).size,18);assert.equal(AcademyKnowledge.paths.length,6);
for(const [lang,courses] of Object.entries(D.courses)){
 assert.equal(courses.length,18);assert.deepEqual(courses.slice(0,12),JSON.parse(base)[lang]);
 const newer=courses.slice(12);for(const r of newer){assert.equal(r.stage,3);assert.equal(r.contentLang,["ar","en","nl"].includes(lang)?lang:"en");assert(r.title&&r.goal&&r.body&&r.task);assert(fs.existsSync("assets/cartouche-art/"+r.art+".webp"));assert.equal(r.questions.length,2);assert(r.links.length);for(const [,href] of r.links)assert(fs.existsSync(href.slice(1)),href);assert.deepEqual(A.grade(r.questions,r.questions.map(q=>q[2])),["correct","correct"]);assert.deepEqual(A.grade(r.questions,[null,null]),["missing","missing"]);assert.deepEqual(A.grade(r.questions,r.questions.map(q=>(q[2]+1)%q[1].length)),["wrong","wrong"])}
 for(const k of ["knowledge","knowledgeDesc","worksheet","draftTitle","questionLabel","claimLabel","sourceLabel","counterLabel","limitsLabel"])assert(D.languages[lang][k],lang+"/"+k)
}
assert.deepEqual(A.cleanProgress('{"done":["observation","knowledge-time","observation","invalid"],"last":"knowledge-dossier"}',null,D.ids),{done:["observation","knowledge-time"],last:"knowledge-dossier"});
assert.equal(A.resumeId(D.ids,{done:D.ids.slice(0,12),last:"cooperation"}),"knowledge-search");
const draft=A.cleanDraft('{"question":"سؤال","claim":"A","source":false,"counter":"B","limits":"C","bad":"private"}');assert.deepEqual(draft,{question:"سؤال",claim:"A",source:"",counter:"B",limits:"C"});
assert(A.draftText(draft,{question:"Q",claim:"Claim",source:"Source",counter:"Counter",limits:"Limits"},"Draft").includes("Q:\nسؤال"));
for(const [file,slug] of [["knowledge-timeline.html","knowledge-time"],["world-knowledge-atlas.html","knowledge-map"],["knowledge-explorer.html","knowledge-search"],["research-quality.html","knowledge-evidence"]])assert(fs.readFileSync(file,"utf8").includes("#"+slug));
let nav=JSON.parse(fs.readFileSync("data/navigation-tree.json","utf8"));for(const id of AcademyKnowledge.paths)assert(nav.nodes.some(n=>n.href==="/academy.html#"+id&&n.canonical),id);
console.log("Academy knowledge: 18 lessons, 6 new lessons in 3 languages, explicit English fallback, unchanged base curriculum, quiz/progress/draft/link contracts passed.");
