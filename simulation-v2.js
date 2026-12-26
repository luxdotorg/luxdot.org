(function(root){
'use strict';
const d=root.LX_SIM_DATA,L=root.LX_SIM_LOCALE,M=root.LX_SIM_MODEL,D=document,$=id=>D.getElementById(id),core=['ar','en','nl'],q=new URLSearchParams(location.search);
const valid=x=>Object.hasOwn(L.ui,x||'');let saved;try{saved=localStorage.getItem('luxdot.lang')}catch{}
let lang=valid(q.get('lang'))?q.get('lang'):valid(saved)?saved:valid(navigator.language?.split('-')[0])?navigator.language.split('-')[0]:'en';
let read=core.includes(lang)?lang:core.includes(q.get('text'))?q.get('text'):'';
let scenario=d.scenarios.find(s=>s.code===q.get('system'))||d.scenarios[0],mode='stress',last=null;
const keys=['demand','periods','shockStart','demandPct','hoursPct','budgetPct'];
const labels={demand:'demand',periods:'periods',shockStart:'start',demandPct:'demandpct',hoursPct:'hourspct',budgetPct:'budgetpct'};
const bounds={demand:[0,8000000],periods:[1,24],shockStart:[1,24],demandPct:[0,200],hoursPct:[0,100],budgetPct:[0,100]};
const t=k=>L.ui[lang][k],dir=l=>['ar','he','fa'].includes(l)?'rtl':'ltr';
const el=(tag,txt,cls)=>{let e=D.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
const opt=(v,txt)=>{let o=el('option',txt);o.value=v;return o};
const fmt=v=>v===null||v===undefined?'—':new Intl.NumberFormat(lang,{maximumFractionDigits:2,numberingSystem:'latn'}).format(v);
const percent=v=>v===null?'—':fmt(v)+'%';
const names=()=>['baseline','process','capacity'].map(t);
const colors=['#d8bd79','#76c5a1','#7daee0'];
const link=(href)=>{let u=new URL(href,location.href);u.searchParams.set('lang',lang);return u.pathname+u.search+u.hash};
const readNode=(tag,txt)=>{let n=el(tag,txt);n.lang=read;n.dir=dir(read);return n};
function reset(){return {...d.defaults,demand:scenario.demand,options:scenario.options.map(o=>({...o}))}}
let state=reset();
function sync(){let u=new URL(location.href);u.searchParams.set('lang',lang);u.searchParams.set('system',scenario.code);if(read)u.searchParams.set('text',read);else u.searchParams.delete('text');history.replaceState(null,'',u)}
function table(head,rows,target){let th=el('thead'),r=el('tr');for(let h of head){let c=el('th',h);c.scope='col';r.append(c)}th.append(r);let b=el('tbody');for(let row of rows)b.append(row);target.replaceChildren(th,b)}
function th(txt){let e=el('th',txt);e.scope='row';return e}
function td(txt){return el('td',txt)}
function stat(v,k){let e=el('div',undefined,'stat');e.append(el('strong',v),el('span',t(k)));return e}
function setupInput(id,k,min,max,val,oninput,label){let l=el('label',undefined,'field'),s=el('span',label),n=el('input');n.id=id;n.type='number';n.min=min;n.max=max;n.step=1;n.required=true;n.value=Number.isFinite(val)?val:'';n.inputMode='numeric';l.append(s,n);if(k!=='shockStart')l.append(el('small',min+' – '+max));else{let hint=el('small','1 – '+max);hint.id='start-limit';l.append(hint)}
 n.oninput=()=>{oninput(n.valueAsNumber);if(k==='periods'&&Number.isInteger(state.periods)&&state.periods>=1&&state.periods<=24){let e=$('sim-shockStart');e.max=state.periods;$('start-limit').textContent='1 – '+state.periods;if(state.shockStart>state.periods){state.shockStart=state.periods;e.value=state.shockStart}}renderResults()};return l}
function buildControls(){
 $('controls').replaceChildren(...keys.map(k=>setupInput('sim-'+k,k,...(k==='shockStart'?[1,Number.isInteger(state.periods)&&state.periods>=1&&state.periods<=24?state.periods:24]:bounds[k]),state[k],v=>state[k]=v,t(labels[k]))));
 $('sim-options').replaceChildren(...state.options.map((o,i)=>{let f=el('fieldset');f.style.setProperty('--option-color',colors[i]);f.append(el('legend',names()[i]));if(read&&i>0)f.append(readNode('p',scenario.alternatives[i-1][read]));else if(i>0)f.append(el('p',names()[i]));for(let [k,[min,max]] of Object.entries(M.fields))f.append(setupInput('sim-'+i+'-'+k,k,min,max,o[k],v=>state.options[i][k]=v,t(k)));return f}));
}
function localize(){D.documentElement.lang=lang;D.documentElement.dir=dir(lang);D.title=t('title')+' · LuxDot';D.querySelectorAll('[data-t]').forEach(n=>n.textContent=t(n.dataset.t));D.querySelectorAll('[data-nav]').forEach(a=>a.href=link(a.getAttribute('href')));
 $('lang').replaceChildren(...Object.entries(L.names).map(([v,n])=>opt(v,n)));$('lang').value=lang;
 $('sim-system').replaceChildren(...d.scenarios.map(s=>opt(s.code,s.code+' · '+s.titles[lang])));$('sim-system').value=scenario.code;
 $('read').replaceChildren(opt('',t('only')),...core.map(l=>opt(l,L.names[l])));$('read').value=read;$('read-wrap').hidden=core.includes(lang);
 $('stats').replaceChildren(stat(d.scenarios.length,'systems'),stat(3,'assumptions'),stat('1–24','periods'));
 $('sim-dossier').href=link('/'+scenario.path);$('sim-observer').href=link('/human-systems-observatory.html?system='+scenario.code);$('field-link').href=link('/human-systems-field-lab.html?system='+scenario.code);
 $('sim-unit').replaceChildren();if(read){let b=el('span',t('unit')+': ');b.append(readNode('span',scenario.unit[read]));$('sim-unit').append(b)}else $('sim-unit').append(el('span',t('only')));
 $('method').replaceChildren();$('pilot').replaceChildren();if(read){let ol=readNode('ol','');for(const m of L.methods[read])ol.append(readNode('li',m));$('method').append(ol,readNode('p',{ar:'المراجع أدناه للتصميم والتقييم، لا لمعايرة الأرقام. الحسابات محلية داخل المتصفح ولا ترسل مدخلات المحاكاة إلى خادم. احفظ النتائج بالتصدير قبل إعادة تحميل الصفحة.',en:'The references below concern design and evaluation, not numerical calibration. Calculations run locally in the browser without sending simulation inputs to a server. Export results before reloading the page.',nl:'De bronnen hieronder betreffen ontwerp en evaluatie, niet numerieke kalibratie. Berekeningen gebeuren lokaal in de browser zonder simulatiegegevens naar een server te sturen. Exporteer resultaten vóór het herladen.'}[read]));for(let [k,v] of [['pilot',scenario.pilot[read]],['safeguards',scenario.safeguard[read]]]){let a=el('article');a.append(el('h3',t(k)),readNode('p',v));$('pilot').append(a)}}else $('method').append(el('p',t('only')));
 $('mode').replaceChildren(...['normal','stress'].map(k=>{let b=el('button',t(k));b.type='button';b.setAttribute('aria-pressed',String(mode===k));b.onclick=()=>{mode=k;for(let x of $('mode').children)x.setAttribute('aria-pressed',String(x===b));renderTrend()};return b}));
 $('chart').setAttribute('aria-label',t('flow'));
}
function resultCard(v,i){let b=el('article',undefined,'result');b.style.setProperty('--option-color',colors[i]);b.append(el('h3',names()[i]));let pair=el('div',undefined,'pair');for(let m of ['normal','stress']){let c=el('div'),r=v[m];c.append(el('small',t(m)),el('b',fmt(r.totalServed)),el('small',t('served')));pair.append(c)}b.append(pair,el('span',percent(v.stress.coverage),'big'),el('span',t('coverage')+' · '+t('stress'),'sub'));let track=el('div',undefined,'bar-track'),fill=el('div',undefined,'bar-fill');fill.style.width=(v.stress.coverage??0)+'%';track.append(fill);b.append(track,el('p',t('backlog')+': '+fmt(v.stress.backlog)+' · '+t('infeasible')+': '+fmt(v.stress.infeasible),'diff'));return b}
function renderResults(){last=M.simulate(state);$('sim-error').hidden=!!last;$('sim-export').disabled=!last;$('sim-export-json').disabled=!last;
 if(!last){$('sim-results').replaceChildren(el('p',t('noresult')));$('sim-summary').replaceChildren();renderTrend();return}
 $('sim-results').replaceChildren(...last.map(resultCard));
 let rows=[];last.forEach((v,i)=>['normal','stress'].forEach(m=>{let r=v[m],tr=el('tr');tr.append(th(names()[i]+' · '+t(m)),td(fmt(r.totalDemand)),td(fmt(r.totalServed)),td(percent(r.coverage)),td(fmt(r.backlog)),td(fmt(r.peakBacklog)),td(fmt(r.totalSpent)),td(fmt(r.perUnit)),td(fmt(r.infeasible)));rows.push(tr)}));
 table([t('assumptions'),'Σ · '+t('demand'),'Σ · '+t('served'),t('coverage'),t('backlog'),t('peak'),'Σ · '+t('cost'),t('perunit'),t('infeasible')],rows,$('sim-summary'));renderTrend();
}
function renderTrend(){let legend=$('legend');legend.replaceChildren();if(!last){$('sim-sensitivity').replaceChildren();draw();return}last.forEach((v,i)=>{let b=el('span'),dot=el('i',undefined,'swatch');dot.style.background=colors[i];b.append(dot,names()[i]);legend.append(b)});
 let rows=[];for(let j=0;j<state.periods;j++)last.forEach((v,i)=>{let r=v[mode].rows[j],tr=el('tr');tr.append(th(String(r.period)+(r.shock?' · '+t('stress'):'')),td(names()[i]),td(fmt(r.demand)),td(fmt(r.requested)),td(fmt(r.timeCapacity)),td(r.feasible?fmt(r.budgetCapacity):'—'),td(fmt(r.served)),td(fmt(r.backlog)),td(fmt(r.spent)),td(r.binding.map(k=>t(k)).join(' / ')));rows.push(tr)});
 table([t('period'),t('assumptions'),t('demand'),t('requested'),t('timecap'),t('budgetcap'),t('served'),t('backlog'),t('cost'),t('binding')],rows,$('sim-sensitivity'));draw();
}
function draw(){const c=$('chart'),rect=c.getBoundingClientRect();if(!rect.width)return;const w=rect.width,h=rect.height,s=Math.min(devicePixelRatio||1,2);c.width=w*s;c.height=h*s;let ctx=c.getContext('2d');ctx.scale(s,s);if(!last)return;
 const max=Math.max(1,...last.flatMap(v=>v[mode].rows.map(r=>r.backlog))),left=70,right=w-20,y=v=>h-34-v/max*(h-55),x=j=>left+(j-1)/Math.max(1,state.periods-1)*(right-left);
 ctx.font='12px system-ui';ctx.textAlign='right';ctx.textBaseline='middle';for(let j=0;j<=4;j++){let v=max*j/4;ctx.strokeStyle='#34483a';ctx.beginPath();ctx.moveTo(left,y(v));ctx.lineTo(right,y(v));ctx.stroke();ctx.fillStyle='#b5c5b9';ctx.fillText(fmt(v),left-8,y(v))}
 if(mode==='stress'){let sx=x(state.shockStart);ctx.fillStyle='#d5a35b18';ctx.fillRect(sx,12,Math.max(4,right-sx),h-46);ctx.strokeStyle='#d5a35b';ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(sx,12);ctx.lineTo(sx,h-34);ctx.stroke();ctx.setLineDash([])}
 ctx.textAlign='center';let step=Math.max(1,Math.ceil(state.periods/8));for(let j=1;j<=state.periods;j++)if(j===1||j===state.periods||((j-1)%step===0&&state.periods-j>step/2)){ctx.fillStyle='#b5c5b9';ctx.fillText(String(j),x(j),h-16)}
 last.forEach((v,i)=>{ctx.strokeStyle=ctx.fillStyle=colors[i];ctx.lineWidth=2.4;ctx.beginPath();v[mode].rows.forEach((r,j)=>j?ctx.lineTo(x(r.period),y(r.backlog)):ctx.moveTo(x(r.period),y(r.backlog)));ctx.stroke();v[mode].rows.forEach(r=>{ctx.beginPath();ctx.arc(x(r.period),y(r.backlog),3,0,Math.PI*2);ctx.fill()})});
}
function render(){localize();buildControls();renderResults();sync()}
function save(content,type,ext){let u=URL.createObjectURL(new Blob([content],{type})),a=el('a');a.href=u;a.download='LuxDot_SS03_'+scenario.code+'_synthetic_v2.'+ext;D.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('sim-export').onclick=()=>{if(last)save(M.csv(scenario.code,state,last),'text/csv;charset=utf-8','csv')};
$('sim-export-json').onclick=()=>{if(last)save(JSON.stringify({version:d.version,scope:'synthetic_not_forecast',system:scenario.code,assumptions:state,results:last,limitations:d.scope},null,2),'application/json','json')};
$('sim-reset').onclick=()=>{state=reset();mode='stress';render()};
$('sim-system').onchange=e=>{scenario=d.scenarios.find(s=>s.code===e.target.value)||d.scenarios[0];state=reset();mode='stress';render()};
$('lang').onchange=e=>{lang=e.target.value;read=core.includes(lang)?lang:'';try{localStorage.setItem('luxdot.lang',lang)}catch{}render()};
$('read').onchange=e=>{read=e.target.value;render()};
addEventListener('resize',draw);render();
})(globalThis);
