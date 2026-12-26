(function(root){
'use strict';
const core=['ar','en','nl'];
const cell=(i,iso)=>i.observations.find(o=>o.iso===iso);
const matching=(data,system)=>data.indicators.filter(i=>system==='all'||i.lki===system);
const choose=(data,system,id)=>matching(data,system).find(i=>i.id===id)||matching(data,system)[0]||data.indicators[0];
function csv(data,indicators,countries){const esc=v=>'"'+String(v??'').replace(/"/g,'""')+'"';const lines=[['iso','indicator','system','value','unit','period','status','source','source_url','edition']];for(const i of indicators)for(const c of countries){const o=cell(i,c);lines.push([c,i.id,i.lki,o.value,i.unit,o.year,o.status,data.sources[i.source].name,o.sourceUrl,data.version])}return '\ufeff'+lines.map(r=>r.map(esc).join(',')).join('\r\n')}
if(typeof module==='object'&&module.exports){module.exports={cell,matching,choose,csv};return}
const d=root.LX_OBS_DATA,L=root.LX_OBS_LOCALE,D=document,$=id=>D.getElementById(id),p=new URLSearchParams(location.search);
const valid=x=>Object.hasOwn(L.ui,x||'');let saved;try{saved=localStorage.getItem('luxdot.lang')}catch{}
let lang=valid(p.get('lang'))?p.get('lang'):valid(saved)?saved:valid(navigator.language?.split('-')[0])?navigator.language.split('-')[0]:'en';
let read=core.includes(lang)?lang:core.includes(p.get('text'))?p.get('text'):'';
let system=['SS00',...Object.keys(L.systems)].includes(p.get('system'))?p.get('system'):'all';
let indicator=choose(d,system,p.get('indicator'));
let selected=new Set(p.has('countries')?p.get('countries').split(',').filter(x=>d.countries.some(c=>c.iso===x)):d.countries.slice(0,6).map(c=>c.iso));
const T=k=>L.ui[lang][k],dir=l=>['ar','he','fa'].includes(l)?'rtl':'ltr';
const el=(tag,txt,cls)=>{let e=D.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
const opt=(v,txt)=>{const n=el('option',txt);n.value=v;return n};
const link=(href,txt,ext=false)=>{const a=el('a',txt);const u=new URL(href,location.href);if(u.origin===location.origin)u.searchParams.set('lang',lang);a.href=u;if(ext){a.target='_blank';a.rel='noopener noreferrer'}return a};
const label=(iso)=>{let idx=d.countries.findIndex(c=>c.iso===iso);if(L.countries[lang])return L.countries[lang][idx];try{return new Intl.DisplayNames([lang],{type:'region'}).of(d.countries[idx].alpha2)}catch{return L.countries.en[idx]}};
const fmt=(v,i)=>v===null?'—':new Intl.NumberFormat(lang,{minimumFractionDigits:i.decimals,maximumFractionDigits:i.decimals,numberingSystem:'latn'}).format(v);
const unit=i=>i.unit==='years'?L.unitYears[lang]:i.unit;
const active=()=>d.countries.filter(c=>selected.has(c.iso));
const sysName=s=>s==='SS00'?T('cross'):L.systems[s]?.titles[lang]||s;
const name=i=>i.names[lang];
const status=o=>o.status==='reported'?T('reported'):T(o.status);
const palettes=['#e5bf74','#72d59a','#70b5ee','#eba27c','#ac9be5','#f47f99','#91d5db','#b6dd72','#f2a6d9','#92b3fb','#f2e3a2','#ced1d9'];
function sync(){let u=new URL(location.href);u.searchParams.set('lang',lang);u.searchParams.set('system',system);u.searchParams.set('indicator',indicator.id);u.searchParams.set('countries',[...selected].join(','));if(read)u.searchParams.set('text',read);else u.searchParams.delete('text');history.replaceState(null,'',u)}
function table(head,rows,target){const th=el('thead'),r=el('tr');for(const h of head){const t=el('th',h);t.scope='col';r.append(t)}th.append(r);const body=el('tbody');for(const row of rows)body.append(row);target.replaceChildren(th,body)}
function td(txt,cls){return el('td',txt,cls)}
function rowHead(txt){const th=el('th',txt);th.scope='row';return th}
function makeStat(value,title){let b=el('div',undefined,'stat');b.append(el('strong',value),el('span',title));return b}
function localize(){D.documentElement.lang=lang;D.documentElement.dir=dir(lang);D.title=T('title')+' · LuxDot';D.querySelectorAll('[data-t]').forEach(n=>n.textContent=T(n.dataset.t));D.querySelectorAll('[data-nav]').forEach(a=>{let u=new URL(a.href);u.searchParams.set('lang',lang);a.href=u});
$('lang').replaceChildren(...Object.entries(L.names).map(([v,n])=>opt(v,n)));$('lang').value=lang;
$('system').replaceChildren(opt('all',T('all')),...['SS00',...Object.keys(L.systems)].map(s=>opt(s,s+' · '+sysName(s))));$('system').value=system;
$('indicator').replaceChildren(...matching(d,system).map(i=>opt(i.id,name(i))));$('indicator').value=indicator.id;
$('countries').replaceChildren(...d.countries.map(c=>{let l=el('label'),b=el('input');b.type='checkbox';b.checked=selected.has(c.iso);b.onchange=()=>{b.checked?selected.add(c.iso):selected.delete(c.iso);render()};l.append(b,el('span',label(c.iso)));return l}));
const count=d.indicators.flatMap(i=>i.observations).filter(o=>o.value!==null).length;
$('stats').replaceChildren(makeStat(d.countries.length,T('countries')),makeStat(d.indicators.length,T('indicators')),makeStat(count+'/'+d.countries.length*d.indicators.length,T('reported')));
$('snapshot').textContent=d.snapshot;$('version').textContent='v'+d.version+' · '+d.snapshot;
$('sources').replaceChildren(...Object.values(d.sources).map(s=>{let b=el('div',undefined,'source');b.append(el('strong',s.name));if(s.table)b.append(link(s.table,T('source'),true));b.append(link(s.method,T('method'),true));return b}));$('trend').setAttribute('aria-label',T('trend'))}
function renderCompare(){let i=indicator,meta=$('meta');meta.replaceChildren(el('h3',i.lki+' · '+name(i)),el('p',T('unit')+': '+unit(i)+' · '+T('period')+': '+i.year));if(i.year.includes('*'))meta.append(el('p',T('footnote')));
let s=el('select');s.append(opt('',T('only')),...core.map(l=>opt(l,L.names[l])));s.value=read;s.onchange=()=>{read=s.value;render()};if(!core.includes(lang)){let wrapper=el('label',T('mode')+' ');wrapper.append(s);meta.append(wrapper)}
if(read){for(const [k,v] of [['',i.description[read]],['limits',i.limit[read]]]){let n=el('p',v);n.lang=read;n.dir=dir(read);if(k)n.prepend(el('strong',L.ui[read][k]+': '));meta.append(n)}}
meta.append(link(d.sources[i.source].method,d.sources[i.source].name,true));
let rows=active().map(c=>{let o=cell(i,c.iso),tr=el('tr');tr.append(rowHead(label(c.iso)));let b=td(undefined,'barcell');if(o.value!==null){let track=el('div',undefined,'bar-track'),fill=el('div',undefined,'bar-fill');fill.style.width=Math.max(0,Math.min(100,o.value/i.max*100))+'%';track.append(fill);b.append(track)}else b.textContent=status(o);tr.append(td(fmt(o.value,i),'num'),b,td(o.year||'—','num'));let src=td();if(o.sourceUrl)src.append(link(o.sourceUrl,T('source'),true));else src.textContent='—';tr.append(src);let n=td(o.value===null?status(o):'');if(read&&o.note){const note=o.note[read];if(note){n.textContent=note;n.lang=read;n.dir=dir(read)}}tr.append(n);return tr});table([T('countries'),T('value')+' '+unit(i),'0 – '+i.max,T('period'),T('source'),T('notes')],rows,$('compare-table'));
let c=$('context');c.replaceChildren(link('/'+(L.systems[i.lki]?.path||'human-systems-lab.html'),T('dossier')+' · '+sysName(i.lki)),link('/human-systems-simulation.html?system='+i.lki,T('sim')),link('/human-systems-field-lab.html?system='+i.lki,T('field')))}
function renderCoverage(){let items=matching(d,system),cs=active(),present=items.flatMap(i=>cs.map(c=>cell(i,c.iso))).filter(o=>o.value!==null).length;$('coverage-summary').textContent=present+' / '+items.length*cs.length+' · '+T('reported');let rows=items.map(i=>{let r=el('tr');if(i.id===indicator.id)r.className='active';r.append(rowHead(name(i)+' · '+unit(i)));for(let c of cs){let o=cell(i,c.iso),t=td(),b=el('button',fmt(o.value,i));b.dataset.status=o.status;b.title=label(c.iso)+' · '+name(i)+' · '+(o.year||'—')+' · '+status(o);b.setAttribute('aria-label',b.title+' · '+b.textContent);b.onclick=()=>{indicator=i;render();$('obs-compare').scrollIntoView({block:'start',behavior:'smooth'})};t.append(b);r.append(t)}return r});table([T('indicators'),...cs.map(c=>label(c.iso))],rows,$('coverage'))}
function renderTrend(){let series=d.trend.series.filter(s=>selected.has(s.iso));$('trend-legend').replaceChildren(...series.map(s=>{let l=el('span'),sw=el('i',undefined,'swatch');sw.style.background=palettes[d.countries.findIndex(c=>c.iso===s.iso)];l.append(sw,label(s.iso));return l}));let rows=series.map(s=>{let r=el('tr');r.append(rowHead(label(s.iso)),...s.values.map(v=>td(fmt(v,{decimals:3}),'num')));let t=td();t.append(link(s.sourceUrl,T('source'),true));r.append(t);return r});table([T('countries'),...d.trend.years.map(String),T('source')],rows,$('trend-table'));draw()}
function draw(){let c=$('trend'),r=c.getBoundingClientRect();if(!r.width)return;let scale=Math.min(devicePixelRatio||1,2),w=r.width,h=r.height;c.width=w*scale;c.height=h*scale;let ctx=c.getContext('2d');ctx.scale(scale,scale);ctx.font='12px system-ui';ctx.textAlign='right';ctx.textBaseline='middle';let x=y=>47+(y-1990)/35*(w-65),y=v=>h-34-v*(h-49);for(let v=0;v<=5;v++){let n=v/5;ctx.strokeStyle='#34483a';ctx.beginPath();ctx.moveTo(47,y(n));ctx.lineTo(w-18,y(n));ctx.stroke();ctx.fillStyle='#b5c5b9';ctx.fillText(n.toFixed(1),40,y(n))}ctx.textAlign='center';for(let yr of [1990,2000,2010,2020,2025])ctx.fillText(yr,x(yr),h-15);for(let s of d.trend.series.filter(s=>selected.has(s.iso))){ctx.strokeStyle=ctx.fillStyle=palettes[d.countries.findIndex(c=>c.iso===s.iso)];ctx.lineWidth=2;ctx.beginPath();s.values.forEach((v,j)=>j?ctx.lineTo(x(d.trend.years[j]),y(v)):ctx.moveTo(x(d.trend.years[j]),y(v)));ctx.stroke();s.values.forEach((v,j)=>{ctx.beginPath();ctx.arc(x(d.trend.years[j]),y(v),2.6,0,Math.PI*2);ctx.fill()})}}
function render(){localize();renderCompare();renderCoverage();renderTrend();sync()}
$('lang').onchange=e=>{lang=e.target.value;read=core.includes(lang)?lang:'';try{localStorage.setItem('luxdot.lang',lang)}catch{}render()};$('system').onchange=e=>{system=e.target.value;indicator=choose(d,system,indicator.id);render()};$('indicator').onchange=e=>{indicator=choose(d,system,e.target.value);render()};$('all').onclick=()=>{selected=new Set(d.countries.map(c=>c.iso));render()};$('clear').onclick=()=>{selected.clear();render()};$('export').onclick=()=>{const blob=new Blob([csv(d,matching(d,system),[...selected])],{type:'text/csv;charset=utf-8'}),u=URL.createObjectURL(blob),a=el('a');a.href=u;a.download='LuxDot_SS02_observatory_v2.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};window.addEventListener('resize',draw);render();
})(globalThis);
