(function(root,factory){const model=factory();if(typeof module==='object'&&module.exports)module.exports=model;else root.LuxDotSimulationModel=model;})(typeof window==='object'?window:globalThis,function(){
'use strict';
const fields=[['hours',0,100000],['minutes',1,100000],['budget',0,1000000000],['fixed',0,1000000000],['variable',1,1000000000]];
const valid=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
function calculate(d,p){
 if(!valid(d,1,10000000)||!p||!fields.every(([k,min,max])=>valid(p[k],min,max)))return null;
 const time=Math.floor(p.hours*60/p.minutes);
 if(p.budget<p.fixed)return {feasible:false,completed:0,unmet:d,coverage:0,cost:null,perUnit:null,time,budgetCapacity:0,binding:['fixed']};
 const budgetCapacity=Math.floor((p.budget-p.fixed)/p.variable),completed=Math.min(d,time,budgetCapacity),cost=p.fixed+completed*p.variable;
 return {feasible:true,completed,unmet:d-completed,coverage:100*completed/d,cost,perUnit:completed?cost/completed:null,time,budgetCapacity,binding:[...(completed===d?['demand']:[]),...(completed===time?['hours']:[]),...(completed===budgetCapacity?['budget']:[])]};
}
function sensitivity(d,p){return [.8,1,1.2].map(f=>{const demand=Math.max(1,Math.round(d*f));return {factor:f,demand,result:calculate(demand,p)}});}
return {fields,calculate,sensitivity};
});
