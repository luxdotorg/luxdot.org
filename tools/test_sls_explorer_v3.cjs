const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'..'),w={},document={documentElement:{dataset:{slsExplorer:'v3'}}};
vm.runInNewContext(fs.readFileSync(path.join(dir,'luxdot-sls-spectrum.js'),'utf8'),{window:w,document,URL,URLSearchParams,location:{origin:'https://luxdot.org',pathname:'/sls-spectrum.html',search:'?lang=ar'},localStorage:{getItem:()=>null}});
const r=w.LuxDotSpectrumRegistry,lang=require('../sls-explorer-i18n.js'),m=require('../sls-explorer-v3.js');
assert.equal(r.domains.length,22);assert.equal(r.statuses.length,10);assert(r.records.length>100);assert.equal(new Set(r.records.map(x=>x.lki)).size,r.records.length);assert.equal(new Set(r.records.map(x=>x.path)).size,r.records.length);
const ids=new Set(r.domains.map(x=>x.id)),states=new Set(r.statuses.map(x=>x.id));
for(const rec of r.records){assert.match(rec.lki,/^[A-Z]{2}\d{2}$/);assert(rec.domains.length);assert(rec.domains.every(d=>ids.has(d)));assert(!rec.status||states.has(rec.status));assert(rec.titles.ar&&rec.titles.en);assert.equal(w.LuxDotLKI.codeFor(rec.path),rec.lki)}
assert.equal(Object.keys(lang.packs).length,18);for(const [l,p] of Object.entries(lang.packs)){assert.equal(Object.keys(p).length,44);assert(Object.values(p).every(Boolean));if(!['ar','en','nl'].includes(l)){assert.equal(lang.domains[l].length,22);assert.equal(lang.states[l].length,10);assert(lang.domains[l].every(Boolean));assert(lang.states[l].every(Boolean))}}
const base={query:'',prefix:'',status:'',domains:[],mode:'any',primary:false},d=id=>id,p=id=>id;
const results=(o)=>r.records.filter(rec=>m.matches(rec,{...base,...o},d,p));
assert.equal(results({}).length,r.records.length);assert(results({query:'LS03'}).some(x=>x.lki==='LS03'));
const both=results({domains:['history','religion'],mode:'all'});const either=results({domains:['history','religion'],mode:'any'});assert(both.length>0&&both.length<either.length);assert(both.every(x=>x.domains.includes('history')&&x.domains.includes('religion')));
assert(results({domains:['religion'],primary:true}).every(x=>x.domains[0]==='religion'));assert(results({status:'unassessed'}).every(x=>!x.status));assert(results({status:'hypothesis'}).every(x=>x.status==='hypothesis'));assert(results({prefix:'LS'}).every(x=>x.lki.startsWith('LS')));
assert.deepEqual(m.parseCode('SLS/0.2:history+religion|hypothesis',ids,states),{ids:['history','religion'],status:'hypothesis'});assert.deepEqual(m.parseCode('SLS/0.2:history|unassessed',ids,states),{ids:['history'],status:'unassessed'});assert.equal(m.parseCode('SLS/0.2:history+history|hypothesis',ids,states),null);assert.equal(m.parseCode('SLS/0.2:history|verified<script>',ids,states),null);assert.equal(m.parseCode('SLS/0.2:invalid|hypothesis',ids,states),null);
assert(m.toCsv([{lki:'LS03',title:'=formula',path:'x',domains:['history'],status:null}]).includes('"\'=formula"'));
assert.equal(m.normalize('الْفَرْضِيَّة'),'الفرضية');
console.log(JSON.stringify({domains:r.domains.length,statuses:r.statuses.length,lki:r.records.length,unassessed:results({status:'unassessed'}).length,locales:Object.keys(lang.packs).length,intersection:both.length,union:either.length},null,2));
