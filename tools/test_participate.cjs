const assert=require("node:assert/strict"),fs=require("node:fs");
const A=require("../participate.js");
assert.deepEqual(Object.keys(A.DATA),["ar","en","nl"]);
for(const [lang,d] of Object.entries(A.DATA)){
 for(const r of A.roles){assert(d.roleNames[r]);for(const t of A.topicsByRole[r]){
  assert(d.topics[t]);const v=A.makeDraft(lang,r,t);assert(v.subject.includes(d.roleNames[r]));assert(v.body.includes(d.topics[t]));assert(v.mailto.startsWith("mailto:guardian@luxdot.org?"));
  assert.equal(new URLSearchParams(v.mailto.split("?")[1]).get("body"),v.body);
 }}
 for(const card of [...d.partnersCards,...d.contributions])assert(fs.existsSync("assets/cartouche-art/"+card[3]+".webp"));
 assert(d.steps.length===3&&d.registerEmpty&&d.privacy);
}
const d=A.makeDraft("ar","volunteer","translation","مثال & ?");
assert(d.body.includes("مثال & ?"));assert(!d.mailto.includes("مثال & ?"));
assert(!A.makeDraft("en","invalid","invalid").body.includes("undefined"));
assert.equal(A.makeDraft("en","volunteer","review","x".repeat(900)).body.match(/x{100,}/)[0].length,400);
for(const f of ["home.html","about-luxdot.html","media-center.html","support.html","legal-affairs.html","luxdot-shell-bridge.js","player-shell.html","sitemap.xml"])assert(fs.readFileSync(f,"utf8").includes("participate.html"),f);
const nav=JSON.parse(fs.readFileSync("data/navigation-tree.json","utf8"));for(const s of ["","partnerships","contributions","process","contact","transparency"])assert(nav.nodes.some(n=>n.href==="/participate.html"+(s?"#"+s:"")&&n.canonical),s);
console.log("Participation: three languages, six roles, contextual topics, local drafts, no auto-send, deep links, source assets and site entry points passed.");
