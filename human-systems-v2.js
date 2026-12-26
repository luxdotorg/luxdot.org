(function(root){
'use strict';
const core=['ar','en','nl'];
const keys=['question','experiment','metrics','alternatives','limits'];
const caseKeys=['hypothesis','experiment','metrics','alternatives','limits'];
const direction=l=>['ar','he','fa'].includes(l)?'rtl':'ltr';
function planFromSystem(system,l){return {kind:'system',id:system.id,systemIds:[system.id,...system.related],language:l,fields:Object.fromEntries(keys.map((k,i)=>[k,system.reading[l][[0,2,3,4,5][i]]]))}}
function planFromCase(c,l){return {kind:'case',id:c.id,systemIds:c.systems.slice(),language:l,fields:Object.fromEntries(caseKeys.map((k,i)=>[k,c[l][i+2]]))}}
function planDocument(p,version,now){return {schema:'luxdot.hsl.research-plan.v1',edition:version,created:now,status:'draft-not-approved-not-executed',kind:p.kind,scenario:p.id,language:p.language,systems:p.systemIds,fields:{...p.fields},reviewRequired:true,containsMeasuredResults:false}}
function resolveSystem(s,systems){return systems.find(x=>x.id===s||x.code.toLowerCase()===String(s).toLowerCase())||systems[0]}
if(typeof module==='object'&&module.exports){module.exports={planFromSystem,planFromCase,planDocument,resolveSystem};return}
const {edition:d,ui,names}=root.HSLData,D=document,$=id=>D.getElementById(id);
const valid=l=>Object.hasOwn(ui,l||'');
const pref=()=>{try{return localStorage.getItem('luxdot.lang')}catch{return null}};
const p=new URLSearchParams(location.search);
let lang=valid(p.get('lang'))?p.get('lang'):valid(pref())?pref():valid(navigator.language?.split('-')[0])?navigator.language.split('-')[0]:'en';
let textLang=core.includes(p.get('text'))||p.get('text')==='index'?p.get('text'):core.includes(lang)?lang:'index';
let system=resolveSystem(p.get('system'),d.systems),activeCase=d.cases.find(c=>c.id===p.get('case'))||d.cases[0],draft=null,seed=null;
const dict=Object.fromEntries(d.systems.map(s=>[s.id,s])),T=k=>ui[lang][k],title=s=>s.titles[lang];
const create=(tag,cls,txt)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const copyNode=(tag,cls,txt,l)=>{const n=create(tag,cls,txt);if(l){n.lang=l;n.dir=direction(l)}return n};
const opt=(v,txt)=>{const n=create('option','',txt);n.value=v;return n};
const link=(href,name,cls='button',external=false)=>{const a=create('a',cls,name);const u=new URL(href,location.href);if(u.origin===location.origin)u.searchParams.set('lang',lang);a.href=u.href;if(external){a.target='_blank';a.rel='noopener noreferrer'}return a};
const button=(txt,fn,cls='')=>{const b=create('button',cls,txt);b.type='button';b.onclick=fn;return b};
const field=(label,value,l)=>{const b=create('div','fact');b.append(create('h4','',T(label)),copyNode('p','',value,l));return b};
const stages={ar:['13 مؤشراً بين 12 دولة؛ راجع المصدر والسنة والحدود لكل قيمة.','ثلاثة بدائل لكل نظام عبر 1–24 فترة، مع اختبار الضغط وتراكم الطلب؛ افتراضات وليست تنبؤات.','بنك بروتوكولات للأنظمة التسعة؛ تجربة شام مقترحة ولم تبدأ.'],en:['13 indicators across 12 countries; inspect the source, year and limitations.','Three alternatives per system over 1–24 periods, with stress testing and backlog. Synthetic, not forecasts.','Protocols for all nine systems; the proposed Chaam trial has not started.'],nl:['13 indicatoren in 12 landen; bekijk bron, jaar en beperkingen.','Drie alternatieven per systeem over 1–24 perioden met stresstest en achterstand. Fictief, geen voorspellingen.','Protocollen voor negen systemen; de voorgestelde proef in Chaam is nog niet begonnen.']};
function sync(hash){const u=new URL(location.href);u.searchParams.set('lang',lang);u.searchParams.set('text',textLang);u.searchParams.set('system',system.code);u.searchParams.set('case',activeCase.id);if(hash)u.hash=hash;history.replaceState(null,'',u)}
function localize(){D.documentElement.lang=lang;D.documentElement.dir=direction(lang);D.title=T('title')+' · LuxDot';D.querySelectorAll('[data-t]').forEach(n=>{const x=T(n.dataset.t);if(x)n.textContent=x});D.querySelectorAll('[data-nav]').forEach(n=>{const u=new URL(n.getAttribute('href'),location.href);u.searchParams.set('lang',lang);n.href=u.pathname+u.search+u.hash});
$('lang').replaceChildren(...Object.entries(names).map(([v,n])=>opt(v,n)));$('lang').value=lang;
$('text-lang').replaceChildren(opt('index',T('index')),...core.map(l=>opt(l,names[l])));$('text-lang').value=textLang;
const stageL=core.includes(lang)?lang:null;
D.querySelectorAll('.stage-summary').forEach((n,i)=>{n.textContent=stageL?stages[stageL][i]:'';n.hidden=!stageL});
$('index-help').hidden=textLang!=='index';
}
function systemLinks(s){const out=create('div','actions');out.append(link('/'+s.path,T('dossier')),link('/human-systems-observatory.html?system='+s.code,T('observatory')),link('/human-systems-simulation.html?system='+s.code,T('sim')),link('/human-systems-field-lab.html#'+s.code,T('field')));return out}
function selectSystem(s){system=s;sync('systems');renderMap()}
function renderMap(){
const out=$('system-nodes');out.replaceChildren();
for(const s of d.systems){const b=button('',()=>selectSystem(s),'system-node');b.style.setProperty('--tone',s.color);b.setAttribute('aria-pressed',String(s===system));b.dataset.id=s.id;if(system.related.includes(s.id))b.classList.add('related');const code=create('span','code',s.code);code.dir='ltr';b.append(code,create('strong','',title(s)));out.append(b)}
const detail=$('system-detail');detail.style.setProperty('--tone',system.color);detail.replaceChildren(create('span','code',system.code),create('h3','system-name',title(system)));
if(core.includes(textLang)){const a=system.reading[textLang];detail.append(copyNode('p','sys-question',a[0],textLang));const factGrid=create('div','sys-facts');['problem','experiment','metrics','alternatives','limits'].forEach((k,i)=>factGrid.append(field(k,a[i+1],textLang)));detail.append(factGrid)}
const related=create('div','related-list');related.append(create('h4','',T('relations')));const chips=create('div','chips');for(const id of system.related){const s=dict[id],b=button(title(s),()=>selectSystem(s),'chip');b.style.setProperty('--tone',s.color);chips.append(b)}related.append(chips);detail.append(related);
const ref=create('div','reference');ref.append(create('span','quiet',T('source')),link(system.source.url,system.source.label,'reference-link',true));detail.append(ref,systemLinks(system));if(core.includes(textLang))detail.append(button(T('plan'),()=>startPlan(planFromSystem(system,textLang)),'primary'));
}
function renderCases(){
const tabs=$('case-tabs');tabs.replaceChildren();
d.cases.forEach(c=>{const b=button(c.titles[lang],()=>{activeCase=c;sync('cases');renderCases()},'case-tab');b.setAttribute('aria-pressed',String(c===activeCase));tabs.append(b)});
const out=$('case-detail');out.replaceChildren();
const pathway=create('div','case-pathway');for(const [i,id] of activeCase.systems.entries()){const s=dict[id],b=button('',()=>{selectSystem(s);$('systems').scrollIntoView({block:'start',behavior:'smooth'})},'path-node');b.style.setProperty('--tone',s.color);b.append(create('span','code',s.code),create('span','',title(s)));pathway.append(b);if(i<activeCase.systems.length-1)pathway.append(create('span','path-sep','·'))}out.append(pathway);
if(core.includes(textLang)){const c=activeCase[textLang],grid=create('div','case-facts');['problem','hypothesis','experiment','metrics','alternatives','limits'].forEach((k,i)=>grid.append(field(k,c[i+1],textLang)));out.append(grid,button(T('plan'),()=>startPlan(planFromCase(activeCase,textLang)),'primary'))}
}
function startPlan(p){seed=structuredClone(p);draft=structuredClone(p);renderPlan();$('plan').scrollIntoView({block:'start',behavior:'smooth'})}
function renderPlan(){const panel=$('plan');panel.hidden=!draft;if(!draft)return;
const name=draft.kind==='case'?d.cases.find(c=>c.id===draft.id).titles[lang]:title(dict[draft.id]);const overview=$('plan-overview');overview.replaceChildren(create('h3','',name),create('span','quiet',T('mode')+' · '+names[draft.language]));const cs=create('div','chips');for(const id of draft.systemIds){const t=create('span','chip static',title(dict[id]));t.style.setProperty('--tone',dict[id].color);cs.append(t)}overview.append(cs);
const fields=$('plan-fields'),printFields=$('print-fields');fields.replaceChildren();printFields.replaceChildren();
Object.entries(draft.fields).forEach(([k,value])=>{const w=create('label','plan-field'),ta=create('textarea');w.append(create('span','',T(k)));ta.value=value;ta.lang=draft.language;ta.dir=direction(draft.language);ta.rows=k==='limits'?4:3;ta.maxLength=1200;const printed=field(k,value,draft.language);printFields.append(printed);ta.addEventListener('input',()=>{draft.fields[k]=ta.value;printed.querySelector('p').textContent=ta.value});w.append(ta);fields.append(w)})
}
function renderReferences(){$('method-links').replaceChildren(...d.methods.map(m=>link(m.url,m.label,'method-link',true)))}
function render(){localize();renderMap();renderCases();renderPlan();renderReferences()}
$('lang').onchange=()=>{lang=$('lang').value;textLang=core.includes(lang)?lang:'index';try{localStorage.setItem('luxdot.lang',lang);localStorage.setItem('luxdot.lang.explicit','1')}catch{};sync();render()};
$('text-lang').onchange=()=>{textLang=$('text-lang').value;sync();render()};
$('reset').onclick=()=>{if(seed){draft=structuredClone(seed);renderPlan()}};
$('print').onclick=()=>window.print();
$('export').onclick=()=>{if(!draft)return;const data=planDocument(draft,d.version,new Date().toISOString());const object=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}));const a=D.createElement('a');a.href=object;a.download='LuxDot-SS00-'+draft.id+'-draft.json';D.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(object),1000)};
$('plan-form').onsubmit=e=>e.preventDefault();
render();
})(typeof window==='undefined'?globalThis:window);


