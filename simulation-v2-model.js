(function(root){
'use strict';
const fields={hours:[0,100000],minutes:[1,100000],budget:[0,1000000000],fixed:[0,1000000000],variable:[1,1000000000]};
const within=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
function validate(input){
 if(!input||!Array.isArray(input.options)||input.options.length!==3)return false;
 return within(input.demand,0,8000000)&&within(input.periods,1,24)&&within(input.shockStart,1,input.periods)&&within(input.demandPct,0,200)&&within(input.hoursPct,0,100)&&within(input.budgetPct,0,100)&&input.options.every(o=>o&&Object.entries(fields).every(([k,[min,max]])=>within(o[k],min,max)));
}
function run(input,option,stress){
 let backlog=0,totalDemand=0,totalServed=0,totalSpent=0,totalBudget=0,peakBacklog=0,infeasible=0,rows=[];
 for(let period=1;period<=input.periods;period++){
  const shock=stress&&period>=input.shockStart;
  const demand=shock?Math.round(input.demand*input.demandPct/100):input.demand;
  const minutes=shock?Math.floor(option.hours*60*input.hoursPct/100):option.hours*60;
  const budget=shock?Math.floor(option.budget*input.budgetPct/100):option.budget;
  const feasible=budget>=option.fixed;
  const timeCapacity=Math.floor(minutes/option.minutes);
  const budgetCapacity=feasible?Math.floor((budget-option.fixed)/option.variable):0;
  const requested=backlog+demand;
  const served=feasible?Math.min(requested,timeCapacity,budgetCapacity):0;
  const spent=feasible?option.fixed+served*option.variable:0;
  const previous=backlog;
  backlog=requested-served;
  const binding=feasible?[...(served===requested?['demand']:[]),...(served===timeCapacity?['hours']:[]),...(served===budgetCapacity?['budget']:[])]:['fixed'];
  rows.push({period,shock,demand,backlogStart:previous,requested,availableMinutes:minutes,budget,timeCapacity,budgetCapacity,feasible,served,spent,backlog,binding});
  totalDemand+=demand;totalServed+=served;totalSpent+=spent;totalBudget+=budget;peakBacklog=Math.max(peakBacklog,backlog);if(!feasible)infeasible++;
 }
 return {rows,totalDemand,totalServed,totalSpent,totalBudget,backlog,peakBacklog,infeasible,coverage:totalDemand?totalServed/totalDemand*100:null,perUnit:totalServed?totalSpent/totalServed:null};
}
function simulate(input){if(!validate(input))return null;return input.options.map((o,index)=>({id:['baseline','process','capacity'][index],normal:run(input,o,false),stress:run(input,o,true)}))}
function csv(system,input,results){
 const out=[['scope','system','alternative','case','period','shock','demand','backlog_start','requested','available_minutes','budget_U','time_capacity','budget_capacity','feasible','served','spent_U','backlog_end','binding','minutes_per_unit','fixed_U','variable_U']];
 results.forEach((v,i)=>['normal','stress'].forEach(c=>v[c].rows.forEach(r=>out.push(['synthetic_not_forecast',system,v.id,c,r.period,r.shock,r.demand,r.backlogStart,r.requested,r.availableMinutes,r.budget,r.timeCapacity,r.budgetCapacity,r.feasible,r.served,r.spent,r.backlog,r.binding.join('|'),input.options[i].minutes,input.options[i].fixed,input.options[i].variable]))));
 return '\ufeff'+out.map(a=>a.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n')+'\r\n';
}
const api={fields,validate,simulate,csv};
if(typeof module==='object'&&module.exports)module.exports=api;else root.LX_SIM_MODEL=api;
})(globalThis);
