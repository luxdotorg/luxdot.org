const assert=require('node:assert/strict');
const m=require('../sls-system-v4.js'),d=require('../sls-system-data-v4.js');
assert.equal(Object.keys(d.names).length,18);
for(const l of Object.keys(d.names)){assert.equal(Object.keys(d.packs[l]).length,d.keys.length,l);assert(Object.values(d.packs[l]).every(Boolean),l);assert.equal(d.entities[l].length,16,l);assert.equal(d.contexts[l].length,6,l);assert.equal(d.modes[l].length,4,l);assert.equal(d.help[l].length,4,l)}
assert.equal(m.encode(0,'LUXDOT'),'.-.. ..- -..- -.. --- -');
assert.equal(m.decode(0,'.... .. / .---- ..---'),'HI 12');
assert.equal(m.encode(1,'ABC'),'⠁⠃⠉');
assert.equal(m.decode(1,'⠓⠊ ⠁'),'HI A');
assert.equal(m.encode(2,'AJX'),'Alfa Juliett X-ray');
assert.equal(m.decode(2,'alfa JULIETT / x-ray'),'AJ X');
assert.equal(m.encode(3,'A'),'01000001');
const cases=['LuxDot · نور','עברית','中文 🙂','日本語','नमस्ते','\uFEFFHello','  spaces\n','é','𐐷'];
for(const a of cases)assert.equal(m.decode(3,m.encode(3,a)),a);
for(const mode of [0,1,2]){const a=mode===0?'ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789':'ABCDEFGHIJKLMNOPQRSTUVWXYZ';assert.equal(m.decode(mode,m.encode(mode,a)),a)}
for(const [mode,q] of [[0,'... ...---...'],[0,'.- / / -'],[1,'⠿'],[2,'Alfa Blah'],[3,'0000001'],[3,'11000000 10000000'],[3,'11101101 10100000 10000000']])assert.throws(()=>m.decode(mode,q));
assert.throws(()=>m.encode(0,'نور'));assert.throws(()=>m.encode(1,'A1'));assert.throws(()=>m.encode(3,'x'.repeat(257)));assert.throws(()=>m.encode(3,'\ud800'));
assert.deepEqual(m.timing('ET E'),[{on:true,units:1},{on:false,units:3},{on:true,units:3},{on:false,units:7},{on:true,units:1}]);
assert.deepEqual(m.timing('A'),[{on:true,units:1},{on:false,units:1},{on:true,units:3}]);
assert.equal(m.makeIdentity('research',['knowledge','evidence']),'SLS/I/0.1:research+knowledge+evidence');assert.equal(m.makeIdentity('organism',['care']),'SLS/I/0.2:organism+care');
assert.deepEqual(m.parseIdentity('SLS/I/0.1:research+knowledge+evidence'),{entity:'research',contexts:['knowledge','evidence']});
for(const q of ['SLS/I/0.1:organism','SLS/I/0.2:person+care+care','SLS/I/0.1:person+care+memory+knowledge+evidence','SLS/I/0.2:person+king','SLS/I/0.2:person<script>'])assert.equal(m.parseIdentity(q),null);
for(const id of d.entityIds)assert.equal(m.parseIdentity(m.makeIdentity(id,[])).entity,id);
console.log('SLS v0.4: 18 complete interface locales, 16 entities, six contexts, four reversible codecs, strict UTF-8 validation, Morse timing and legacy identity compatibility passed.');
