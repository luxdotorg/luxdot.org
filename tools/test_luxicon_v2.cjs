const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const D=require('../luxicon-data.js'),api=require('../luxicon-v2.js'),html=fs.readFileSync(require.resolve('../luxicon.html'),'utf8');
assert.equal(D.ids.length,27);assert.equal(Object.keys(D.entries).length,18);assert.equal(new Set(D.ids).size,D.ids.length);
const labels=[...html.matchAll(/data-t="([^"]+)"/g)].map(x=>x[1]);
for(const [lang,entries] of Object.entries(D.entries)){assert.equal(Object.keys(entries).length,27);for(const k of [...labels,...D.keys])assert(D.ui[lang][k]?.trim(),lang+' '+k);for(const id of D.ids){assert(entries[id].title&&entries[id].definition);assert(api.termText(D,lang,id).includes(entries[id].definition));assert(api.filterTerms(D,lang,id).includes(id));const m=D.meta[id];assert(api.categories.includes(m.category));assert(api.origins.includes(m.origin));assert(m.related.every(k=>D.ids.includes(k)&&k!==id));assert(m.path.startsWith('/'));if(m.source)assert(m.source[1].startsWith('https://'));}assert(api.exportText(D,lang).includes(entries.luxicon.definition));}
assert(api.filterTerms(D,'ar','الفَرْضِيَّة').includes('hypothesis'));
assert(api.filterTerms(D,'he','luxdotation').includes('luxdotation'));
assert.deepEqual(api.filterTerms(D,'ar','zzzznothing999'),[]);
assert(api.filterTerms(D,'en','','evidence','general').every(id=>D.meta[id].category==='evidence'&&D.meta[id].origin==='general'));
class Node{constructor(tag='DIV'){this.tagName=tag.toUpperCase();this.dataset={};this.children=[];this.value='';this.textContent='';this.attrs={};this.events={};this.href='';}append(...a){this.children.push(...a)}replaceChildren(...a){this.children=a}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,f){this.events[k]=f}fire(k){this.events[k]?.()}click(){this.onclick?.()}scrollIntoView(){}}
const nodes={};for(const [,id] of html.matchAll(/id="([^"]+)"/g))nodes[id]=new Node();
const staticLabels=labels.map(k=>Object.assign(new Node(),{dataset:{t:k}}));
const location={href:'https://luxdot.org/luxicon?lang=he#term-evidence',origin:'https://luxdot.org',hash:'#term-evidence'};
const document={getElementById:id=>nodes[id],createElement:t=>new Node(t),documentElement:new Node('html'),querySelectorAll:s=>s==='[data-t]'?staticLabels:[]};
let lastUrl,copied;
const context={document,location,URL,Intl,Date,Blob,setTimeout(){},navigator:{clipboard:{writeText:s=>{copied=s;return Promise.resolve()}}},history:{replaceState(a,b,u){lastUrl=u.href}},window:{addEventListener(){},matchMedia:()=>({matches:false})},LuxiconData:D};
context.globalThis=context;vm.runInNewContext(fs.readFileSync(require.resolve('../luxicon-v2.js'),'utf8'),context);
assert.equal(document.documentElement.lang,'he');assert.equal(document.documentElement.dir,'rtl');assert.equal(nodes.list.children.length,27);assert(nodes.detail.children.some(n=>n.textContent===D.entries.he.evidence.title));
assert.equal(nodes.lang.children.length,18);
nodes.search.value='luxcent';nodes.search.fire('input');assert.equal(nodes.list.children.length,1);assert(nodes.detail.children.some(n=>n.textContent===D.entries.he.luxcent.title));assert(lastUrl.includes('#term-luxcent'));
nodes.lang.value='nl';nodes.lang.onchange();assert.equal(document.documentElement.dir,'ltr');assert(nodes.detail.children.some(n=>n.textContent===D.entries.nl.luxcent.definition));
nodes.detail.children.find(n=>n.className==='detail-actions').children[0].click();assert(copied.includes(D.entries.nl.luxcent.definition));
nodes.search.value='does not exist xyzxyz';nodes.search.fire('input');assert.equal(nodes.list.children.length,0);assert.equal(nodes.detail.children[0].textContent,D.ui.nl.none);
nodes.reset.click();assert.equal(nodes.list.children.length,27);
nodes.category.value='evidence';nodes.category.fire('change');assert(nodes.list.children.every(b=>D.meta[b.dataset.id].category==='evidence'));
nodes.reset.click();nodes.list.children.find(b=>b.dataset.id==='luxdotation').click();assert(lastUrl.includes('#term-luxdotation'));
for(const lang of Object.keys(D.names)){nodes.lang.value=lang;nodes.lang.onchange();assert.equal(document.documentElement.lang,lang);assert.equal(document.documentElement.dir,['ar','he','fa'].includes(lang)?'rtl':'ltr');assert(staticLabels.every(n=>n.textContent===D.ui[lang][n.dataset.t]));}
console.log('Luxicon: 27 concepts, 18 complete native locales, cross-language search, category filters, related links, permalink, copy and export passed.');
