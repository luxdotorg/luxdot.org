(function(root){
'use strict';
const D=root.LX_ENV_DATA,M=root.LX_ENV_MODEL,$=id=>document.getElementById(id),languages=['ar','en','nl'],query=new URLSearchParams(location.search);
let preferred;try{preferred=localStorage.getItem('luxdot.lang')}catch{}
let lang=languages.includes(query.get('lang'))?query.get('lang'):query.has('lang')?'en':languages.includes(preferred)?preferred:languages.includes(navigator.language?.split('-')[0])?navigator.language.split('-')[0]:'en';
let track=Object.hasOwn(D.tracks,query.get('track'))?query.get('track'):'litter',checks=D.checks.map(()=>false),data={A:{},B:{}},last=null;
const l=a=>a[languages.indexOf(lang)],t=k=>l(D.ui[k]),fmt=v=>new Intl.NumberFormat(lang,{maximumFractionDigits:2,numberingSystem:'latn'}).format(v),signed=v=>v===null?t('unavailable'):(v>0?'+':'')+fmt(v);
const el=(tag,txt,cls)=>{let n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
const unit=()=>t(track+'Unit'),name=()=>l(D.tracks[track].name);
function sync(){let u=new URL(location.href);u.searchParams.set('lang',lang);u.searchParams.set('track',track);history.replaceState(null,'',u)}
function localHref(h){let u=new URL(h,location.href);u.searchParams.set('lang',lang);return u.pathname+u.search+u.hash}
function download(suffix,body,mime='text/plain'){const u=URL.createObjectURL(new Blob([body],{type:mime+';charset=utf-8'}));let a=el('a');a.href=u;a.download='LuxDot_LX-ENV-001_'+track+'_'+lang+'_'+suffix;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function json(suffix,data){download(suffix,JSON.stringify(data,null,2)+'\n','application/json')}
function renderTracks(){$('track').replaceChildren(...Object.entries(D.tracks).map(([id,tr])=>{let o=el('option',l(tr.name));o.value=id;return o}));$('track').value=track;
 $('track-buttons').replaceChildren(...Object.entries(D.tracks).map(([id,tr])=>{let b=el('button');b.type='button';b.style.setProperty('--track',tr.color);b.setAttribute('aria-pressed',String(track===id));b.append(el('span',tr.code,'mono'),el('strong',l(tr.name)),el('small',l(tr.short)));b.onclick=()=>choose(id);return b}));
 let tr=D.tracks[track];$('protocol-code').textContent=tr.code;$('protocol-content').replaceChildren(...['goal','method','metric','limits'].map(k=>{let d=el('article',undefined,'protocol-item');d.append(el('h3',t(k)),el('p',l(tr[k])));return d}));$('safety-text').textContent=l(tr.safety);$('measure-summary').replaceChildren(el('h3',name()),el('p',l(tr.metric)));$('match-wrap').hidden=track==='reuse';$('matched-label').textContent=tr.matched?l(tr.matched):'';renderChecks();
}
function renderChecks(){$('checks').replaceChildren(...D.checks.map((c,i)=>{let label=el('label'),input=el('input');input.type='checkbox';input.checked=checks[i];input.onchange=()=>{checks[i]=input.checked;refreshChecks()};label.append(input,el('span',l(c)));return label}));refreshChecks()}
function refreshChecks(){let n=checks.filter(Boolean).length;$('progress').value=n;$('check-status').textContent=n+' '+t('checkStatus')}
const limits=k=>k==='distance'?[1,10000,'0.1']:k==='minutes'?[1,240,'1']:k==='days'?[1,365,'1']:k==='kwh'?[0,100000,'0.01']:k==='total'?[1,100000,'1']:[0,100000,'1'];
function buildFields(){$('fields').replaceChildren(...(track==='reuse'?['A']:['A','B']).map(period=>{let f=el('fieldset',undefined,'measure-fields');f.append(el('legend',t(track==='reuse'?'batch':period==='A'?'baseline':'followup')));for(let k of M.fields[track].keys){let [min,max,step]=limits(k),label=el('label',undefined,'field'),n=el('input');n.id='v-'+period+'-'+k;n.type='number';n.min=min;n.max=max;n.step=step;n.required=true;n.inputMode=step==='1'?'numeric':'decimal';n.value=data[period][k]??'';n.oninput=()=>{data[period][k]=n.value===''?null:n.valueAsNumber;analyse()};label.append(el('span',t(track==='nature'&&k==='other'?'natureOther':k)),n,el('small',min+' – '+max));f.append(label)}return f}));analyse()}
function wipe(){data={A:{},B:{}};$('matched').checked=false;$('observed-confirm').checked=false;buildFields()}
function choose(id){if(!Object.hasOwn(D.tracks,id)||id===track)return;track=id;checks=checks.map(()=>false);renderTracks();wipe();sync()}
function resultCard(period,a,maxRate){let card=el('article',undefined,'result-item');card.append(el('h3',t(track==='reuse'?'batch':period==='A'?'baseline':'followup')),el('strong',fmt(a.rate)+' '+unit()));
 if(track==='reuse'){card.append(el('p',t('kept')+': '+a.kept+' / '+a.total),el('p',t('unresolved')+': '+a.unresolved),el('p',t('discarded')+': '+a.inputs.discarded));}
 else{let totalUnit=track==='litter'?t('items'):track==='nature'?t('observations'):'kWh';card.append(el('p',fmt(a.total)+' '+totalUnit+' · '+fmt(a.denominator)+' '+(track==='litter'?'m':track==='nature'?'min':t('days'))));}
 let bar=el('div',undefined,'bar-track'),fill=el('div',undefined,'bar-fill');fill.style.width=(maxRate?Math.max(0,Math.min(100,a.rate/maxRate*100)):0)+'%';if(period==='B')fill.style.setProperty('--fill','#d4b670');bar.setAttribute('aria-hidden','true');bar.append(fill);card.append(bar);return card;
}
function analyse(){let mode=$('mode').value,isObserved=mode==='observed';$('observed-confirm-wrap').hidden=!isObserved;$('example').disabled=isObserved;last=null;$('results').hidden=true;$('result-grid').replaceChildren();$('delta').textContent='';$('interpretation').textContent='';
 if(isObserved&&!$('observed-confirm').checked){$('error').textContent=t('needConfirm');return}
 if((track==='reuse'?['A']:['A','B']).every(a=>M.fields[track].keys.every(k=>data[a][k]===undefined||data[a][k]===null))){$('error').textContent=t('empty');return}
 let r=M.calculate(track,data.A,data.B,$('matched').checked);if(!r){$('error').textContent=t('invalid');return}
 last=r;$('error').textContent=t(isObserved?'observedLabel':'syntheticLabel');$('results').hidden=false;
 let max=track==='reuse'?100:Math.max(r.A.rate,r.B.rate);$('result-grid').append(resultCard('A',r.A,max));if(r.B)$('result-grid').append(resultCard('B',r.B,max));
 if(r.B){$('delta').hidden=false;$('delta').textContent=t('delta')+': '+signed(r.delta)+' '+unit()+' · '+t('relative')+': '+(r.relative===null?t('unavailable'):signed(r.relative)+'%');$('interpretation').textContent=t(r.comparable?'matchedOK':'notMatched')+' '+l(D.tracks[track].limits);}
 else{$('delta').hidden=true;$('interpretation').textContent=t('reuseResult');}
}
function renderSources(){$('source-list').replaceChildren(...D.sources.map(s=>{let card=el('article',undefined,'source'),a=el('a',l(s.name));a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';card.append(el('h3',l(s.name)),el('p',l(s.desc)));a.textContent=new URL(s.url).hostname+' ↗';card.append(a);return card}));$('step-list').replaceChildren(...D.steps.map(x=>el('li',l(x))))}
function render(){document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.title=t('title')+' · LuxDot';$('lang').value=lang;document.querySelectorAll('[data-t]').forEach(n=>n.textContent=t(n.dataset.t));document.querySelectorAll('[data-nav]').forEach(a=>a.href=localHref(a.getAttribute('href')));renderTracks();buildFields();renderSources();sync()}
$('lang').onchange=()=>{lang=$('lang').value;data={A:{},B:{}};checks=checks.map(()=>false);$('matched').checked=false;$('observed-confirm').checked=false;$('mode').value='rehearsal';render()};
$('track').onchange=()=>choose($('track').value);
$('mode').onchange=wipe;$('matched').onchange=analyse;$('observed-confirm').onchange=analyse;$('clear').onclick=wipe;
$('example').onclick=()=>{if($('mode').value!=='rehearsal')return;let ex=M.fields[track].example;data={A:{...ex[0]},B:ex[1]?{...ex[1]}:{}};$('matched').checked=track!=='reuse';buildFields()};
$('export-plan').onclick=()=>{let tr=D.tracks[track];json('draft-plan.json',{schema:'luxdot.environment.protocol.v1',protocol:tr.code,project:'LX-ENV-001',version:'1.0',track,language:lang,status:'draft-not-authorized',goal:l(tr.goal),method:l(tr.method),metric:l(tr.metric),limits:l(tr.limits),safety:l(tr.safety),preparation:D.checks.map((c,i)=>({item:l(c),selfReported:checks[i]})),containsResults:false,authorization:'none'})};
$('reset-plan').onclick=()=>{checks=checks.map(()=>false);renderChecks()};
$('export-json').onclick=()=>{if(last)json($('mode').value+'-unverified.json',M.report(last,$('mode').value,lang))};
$('export-csv').onclick=()=>{if(last)download($('mode').value+'-unverified.csv',M.csv(last,$('mode').value),'text/csv')};
render();
})(globalThis);
