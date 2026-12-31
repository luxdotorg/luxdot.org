'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const doc={readyState:'loading',documentElement:{lang:'de'},querySelector:()=>null,getElementById:()=>null,createElement:()=>({setAttribute(){}}),addEventListener(){}};
const context={window:{matchMedia:()=>({matches:true}),LuxLang:{get:()=> 'de'}},document:doc,URL,URLSearchParams,location:new URL('https://example.test/world-calendar.html?lang=de'),Intl,Date};
for(const f of ['luxdot-calendar-data.js','luxdot-world-calendar-locales.js','luxdot-world-calendar-events.js','luxdot-world-calendar.js'])vm.runInNewContext(fs.readFileSync(f,'utf8'),context);
const {packs,keys}=context.window.LuxWorldCalendarLocales,events=context.window.LuxDotCalendarData.world,cal=context.window.LuxWorldCalendar;
assert.equal(Object.keys(packs).length,18);assert.equal(keys.length,40);
for(const [l,p] of Object.entries(packs)){for(const k of keys){assert.ok(p[k],l+'/'+k);if(!['ar','fa'].includes(l))assert.ok(!/[\u0621-\u064A]/u.test(p[k]),l+'/'+k)}}
const langs=Object.keys(packs).sort(),editorial=context.window.LuxWorldCalendarEvents;
assert.ok(events.length>0);
const sources=new Set(events.map(e=>e.en)),noteSources=new Set(events.filter(e=>e.note).map(e=>e.note));
assert.deepEqual(Object.keys(editorial.titles).sort(),[...sources].sort());
assert.deepEqual(Object.keys(editorial.notes).sort(),[...noteSources].sort());
function translated(s,l,where){assert.ok(typeof s==='string'&&s.trim(),where+'/'+l);assert.ok(!/\{[ab]\}/u.test(s),where+'/'+l);if(!['ar','fa'].includes(l))assert.ok(!/[\u0621-\u064A]/u.test(s),where+'/'+l)}
for(const [key,row] of Object.entries(editorial.titles)){
 assert.deepEqual(Object.keys(row.localized).sort(),langs.filter(l=>l!=='ar'));
 assert.deepEqual([...row.sourceArabic].sort(),[...new Set(events.filter(e=>e.en===key).map(e=>e.ar))].sort());
 for(const [l,s] of Object.entries(row.localized))translated(s,l,key);
}
for(const [key,row] of Object.entries(editorial.notes)){assert.deepEqual(Object.keys(row).sort(),langs);assert.equal(row.ar,key);for(const [l,s] of Object.entries(row))translated(s,l,key)}
for(const l of langs){assert.equal(cal.hasLocale(l),true,l);for(const e of events){const title=cal.eventText(e,l);assert.equal(title.language,l,e.en);translated(title.text,l,e.en);assert.equal(cal.eventText(e,'ar').text,e.ar);assert.equal(cal.eventText(e,'en').text,e.en);if(e.note){const note=cal.eventNote(e,l);assert.equal(note.language,l,e.note);translated(note.text,l,e.note);assert.equal(cal.eventNote(e,'ar').text,e.note)}}}
const future={en:'An unreviewed title',ar:'عنوان غير مراجع',note:'ملاحظة غير مراجعة'};
assert.equal(cal.eventText(future,'de').language,'en');assert.equal(cal.eventNote(future,'de').language,'ar');assert.equal(cal.eventNote(future,'de').text,future.note);
const stale={...events[0],ar:'عنوان مصدر تغيّر'};assert.equal(cal.eventText(stale,'de').language,'en');
assert.equal(cal.locale(),'de');assert.equal(cal.monthDates(2027,0).length,42);assert.equal(cal.iso(cal.monthDates(2027,0)[0]),'2026-12-27');assert.equal(cal.iso(cal.monthDates(2027,0)[41]),'2027-02-06');
assert.equal(cal.sourceLink({source:'javascript:alert(1)'}),null);assert.equal(cal.sourceLink({source:'https://example.test/'}),'https://example.test/');
const html=fs.readFileSync('world-calendar.html','utf8'),js=fs.readFileSync('luxdot-world-calendar.js','utf8');
assert.ok(html.includes('data-lux-world-calendar')&&js.includes("encodeURIComponent(l)+'&date='")&&js.includes("matchMedia('(max-width: 700px)')")&&js.includes("'aria-pressed'")&&js.includes("closeDetail(true)"));
console.log(`World calendar: ${langs.length} × ${keys.length} UI labels, ${events.length} fully localized events, ${sources.size} distinct titles, ${noteSources.size} fully localized notes, rollover, explicit fallback, source URL and mobile controls passed.`);
