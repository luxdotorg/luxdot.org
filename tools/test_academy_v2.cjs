const assert=require('node:assert/strict');
global.window=global;require('../academy-original-data.js');require('../academy-v2-data.js');const D=AcademyData,A=require('../academy-v2.js');
assert.equal(D.ids.length,12);assert.equal(Object.keys(D.courses).length,18);
for(const [l,units] of Object.entries(D.courses)){
 assert.equal(units.length,12,l);assert.equal(new Set(units.map(u=>u.id)).size,12,l);
 assert.equal(Object.keys(D.languages[l]).length,Object.keys(D.languages.ar).length,l);
 assert.ok(Object.values(D.languages[l]).every(v=>v.length>0),l);
 for(const u of units){assert.ok(u.title&&u.body&&u.task&&u.links.length&&u.questions.length===2,l+'/'+u.id);for(const q of u.questions){assert.ok(q[0]&&q[1][q[2]]&&q[3],l+'/'+u.id);assert.ok(q[2]>=0&&q[2]<q[1].length)}
  assert.deepEqual(A.grade(u.questions,u.questions.map(q=>q[2])),['correct','correct']);assert.deepEqual(A.grade(u.questions,[null,null]),['missing','missing']);assert.deepEqual(A.grade(u.questions,u.questions.map(q=>(q[2]+1)%q[1].length)),['wrong','wrong']);
 }
 if(l==='he')assert.ok(!/[\u0600-\u06ff]/u.test(JSON.stringify([D.languages[l],units])));
}
assert.deepEqual(A.cleanProgress(null,'["observation","observation","unknown","signals"]',D.ids),{done:['observation','signals'],last:null});
assert.deepEqual(A.cleanProgress('{"done":["learning","invalid"],"last":"media-literacy"}',null,D.ids),{done:['learning'],last:'media-literacy'});
assert.equal(A.resumeId(D.ids,{done:['observation'],last:'observation'}),'signals');
assert.equal(A.resumeId(D.ids,{done:['observation'],last:'learning'}),'learning');
assert.deepEqual(A.cleanProgress('invalid','invalid',D.ids),{done:[],last:null});
for(const l of ['ar','en','nl'])for(const [id,u] of Object.entries(AcademyOriginal[l]))assert.equal(D.courses[l].find(x=>x.id===id).questions.length,u.questions.length);
console.log('PASS: 18 locales, 216 lessons, 432 question presentations; correct/incorrect/missing answers, progress migration, resume and Hebrew script.');
