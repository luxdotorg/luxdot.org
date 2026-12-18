(()=>{'use strict';
const main=document.getElementById('sim-main');if(!main)return;
const model=window.LuxDotSimulationModel,data=JSON.parse(document.getElementById('sim-data').textContent);
const q=new URLSearchParams(location.search),lang=q.get('lang')||document.documentElement.lang||'ar',en=lang!=='ar',L=(ar,eng)=>en?eng:ar,choose=x=>x[en?1:0];
main.classList.toggle('hsl-english',en);main.dir=en?'ltr':'rtl';main.lang=en?'en':'ar';
const $=id=>document.getElementById(id),select=$('sim-system'),demand=$('sim-demand'),fmt=x=>x===null?'—':new Intl.NumberFormat(en?'en':'ar-u-nu-latn',{maximumFractionDigits:2}).format(x),names=[L('الوضع الأساسي','Baseline'),L('تحسين الإجراءات','Process improvement'),L('توسيع القدرة','Capacity expansion')];
const bound={demand:L('الطلب','Demand'),hours:L('الوقت','Time'),budget:L('الميزانية','Budget'),fixed:L('التكلفة الثابتة','Fixed cost')};
const url=p=>{const u=new URL(p,location.href);u.searchParams.set('lang',lang);return u.pathname+u.search+u.hash};
main.querySelectorAll('a[href]').forEach(a=>{const u=new URL(a.getAttribute('href'),location.href);if(u.origin===location.origin)a.href=url(u.href)});
data.scenarios.forEach(s=>{const o=document.createElement('option');o.value=s.code;o.textContent=s.code+' · '+choose(s.title);select.append(o)});
let current,last=null;
function setScenario(code){
 current=data.scenarios.find(s=>s.code===code)||data.scenarios[0];select.value=current.code;demand.value=current.demand;
 $('sim-unit').textContent=L('الوحدة التشغيلية: ','Operational unit: ')+choose(current.unit);
 $('sim-dossier').href=url(current.path);$('sim-observer').href=url('human-systems-observatory.html?system='+current.code);
 $('sim-desc-0').textContent=L('الوضع المرجعي الافتراضي','Hypothetical reference case');
 current.alternatives.forEach((v,i)=>$('sim-desc-'+(i+1)).textContent=choose(v));
 $('sim-pilot').textContent=choose(current.pilot);$('sim-safeguard').textContent=choose(current.safeguard);
 current.options.forEach((o,i)=>model.fields.forEach(([k])=>$('sim-'+i+'-'+k).value=o[k]));
 render();
}
function el(tag,cl,txt){const x=document.createElement(tag);if(cl)x.className=cl;if(txt!==undefined)x.textContent=txt;return x;}
function resultCard(r,i,baseline){
 const card=el('article','sim-result');card.append(el('h3','',names[i]));
 const metric=el('div','sim-metric',fmt(r.completed));card.append(metric,el('p','sim-sub',L('وحدة مكتملة','Completed units')+' · '+fmt(r.coverage)+'%'));
 const track=el('div','sim-track');track.setAttribute('aria-hidden','true');const fill=el('div','sim-fill');fill.style.width=r.coverage+'%';track.append(fill);card.append(track);
 if(!r.feasible)card.append(el('p','sim-infeasible',L('غير قابل للتنفيذ: الميزانية لا تغطي التكلفة الثابتة.','Infeasible: budget below fixed cost.')));
 const list=el('dl','sim-metrics');const add=(k,v)=>{list.append(el('dt','',k),el('dd','',v))};
 add(L('غير ملبّى','Unmet'),fmt(r.unmet));add(L('قدرة الوقت','Time capacity'),fmt(r.time));add(L('قدرة الميزانية','Budget capacity'),r.feasible?fmt(r.budgetCapacity):'—');
 add(L('التكلفة (U)','Cost (U)'),fmt(r.cost));add(L('تكلفة الوحدة (U)','Cost per unit (U)'),fmt(r.perUnit));add(L('القيد المحدد','Binding constraint'),r.binding.map(k=>bound[k]).join(' / '));
 if(i){const delta=r.completed-baseline.completed;add(L('فرق المكتمل عن الأساسي','Completed vs baseline'),(delta>0?'+':'')+fmt(delta));if(r.cost!==null&&baseline.cost!==null){const dc=r.cost-baseline.cost;add(L('فرق التكلفة (U)','Cost difference (U)'),(dc>0?'+':'')+fmt(dc));}}
 card.append(list);return card;
}
function render(){
 const d=demand.valueAsNumber, opts=names.map((_,i)=>Object.fromEntries(model.fields.map(([k])=>[k,$('sim-'+i+'-'+k).valueAsNumber])));
 const rs=opts.map(p=>model.calculate(d,p));const invalid=!demand.validity.valid||model.fields.some(([k])=>names.some((_,i)=>!$('sim-'+i+'-'+k).validity.valid))||rs.some(r=>!r);
 $('sim-results').replaceChildren();$('sim-sensitivity').replaceChildren();$('sim-error').hidden=!invalid;$('sim-export').disabled=invalid;last=null;
 if(invalid){$('sim-error').textContent=L('أدخل أعداداً صحيحة ضمن الحدود الظاهرة في الحقول (الطلب وزمن الوحدة وتكلفة الوحدة أكبر من صفر).','Enter whole numbers within the field limits (demand, unit time and variable unit cost must be positive).');return;}
 rs.forEach((r,i)=>$('sim-results').append(resultCard(r,i,rs[0])));
 const sensitivities=opts.map(p=>model.sensitivity(d,p));
 const table=el('table','sim-table');const head=el('thead'),hr=el('tr');[L('الطلب','Demand'),...names].forEach(t=>{const h=el('th','',t);h.scope='col';hr.append(h)});head.append(hr);table.append(head);
 const body=el('tbody');[0,1,2].forEach(j=>{const line=el('tr'),s=sensitivities[0][j],h=el('th','', ['−20%','100%','+20%'][j]+' · '+fmt(s.demand));h.scope='row';line.append(h);sensitivities.forEach(v=>{const r=v[j].result;line.append(el('td','',r.feasible?fmt(r.completed)+' / '+fmt(s.demand)+' ('+fmt(r.coverage)+'%)':L('غير قابل للتنفيذ','Infeasible')))});body.append(line)});table.append(body);$('sim-sensitivity').append(table);last={d,opts,rs,sensitivities};
}
select.addEventListener('change',()=>setScenario(select.value));$('sim-reset').addEventListener('click',()=>setScenario(current.code));main.querySelectorAll('input[type="number"]').forEach(x=>x.addEventListener('input',render));
$('sim-export').addEventListener('click',()=>{if(!last)return;const cols=['scope','system','option','demand_factor','demand','hours','minutes','budget_U','fixed_U','variable_U','feasible','completed','unmet','coverage_pct','cost_U','cost_per_unit_U','time_capacity','budget_capacity','binding'];const lines=[cols.join(',')];last.sensitivities.forEach((list,i)=>list.forEach(s=>{const p=last.opts[i],r=s.result;lines.push(['synthetic_not_forecast',current.code,['baseline','process','capacity'][i],s.factor,s.demand,p.hours,p.minutes,p.budget,p.fixed,p.variable,r.feasible,r.completed,r.unmet,r.coverage,r.cost??'',r.perUnit??'',r.time,r.feasible?r.budgetCapacity:'',r.binding.join('|')].join(','))}));const u=URL.createObjectURL(new Blob([lines.join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}));const a=el('a');a.href=u;a.download='LuxDot_SS03_'+current.code+'_synthetic.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)});
setScenario(q.get('system'));
})();
