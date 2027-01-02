const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const quality=require('../data/research-quality.json');
const source=fs.readFileSync('research-quality.js','utf8');
const lng='de fr es tr uk pl he fa hi id zh pt sw ku jv'.split(' ');
const rows=fs.readFileSync('data/research-quality-locales/inline.tsv','utf8').trim().split('\n').map(l=>l.split('|'));
const expected={ar:'معيار جودة البحث',en:'Research quality standard',nl:'Norm onderzoekskwaliteit',...Object.fromEntries(lng.map((l,i)=>[l,rows.find(r=>r[0]==='inline')[i+1]]))};
const flatten=n=>[n,...n.children.flatMap(flatten)];
class El{
 constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.events={};this.attrs={};this.textContent='';this.open=false}
 append(...nodes){this.children.push(...nodes)}
 setAttribute(k,v){this.attrs[k]=v}
 querySelector(s){return flatten(this).find(n=>s[0]==='.'?n.className===s.slice(1):n.tagName===s)||null}
 addEventListener(k,f){this.events[k]=f}
}
async function run(l,pathname='island-mannar.html'){
 const main=new El('main');main.prepend=n=>main.children.unshift(n);
 const document={documentElement:{lang:'en'},readyState:'complete',createElement:t=>new El(t),getElementById:()=>null,querySelector:s=>s==='main'?main:null};
 const location={search:'?lang='+l,pathname:'/'+pathname};
 const ctx={document,location,URL,URLSearchParams,window:{},fetch:async()=>({ok:true,json:async()=>quality})};
 vm.runInNewContext(source,ctx);
 for(let i=0;i<8;i++)await new Promise(r=>setImmediate(r));
 const card=main.children[0];assert(card,l);assert.equal(card.id,'luxResearchQualityCard');assert.equal(card.lang,l);assert.equal(card.dir,['ar','he','fa'].includes(l)?'rtl':'ltr');
 const labels=flatten(card);assert.equal(labels[2].textContent,expected[l],l);
 assert.equal(labels[2].dataset.luxBiEnglish,expected.en,l);
 assert(labels.find(x=>x.textContent.endsWith(': 3')&&x.dataset.luxBiEnglish==='Listed links: 3'),l);
 card.open=true;card.events.toggle();const opened=flatten(card);
 assert(opened.find(x=>x.dataset.luxBiEnglish==='No individual claim was checked for this record in this batch.'),l);
 const urls=opened.filter(x=>x.tagName==='a').map(x=>x.href);
 for(const s of quality.records[pathname].sources)assert(urls.includes(s.url),l+s.url);
 assert(opened.find(x=>x.dataset.luxBiEnglish==='Detailed map · OpenStreetMap'&&x.lang===l),l);
 const sourceMeta=opened.find(x=>x.className==='rq-source-meta');
 assert.equal(sourceMeta.dataset.luxBiEnglish,'Listed link; not checked · From page',l);
 assert.equal(sourceMeta.lang,l);
 assert(opened.find(x=>x.tagName==='a'&&x.href.includes('/research-quality.html?lang='+l)),l);
 if(lng.includes(l)){assert(!opened.some(x=>x.textContent==='Research quality standard'||x.textContent==='Previous review recorded; not re-reviewed here'||x.textContent==='No individual claim was checked for this record in this batch.'),l);}
}
(async()=>{for(const l of Object.keys(expected))await run(l);console.log('Quality inline: 18 locales, requested language overrides stale document language, status and source metadata, bilingual English companions, source links and original labels preserved.');})().catch(e=>{console.error(e);process.exit(1)});
