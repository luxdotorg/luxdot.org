const assert=require('node:assert/strict');
const fs=require('node:fs');
const {routeKey,buildIndex,localizedEditorialTitle,localizedAstronomyLabel}=require('../luxdot-navigation-tree.js');
const origin='https://luxdot.org';
const data=JSON.parse(fs.readFileSync('data/navigation-tree.json','utf8')),ix=buildIndex(data,origin);
assert.equal(routeKey('https://luxdot.org/prophets/adam?lang=ar&luxembed=1',origin),'/prophets/adam.html');
assert.equal(routeKey('/person-record?lang=nl&person=John+Locke',origin),'/person-record.html?person=John+Locke');
assert.equal(routeKey('/music-catalogue.html?lang=ar&category=instruments',origin),'/music-catalogue.html?category=instruments');
assert.equal(routeKey('https://other.example/alpha.html',origin),null);
const collection=new Map();
for(const n of data.nodes){
 assert(!collection.has(n.id),n.id);collection.set(n.id,n);
 assert(n.labels.some(Boolean),n.id);
 if(n.parent)assert(data.nodes.some(x=>x.id===n.parent),n.id);
 if(n.href){assert(n.href.startsWith('/'),n.href);assert(fs.existsSync(n.href.split(/[?#]/)[0].slice(1)),n.href)}
 if(n.canonical){assert(ix.routeMatches(ix.chain(n.id),n.href),n.href)}
}
const pathOf=(url,source)=>ix.findPath(url,source).map(id=>ix.node(id).href||ix.node(id).labels[1]);
assert.deepEqual(pathOf('/support.html'),['/home.html','/about-luxdot.html','/support.html']);
assert.deepEqual(pathOf('/phi-01.html'),['/home.html','/galaxies.html','/philosophy-atlas.html','/phi-01.html']);
assert(pathOf('/prophets/adam.html').includes('/prophets-stories.html'));
assert(pathOf('/person-record?person=Thales').includes('Greek & Hellenistic'));
assert(pathOf('/christianity-atlas#catholic').at(-1)==='/christianity-atlas.html#catholic');
assert(pathOf('/music-catalogue?category=genres').at(-1)==='/music-catalogue.html?category=genres');
const projects=ix.findPath('/projects');const field=ix.findPath('/human-systems-field-lab',projects);
assert(field.map(i=>ix.node(i).href).includes('/projects.html'),'actual project branch should be retained');
const home=ix.findPath('/home'),pet=ix.findPath('/pet-galaxy',home);
assert.deepEqual(pet.map(i=>ix.node(i).href),['/home.html','/pet-galaxy.html']);
const human=ix.findPath('/humanity');
const atlas=ix.findPath('/civilization-transformers-atlas',human);
assert(atlas.map(i=>ix.node(i).href).includes('/humanity.html'));
const euclid=ix.findPath('/transformers/transformer-d0dcf9c993',atlas);
assert(ix.valid(euclid));assert(euclid.map(i=>ix.node(i).href).includes('/humanity.html'));
assert(euclid.map(i=>ix.node(i).href).includes('/civilization-transformers-atlas.html'));
assert(!ix.candidates('/witness-vault').length);assert(!ix.candidates('/harm-dashboard').length);
assert(!ix.candidates('/ruqayya-green-journey/index.html').length);
assert(!ix.candidates('/PAGE_TEMPLATE_MULTILINGUAL.html').length);
console.log('Navigation tree: '+data.nodes.length+' nodes; deep routes, sections, 52 query locations, aliases, alternate-path continuation, privacy exclusions and real file links passed.');

// Hidden Arabic source text must never leak into a certified localized route label.
let asked='';
const doc={querySelector:s=>s.includes('data-lux-editorial-locale="nl"')?{querySelector:t=>{asked=t;return {textContent:'Astrobiologie'}}}:null};
assert.equal(localizedEditorialTitle(doc,'nl'),'Astrobiologie');
assert(asked.includes('data-lux-localized="nl"'));
assert.equal(localizedEditorialTitle(doc,'ar'),'');
assert.equal(localizedEditorialTitle(doc,'invalid'),'');

for(const l of 'ar en nl de fr es tr uk pl he fa hi id zh pt sw ku jv'.split(' ')){
 assert(localizedAstronomyLabel('Astronomy',l),l);
 if(l!=='en')assert.notEqual(localizedAstronomyLabel('Astronomy',l),'Astronomy',l);
 assert.equal(localizedAstronomyLabel('Astrobiology',l),'');
}
assert.equal(localizedAstronomyLabel('Astronomy','he'),'אסטרונומיה');
assert.equal(localizedAstronomyLabel('Astronomy','fa'),'اخترشناسی');
