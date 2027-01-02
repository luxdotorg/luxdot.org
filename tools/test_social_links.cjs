const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const expected=['https://www.facebook.com/luxdotmedia/','https://www.youtube.com/@luxdotmedia','https://www.instagram.com/luxdotmedia/','https://www.threads.com/@luxdotmedia'];
for(const p of ['home.html','media-center.html']){
 const s=fs.readFileSync(p,'utf8'),section=s.match(/<section class="lux-social"[^>]*>.*?<\/section>/s)[0];
 assert.equal((s.match(/data-lux-social/g)||[]).length,1);
 assert.deepEqual([...section.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),expected);
 assert.equal((section.match(/target="_blank" rel="noopener noreferrer"/g)||[]).length,4);
 assert.ok(s.includes('/luxdot-social-links.js?v=1')&&s.includes('/luxdot-social-links.css?v=1'));
 assert.ok(section.includes('aria-labelledby="lux-social-heading"'));
}
const langs='ar en nl de fr es tr uk pl he fa hi id zh pt sw ku jv'.split(' ');
const pack=JSON.parse(fs.readFileSync('data/content-locales/index.json','utf8')).strings;
const names=['heading','facebook','youtube','instagram','threads'];
const root={lang:'ar',dataset:{luxBilingual:'off'}},location={search:'?lang=ar'},handlers={};
const items=Array.from({length:5},(_,i)=>{const a={},b={};return{dataset:{socialCopy:String(i)},a,b,querySelector:s=>s==='.lux-social-primary'?a:b}});
const section={querySelectorAll:()=>items};
const document={documentElement:root,readyState:'complete',querySelectorAll:()=>[section],addEventListener:(k,fn)=>handlers[k]=fn};
const window={LuxLang:{get:()=>root.lang},addEventListener:()=>{}};
vm.runInNewContext(fs.readFileSync('luxdot-social-links.js','utf8'),{document,window,location,URLSearchParams,localStorage:{getItem:()=>null}});
for(const language of langs){
 location.search='?lang='+language;root.lang=language;root.dataset.luxBilingual='off';handlers.luxlang();
 assert.equal(section.lang,language);assert.equal(section.dir,['ar','he','fa'].includes(language)?'rtl':'ltr');
 for(const item of items){assert.equal(item.a.textContent,pack['social.'+names[Number(item.dataset.socialCopy)]].translations[language]);assert.equal(item.a.lang,language);assert.equal(item.b.hidden,true)}
 root.dataset.luxBilingual='on';handlers['luxdot-bilingual-change']();
 for(const item of items)assert.equal(item.b.hidden,language==='en'||item.a.textContent===item.b.textContent);
 assert.equal(items[0].b.textContent,'Follow LuxDot on social media');
}
assert.equal(items[0].a.textContent,'Tindakake LuxDot ing media sosial');
console.log('Social links: exact four approved profiles on both surfaces; 18 locales; direction, single/bilingual state, secure external links.');
