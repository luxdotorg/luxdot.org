const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib');
const db=require('../search-index.json'),quick=require('../data/quick-search-index.json'),images=require('../data/performance-images.json');
assert.equal(db.length,quick.length);assert.deepEqual(db.map(x=>x.href),quick.map(x=>x.href));
const raw=fs.readFileSync('search-index.json'),q=fs.readFileSync('data/quick-search-index.json');
assert(q.length<raw.length*.4);assert(zlib.gzipSync(q).length<zlib.gzipSync(raw).length*.4);assert(images.display_bytes<images.original_bytes*.4);
for(const img of images.images){assert(fs.existsSync(img.original));assert(fs.existsSync(img.display));assert(img.display_bytes<img.original_bytes)}
const sitemap=fs.readFileSync('sitemap.xml','utf8'),bridge=fs.readFileSync('luxdot-shell-bridge.js','utf8'),shell=fs.readFileSync('player-shell.html','utf8');
const pages=[...sitemap.matchAll(/<loc>https:\/\/luxdot\.org\/(.*?)<\/loc>/g)].map(m=>m[1]||'index.html');
assert(pages.length>=40);for(const p of pages){assert(fs.existsSync(p));assert(bridge.includes("'/"+p+"'"));assert(shell.includes("'"+p+"'"));assert(!/vault|preview|report-verify|memory-submit|player-shell|\?/.test(p));let s=fs.readFileSync(p,'utf8');assert(s.includes('<link rel="canonical" href="https://luxdot.org/'+(p==='index.html'?'':p)+'">'))}
assert(bridge.includes('DOMContentLoaded\",loadOnce'));assert(bridge.includes('script[src*="luxdot-sls-spectrum.js"]'));assert(bridge.includes('__lxBridgeNavigating'));
console.log('Performance contract: '+pages.length+' canonical native-content public pages; compact index '+q.length+' vs '+raw.length+' bytes; '+images.images.length+' responsive images; source/fallback preserved.')
