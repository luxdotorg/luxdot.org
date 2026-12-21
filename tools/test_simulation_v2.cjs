const assert=require('node:assert/strict');
const M=require('../simulation-v2-model.js');require('../simulation-v2-data.js');require('../simulation-v2-locales.js');
const d=globalThis.LX_SIM_DATA,L=globalThis.LX_SIM_LOCALE,old=require('../data/human-systems/simulation-v1.json');
assert.deepEqual(d,require('../data/human-systems/simulation-v2.json'));
assert.equal(d.scenarios.length,9);assert.equal(Object.keys(L.ui).length,18);
const UIkeys=Object.keys(L.ui.ar).sort().join(',');for(const l in L.ui)assert.equal(Object.keys(L.ui[l]).sort().join(','),UIkeys);
assert(!/[\u0600-\u06ff]/.test(JSON.stringify(L.ui.he)));
for(const s of d.scenarios){const prior=old.scenarios.find(x=>x.code===s.code);assert.deepEqual(s.options,prior.options);assert.equal(s.demand,prior.demand);for(const l in L.ui)assert(s.titles[l]);const input={...d.defaults,demand:s.demand,options:s.options};assert(M.validate(input));const r=M.simulate(input);assert.equal(r.length,3);for(const o of r)for(const mode of ['normal','stress']){
 let y=o[mode];assert.equal(y.rows.length,input.periods);assert.equal(y.totalDemand,y.totalServed+y.backlog);assert(y.totalSpent<=y.totalBudget);assert(y.backlog>=0);assert(y.coverage===null||(y.coverage>=0&&y.coverage<=100));for(const row of y.rows){assert.equal(row.requested,row.served+row.backlog);assert(row.served<=row.timeCapacity&&row.served<=row.budgetCapacity);assert(row.spent<=row.budget);assert(row.feasible||row.served===0);assert(row.feasible||row.spent===0)}
 }assert.equal(M.csv(s.code,input,r).trim().split('\r\n').length,1+3*2*input.periods)}
const option={hours:10,minutes:60,budget:100,fixed:10,variable:10};let i={demand:12,periods:3,shockStart:2,demandPct:200,hoursPct:50,budgetPct:100,options:[option,option,option]};let r=M.simulate(i)[0];assert.deepEqual(r.normal.rows.map(x=>x.served),[9,9,9]);assert.equal(r.normal.backlog,9);assert.deepEqual(r.stress.rows.map(x=>x.served),[9,5,5]);assert.equal(r.stress.backlog,41);
assert.deepEqual(M.simulate({...i,demandPct:100,hoursPct:100,budgetPct:100})[0].normal.rows.map(x=>x.served),M.simulate({...i,demandPct:100,hoursPct:100,budgetPct:100})[0].stress.rows.map(x=>x.served));
let zero=M.simulate({...i,demand:0})[0].normal;assert.equal(zero.coverage,null);assert.equal(zero.perUnit,null);assert.equal(zero.totalSpent,30);
let noBudget=M.simulate({...i,budgetPct:0})[0].stress;assert.equal(noBudget.infeasible,2);assert.equal(noBudget.rows[1].spent,0);
for(const bad of [{periods:25},{periods:0},{demand:NaN},{demand:-1},{hoursPct:101},{shockStart:4},{options:[]}])assert.equal(M.simulate({...i,...bad}),null);
console.log('PASS: all 9 scenarios, 18 locales, old assumptions preserved, backlog and spending invariants, stress, invalid/zero limits, CSV');
