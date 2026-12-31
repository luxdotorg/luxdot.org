'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const shell=fs.readFileSync('site-shell.js','utf8'),start=shell.indexOf('/* Shared Pulse:'),end=shell.indexOf('/* v4.17.3 shared Today Context */',start);
const src=shell.slice(start,end),until=src.indexOf(" if(document.readyState==='loading')");
assert.ok(start>=0&&end>start&&until>0);
const route=new URL('https://test.invalid/research/savior/bahai.html?lang=fr');
let response,requests=0,cleared=0,timeoutFn,signal;
const document={documentElement:{lang:'de'}},window={LuxLang:{get:()=> 'ar'}};
const ctx={document,window,location:route,URLSearchParams,Intl,AbortController,localStorage:{getItem(){throw Error('disabled storage')}},fetch:async(url,options)=>{requests++;assert.equal(url,'/api/transparency');signal=options.signal;return response},setTimeout(fn,ms){assert.equal(ms,6000);timeoutFn=fn;return 1},clearTimeout(){cleared++}};
vm.runInNewContext(src.slice(0,until)+'window.pulse={pulseKeys,pulseRows,pulsePacks,pulseLocale,pulseHref,fmt,spark,fetchPulse};})();',ctx);
const lib=window.pulse,langs='ar en nl de fr es tr uk pl he fa hi id zh pt sw ku jv'.split(' ');
assert.deepEqual(Object.keys(lib.pulsePacks).sort(),langs.sort());assert.equal(lib.pulseKeys.length,29);
for(const [l,p] of Object.entries(lib.pulsePacks)){assert.equal(lib.pulseRows[l].split('|').length,29);for(const [k,v] of Object.entries(p)){assert.ok(v?.trim(),l+'/'+k);if(!['ar','fa'].includes(l))assert.ok(!/[\u0621-\u064A]/u.test(v),l+'/'+k)}}
assert.equal(lib.pulseLocale(),'fr');route.searchParams.set('lang','constructor');assert.equal(lib.pulseLocale(),'ar');
for(const [name] of [...src.matchAll(/pulseHref\('([^']+)',l\)/g)].map(m=>[m[1]])){assert.ok(fs.existsSync(name),name);const u=new URL(lib.pulseHref(name,'fa'),route);assert.equal(u.pathname,'/'+name);assert.equal(u.searchParams.get('lang'),'fa')}
assert.equal([...src.matchAll(/pulseHref\('([^']+)',l\)/g)].length,8);
assert.equal(lib.fmt(null,'en'),'—');assert.equal(lib.fmt(false,'en'),'—');assert.equal(lib.fmt(-1,'en'),'—');assert.equal(lib.fmt(0,'en'),'0');assert.ok(lib.spark([null,'bad',0,4]).includes('polyline'));assert.ok(!lib.spark(['<img onerror=alert(1)>']).includes('<img'));
assert.ok(src.includes("row.append(textNode('strong',x.title),textNode('span',x.detail))"));
assert.ok(src.includes("row.append(textNode('span',x.path),textNode('b',fmt(x.visits,l)))"));
assert.ok(src.includes('panel.inert=!open')&&src.includes('aria-expanded')&&src.includes("e.key==='Escape'"));
(async()=>{
 response={ok:false};await assert.rejects(lib.fetchPulse(),/unavailable/);assert.equal(cleared,1);
 response={ok:true,json:async()=>null};await assert.rejects(lib.fetchPulse(),/Invalid/);
 response={ok:true,json:async()=>({analytics:{status:'setup_required'}})};assert.equal((await lib.fetchPulse()).analytics.status,'setup_required');
 assert.equal(requests,3);assert.equal(cleared,3);assert.ok(signal&&!signal.aborted);timeoutFn();assert.equal(signal.aborted,true);
 console.log('Pulse: 18 × 29 UI labels, eight root routes, URL locale priority, bounded fetch, malformed data, safe plain-text rows, no fabricated metrics, accessible close.');
})().catch(err=>{console.error(err);process.exit(1)});
