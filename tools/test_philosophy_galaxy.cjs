const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const phi=require('../luxdot-philosophy-entry.js');
assert.equal(Object.keys(phi.data).length,18);
for(const [l,pack] of Object.entries(phi.data)){assert.equal(pack.length,8);assert(pack.every(s=>s.trim()));assert.equal(phi.url(l,'#P012'),'/philosophy-atlas.html?lang='+l+'#P012')}
assert.equal(phi.code,'LX-PHI');assert.equal(phi.total,69);
assert(!/[\u0600-\u06ff]/u.test(JSON.stringify(phi.data.he)));
const source=read('philosophy-atlas.html'),kinds={track:16,person:29,concept:24};
for(const [kind,count] of Object.entries(kinds))assert.equal((source.match(new RegExp('data-filter="'+kind+'"','g'))||[]).length,count);
const links=[...source.matchAll(/href="(phi-\d\d\.html)(?:#([^"]+))?"/g)];assert.equal(links.length,69);
for(const [,file,fragment] of links){const html=read(file);if(fragment)assert(html.includes('id="'+fragment+'"'),file+'#'+fragment)}
assert(read('home.html').includes('id="luxdotPhilosophyGalaxyCard"'));assert(read('live-development.js').includes('pet.after(phi)'));
assert(read('luxdot-projects-v5.js').includes("['philosophy','philosophy-atlas.html'"));
assert(read('projects.html').includes('luxdot-philosophy-entry.js?v=20261221phi2'));
assert(read('philosophy-galaxy.html').includes("location.replace('/philosophy-atlas.html'+location.search+location.hash)"));
for(const name of ['science-galaxy.html','luxdot-philosophy.html','research.html'])assert(read(name).includes('philosophy-atlas.html'));
assert(fs.statSync(path.join(root,'assets/system-art/philosophy.webp')).size>10000);
console.log('LX-PHI: 69 valid local record links, 16 tracks, 53 deep anchors, 18 new-card locales, home, projects, research and alias verified.');
