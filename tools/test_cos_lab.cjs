const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const data=require('../cos-locales.js'),api=require('../cos-lab.js'),html=fs.readFileSync(require.resolve('../cos.html'),'utf8');
assert.equal(Object.keys(data.dictionaries).length,18);
const required=[...html.matchAll(/data-t="([^"]+)"/g)].map(x=>x[1]);
for(const [lang,d] of Object.entries(data.dictionaries)){
 assert.equal(Object.keys(d).length,67,lang);
 for(const k of [...required,...data.keys])assert(d[k]?.trim(),lang+' '+k);
 assert.equal(data.examples[lang].length,12);
 const example=Object.fromEntries(api.fields.map((k,i)=>[k,data.examples[lang][i]]));
 assert.equal(api.completion(example),6);
 const text=api.buildRecord(example,[{item:'<example>',source:'citation',direction:'challenge',quality:'secondary'}],'needEvidence',k=>d[k]);
 assert(text.includes(d.challenge));assert(text.includes(d.secondary));assert(text.includes('<example>'));assert(text.includes(d.needEvidence));
}
assert.deepEqual(api.evidenceCounts([{item:'a',direction:'support'},{item:'b',direction:'challenge'},{source:'c',direction:'unclear'},{item:' ',direction:'support'}]),{support:1,challenge:1,unclear:1});
assert.deepEqual([...api.quizOrder].sort(),[0,1,2,3,4,5]);
assert.equal(api.quizOrder.filter(i=>api.answerFor(i)==='observed').length,3);
class Node{
 constructor(tag='DIV'){this.tagName=tag.toUpperCase();this.dataset={};this.children=[];this.value='';this.textContent='';this.hidden=false;this.disabled=false;this.attrs={};this.events={}}
 append(...nodes){for(const node of nodes)node.parent=this;this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 remove(){this.parent.children=this.parent.children.filter(x=>x!==this)}
 setAttribute(k,v){this.attrs[k]=v}
 querySelectorAll(s){return this.children.flatMap(n=>[...(s==='[data-t]'&&n.dataset.t?[n]:[]),...n.querySelectorAll(s)])}
 addEventListener(k,fn){this.events[k]=fn}
 fire(k){this.events[k]?.()}
 focus(){} select(){}
 click(){if(!this.disabled)this.onclick?.()}
}
const ids={};for(const [,id] of html.matchAll(/id="([^"]+)"/g))ids[id]=new Node();
const staticLabels=required.map(k=>Object.assign(new Node(),{dataset:{t:k}}));
const current={href:'https://luxdot.org/cos?lang=he'};
const document={getElementById:id=>ids[id],createElement:t=>new Node(t),documentElement:new Node('html'),title:'',querySelectorAll:s=>s==='[data-t]'?[...staticLabels,...ids.evidence.querySelectorAll(s)]:[]};
let copied;
const ctx={document,location:current,history:{replaceState(){}},URL,Blob,setTimeout(){},navigator:{clipboard:{writeText:v=>{copied=v;return Promise.resolve()}}},window:{confirm:()=>true},CosLocales:data,console};
ctx.globalThis=ctx;
vm.runInNewContext(fs.readFileSync(require.resolve('../cos-lab.js'),'utf8'),ctx);
assert.equal(document.documentElement.lang,'he');assert.equal(document.documentElement.dir,'rtl');assert.equal(ids.lang.children.length,18);
ids.make.click();assert.equal(ids.feedback.textContent,data.dictionaries.he.empty);
ids.example.click();assert.equal(ids['progress-value'].textContent,'6 / 6');assert.equal(ids.evidence.children.length,1);
ids.make.click();assert.equal(ids.output.hidden,false);assert(ids.record.value.includes(data.examples.he[0]));
ids.copy.click();assert.equal(copied,ids.record.value);
ids.lang.value='nl';ids.lang.onchange();assert.equal(document.documentElement.dir,'ltr');assert(ids.record.value.includes(data.examples.nl[0]));
ids.question.value='my own question';ids.question.fire('input');assert.equal(ids.output.hidden,true);assert.equal(ids.record.value,'');
ids.lang.value='fa';ids.lang.onchange();assert.equal(ids.question.value,'my own question');assert.equal(document.documentElement.dir,'rtl');
ids.add.click();assert.equal(ids.evidence.children.length,2);
ids.evidence.children[1].children.at(-1).click();assert.equal(ids.evidence.children.length,1);
ids.clear.click();assert.equal(ids['progress-value'].textContent,'0 / 6');assert.equal(ids.evidence.children.length,0);
for(let i=0;i<6;i++){ids[api.answerFor(api.quizOrder[i])].click();assert(ids['quiz-feedback'].textContent.includes(data.dictionaries.fa.correct));ids.next.click()}
assert.equal(ids.choices.hidden,true);assert(ids.statement.textContent.includes('6 / 6'));ids.restart.click();assert.equal(ids.choices.hidden,false);assert.equal(ids['quiz-progress'].value,0);
for(const lang of Object.keys(data.dictionaries)){ids.lang.value=lang;ids.lang.onchange();assert.equal(document.documentElement.lang,lang);assert.equal(document.documentElement.dir,['he','ar','fa'].includes(lang)?'rtl':'ltr');assert(staticLabels.every(n=>n.textContent===data.dictionaries[lang][n.dataset.t]));}
console.log('COS: 18 native dictionaries, worksheet, evidence, export, language preservation and six-question quiz passed.');
