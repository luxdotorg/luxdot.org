const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const quality=require('../data/research-quality.json'),tree=require('../data/navigation-tree.json');
const source=fs.readFileSync('research-quality.js','utf8'),html=fs.readFileSync('research-quality.html','utf8');
const lang='de fr es tr uk pl he fa hi id zh pt sw ku jv'.split(' ');
const rows=new Map(fs.readFileSync('data/research-quality-locales/dashboard.tsv','utf8').trim().split('\n').map(l=>{const [key,...values]=l.split('|');return [key,Object.fromEntries(lang.map((c,i)=>[c,values[i]]))]}));
const flatten=n=>[n,...n.children.flatMap(flatten)];
class El{
 constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.events={};this.attrs={};this.textContent='';this.value='';this.hidden=false}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 before(){}
 setAttribute(k,v){this.attrs[k]=v}
 querySelector(s){return flatten(this).find(n=>s[0]==='.'?n.className===s.slice(1):n.tagName===s)||null}
 querySelectorAll(s){return s==='[data-triage]'?this.children:[]}
 addEventListener(k,f){this.events[k]=f}
 scrollIntoView(){}
}
async function run(l){
 const ids=new Map([...html.matchAll(/id="(rq-[^"]+)"/g)].map(m=>[m[1],new El('div')]));
 const groups=[...html.matchAll(/data-rq="([^"]+)"/g)].map(m=>{const node=new El('span');node.dataset.rq=m[1];return node});
 for(const node of groups.filter(n=>n.dataset.rq.startsWith('triage-')||n.dataset.rq==='triage21')){node.dataset.triage=node.dataset.rq;ids.get('rq-triage-actions').append(node)}
 const catalog=new El('section');
 const document={documentElement:{lang:'en'},readyState:'complete',createElement:t=>new El(t),getElementById:id=>ids.get(id),querySelectorAll:()=>groups,querySelector:s=>s==='.rq-catalog'?catalog:null};
 const target=tree.nodes.find(n=>n.href==='/island-bikini-atoll.html'&&n.canonical);
 const q=target.locales[l];
 const location={search:'?lang='+l+'&q='+encodeURIComponent(q),pathname:'/research-quality.html'};
 const ctx={document,location,URL,URLSearchParams,window:{},fetch:async url=>({ok:true,json:async()=>url.includes('navigation-tree')?tree:quality})};
 vm.runInNewContext(source,ctx);
 for(let i=0;i<10;i++)await new Promise(r=>setImmediate(r));
 assert.equal(document.documentElement.lang,l,l);
 assert.equal(ids.get('rq-dashboard').dir,['fa','he'].includes(l)?'rtl':'ltr',l);
 const title=groups.find(n=>n.dataset.rq==='title');
 assert.equal(title.textContent,rows.get('title')[l],l);
 assert.equal(title.dataset.luxBiEnglish,'Research quality register',l);
 assert.equal(ids.get('rq-filter').children.length,15,l);
 assert.equal(ids.get('rq-method-list').children.length,4,l);
 assert.equal(ids.get('rq-method-list').children[0].lang,l,l);
 const result=flatten(ids.get('rq-results')).find(n=>n.tagName==='a'&&n.href==='/island-bikini-atoll.html?lang='+l);
 assert(result,l+' search for '+q);
 assert(result.textContent.includes(q),l);
 assert.equal(result.lang,l,l);
 assert(result.dataset.luxBiEnglish.includes('Bikini Atoll'),l);
 assert(ids.get('rq-result-count').textContent.endsWith(rows.get('results')[l]),l);
 assert(ids.get('rq-comparison-summary').dataset.luxBiEnglish.includes('compared records'),l);
 assert.equal(ids.get('rq-learn').href,'/academy.html?lang='+l+'#knowledge-evidence',l);
 const filter=ids.get('rq-filter');filter.value='triage-open';ids.get('rq-query').value='';filter.onchange();
 assert(ids.get('rq-result-count').textContent.endsWith(rows.get('results')[l]),l);
 assert.equal(ids.get('rq-filter').children.find(e=>e.value==='triage-open').textContent,rows.get('triage-open')[l],l);
}
(async()=>{for(const l of lang)await run(l);console.log('Quality dashboard: 15 additional languages, RTL, localized title search, filter and counts, bilingual English companion, method, and link-language propagation passed.')})().catch(e=>{console.error(e);process.exit(1)});
