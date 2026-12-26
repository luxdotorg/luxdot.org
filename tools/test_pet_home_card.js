const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../live-development.js'),'utf8');
const start=source.indexOf('  function addPetGalaxyHomeCard(){'),end=source.indexOf('  async function run(){',start);
assert(start>=0&&end>start);
const root={children:[]};
class Element{constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.style={};this.attrs={};this.textContent='';}setAttribute(k,v){this.attrs[k]=v}append(...els){this.children.push(...els)}after(node){root.children.splice(root.children.indexOf(this)+1,0,node)}}
const kids=new Element('a');kids.id='luxdotKidsGalaxyCard';const library=new Element('a');root.children.push(kids,library);
let lang='ar';
const ctx={window:{LuxLang:{get:()=>lang}},document:{getElementById:id=>root.children.find(x=>x.id===id),createElement:t=>new Element(t)},encodeURIComponent};
vm.createContext(ctx);vm.runInContext(source.slice(start,end),ctx);
for(const l of ['ar','en','nl','he','de','fr','es','tr','id','jv','pt','pl','uk','fa','ku','hi','zh','sw']){
 lang=l;root.children.splice(0,root.children.length,kids,library);
 vm.runInContext('addPetGalaxyHomeCard();addPetGalaxyHomeCard()',ctx);
 assert.equal(root.children.length,3);const pet=root.children[1];
 assert.equal(pet.id,'luxdotPetGalaxyCard');assert.equal(pet.href,'pet-galaxy.html?lang='+l);assert(pet.children[1].textContent);assert(pet.children[2].textContent);assert.equal(root.children[2],library);
 if(l==='he')assert.match(pet.children[1].textContent,/[\u0590-\u05ff]/);
}
console.log('Pet Galaxy home card: immediate sibling, no duplicates, 18 localized labels and language-aware links passed.');
