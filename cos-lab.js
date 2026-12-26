(function(root){
'use strict';
const fields=['question','direct','interpretation','counter','action','review'];
const directions=['support','challenge','unclear'],qualities=['primary','secondary','unverified'],statuses=['undecided','needEvidence','tryStep','defer'];
const quizOrder=[0,2,3,5,4,1];
const answerFor=i=>i%2===0?'observed':'inferred';
const trim=v=>String(v??'').trim();
function evidenceCounts(entries){const out={support:0,challenge:0,unclear:0};for(const e of entries)if(trim(e.item)||trim(e.source)){out[directions.includes(e.direction)?e.direction:'unclear']++}return out}
function completion(values){return fields.filter(k=>trim(values[k])).length}
function buildRecord(values,entries,status,t){
 const lines=['LuxDot · COS — '+t('record'),t('prototype'),''];
 for(const key of fields)lines.push(t(key),trim(values[key])||'—','');
 lines.push(t('ledger'),t('ledgerNote'));
 const used=entries.filter(e=>trim(e.item)||trim(e.source));
 if(!used.length)lines.push('—');
 used.forEach((e,i)=>lines.push('',String(i+1)+'. '+(trim(e.item)||'—'),t('source')+': '+(trim(e.source)||'—'),t('direction')+': '+t(directions.includes(e.direction)?e.direction:'unclear'),t('quality')+': '+t(qualities.includes(e.quality)?e.quality:'unverified')));
 lines.push('',t('status')+': '+t(statuses.includes(status)?status:'undecided'));
 return lines.join('\n');
}
const api={fields,directions,qualities,statuses,quizOrder,answerFor,evidenceCounts,completion,buildRecord};
if(typeof module==='object'&&module.exports){module.exports=api;return;}
const {dictionaries,examples,names}=root.CosLocales;
const $=id=>document.getElementById(id);
const queryLang=new URL(location.href).searchParams.get('lang');
let lang=Object.hasOwn(dictionaries,queryLang)?queryLang:'ar';
const t=k=>dictionaries[lang][k];
let rows=[],serial=0,quizIndex=0,quizAnswers=[],exampleActive=false,recordReady=false;
function el(tag,txt){const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n}
function applyLabels(parent=document){parent.querySelectorAll('[data-t]').forEach(n=>{n.textContent=t(n.dataset.t)})}
function readValues(){return Object.fromEntries(fields.map(k=>[k,$(k).value]))}
function readEntries(){return rows.map(r=>({item:r.item.value,source:r.source.value,direction:r.direction.value,quality:r.quality.value}))}
function updateProgress(){const n=completion(readValues());$('progress').value=n;$('progress-value').textContent=n+' / 6'}
function updateCounts(){const c=evidenceCounts(readEntries());$('counts').replaceChildren(...directions.map(k=>{const box=el('div');box.append(el('span',t(k)),el('b',String(c[k])));return box}))}
function invalidate(){recordReady=false;$('output').hidden=true;$('record').value='';$('feedback').textContent='';updateProgress();updateCounts()}
function markChanged(){exampleActive=false;invalidate()}
function translatedNode(tag,key){const n=el(tag,t(key));n.dataset.t=key;return n}
function field(key,type,id){const label=el('label');label.append(translatedNode('span',key));const control=el(type);control.id=id;if(type==='input'){control.type='text';control.maxLength=800;control.autocomplete='off'}label.append(control);return [label,control]}
function selectOptions(node,choices,selected){node.replaceChildren(...choices.map(k=>{const op=translatedNode('option',k);op.value=k;return op}));node.value=selected}
function addEvidence(data={}){
 if(rows.length>=20)return;
 const id=++serial,article=el('div');article.className='ev-row';
 const [il,item]=field('item','input','ev-item-'+id),[sl,source]=field('source','input','ev-source-'+id),[dl,direction]=field('direction','select','ev-direction-'+id),[ql,quality]=field('quality','select','ev-quality-'+id);
 item.value=data.item||'';source.value=data.source||'';
 selectOptions(direction,directions,data.direction||'unclear');selectOptions(quality,qualities,data.quality||'unverified');
 const remove=translatedNode('button','remove');remove.type='button';
 const row={article,item,source,direction,quality};rows.push(row);
 for(const n of [item,source])n.addEventListener('input',markChanged);for(const n of [direction,quality])n.addEventListener('change',markChanged);
 remove.onclick=()=>{rows=rows.filter(r=>r!==row);article.remove();$('add').disabled=false;markChanged()};
 article.append(il,sl,dl,ql,remove);$('evidence').append(article);$('add').disabled=rows.length>=20;invalidate();
}
function resetNotebook(){fields.forEach(k=>$(k).value='');$('status').value='undecided';rows=[];$('evidence').replaceChildren();$('add').disabled=false;exampleActive=false;invalidate()}
function loadExample(){resetNotebook();const e=examples[lang];fields.forEach((k,i)=>$(k).value=e[i]);$('status').value='needEvidence';addEvidence({item:e[1],direction:'unclear',quality:'unverified'});exampleActive=true;invalidate()}
function makeRecord(){const v=readValues();if(!trim(v.question)&&!trim(v.direct)){$('feedback').textContent=t('empty');$('question').focus();return}const result=buildRecord(v,readEntries(),$('status').value,t);$('record').value=result;$('output').hidden=false;recordReady=true;$('feedback').textContent=''}
function renderQuiz(){
 const done=quizIndex>=quizOrder.length;
 const count=quizAnswers.length,score=quizAnswers.filter((a,i)=>a===answerFor(quizOrder[i])).length;
 $('quiz-count').textContent=Math.min(quizIndex+1,quizOrder.length)+' / '+quizOrder.length;
 $('quiz-progress').value=count;
 $('quiz-score').textContent=count?t('results')+': '+score+' / '+count:'';
 $('choices').hidden=done;$('next').hidden=done;
 const current=quizOrder[quizIndex],picked=quizAnswers[quizIndex];
 $('statement').textContent=done?t('results')+': '+score+' / '+quizOrder.length:examples[lang][6+current];
 $('quiz-feedback').textContent=done||!picked?'':t(picked===answerFor(current)?'correct':'reconsider')+' · '+t(answerFor(current))+' — '+t(answerFor(current)==='observed'?'observationWhy':'inferenceWhy');
 for(const k of ['observed','inferred']){$(k).disabled=done||Boolean(picked);$(k).setAttribute('aria-pressed',String(picked===k))}
 $('next').disabled=!picked||done;
}
function choose(k){if(quizIndex>=quizOrder.length||quizAnswers[quizIndex])return;quizAnswers[quizIndex]=k;renderQuiz()}
function translate(){
 const wasReady=recordReady;
 document.documentElement.lang=lang;document.documentElement.dir=['ar','he','fa'].includes(lang)?'rtl':'ltr';document.documentElement.dataset.luxLang=lang;root.__LUX_LANG=lang;document.title=t('title')+' · COS · LuxDot';
 $('lang').value=lang;$('lang').setAttribute('aria-label',t('language'));$('record').setAttribute('aria-label',t('record'));
 const targets=['direct','question','evidence','counter','action','review'];$('cycle').replaceChildren(...['receive','context','examine','alternatives','decide','learn'].map((k,i)=>{const li=el('li'),a=el('a',t(k));a.href='#'+targets[i];li.append(a);return li}));
 applyLabels();
 document.querySelectorAll('[data-nav]').forEach(a=>{const u=new URL(a.href,location.href);u.searchParams.set('lang',lang);a.href=u.pathname+u.search+u.hash});
 if(exampleActive){loadExample();if(wasReady)makeRecord()}else{updateProgress();updateCounts();if(wasReady)makeRecord();else $('feedback').textContent=''}
 renderQuiz();
}
for(const [l,name] of Object.entries(names)){$('lang').append(Object.assign(el('option',name),{value:l}))}
$('lang').onchange=()=>{if(!Object.hasOwn(dictionaries,$('lang').value))return;lang=$('lang').value;const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u);translate()};
for(const k of fields)$(k).addEventListener('input',markChanged);
$('status').addEventListener('change',markChanged);
$('add').onclick=()=>{exampleActive=false;addEvidence();rows.at(-1)?.item.focus()};
$('clear').onclick=resetNotebook;
$('example').onclick=()=>{if(!exampleActive&&(completion(readValues())||readEntries().some(e=>trim(e.item)||trim(e.source)))&&!window.confirm(t('clear')+'?'))return;loadExample()};
$('make').onclick=makeRecord;
$('copy').onclick=async()=>{if(!recordReady)return;try{await navigator.clipboard.writeText($('record').value);$('feedback').textContent=t('copied')}catch{ $('record').focus();$('record').select();$('feedback').textContent=t('copyFailed')}};
$('download').onclick=()=>{if(!recordReady)return;const url=URL.createObjectURL(new Blob(['\uFEFF'+$('record').value],{type:'text/plain;charset=utf-8'}));const a=el('a');a.href=url;a.download='LuxDot-COS-review.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),500)};
$('observed').onclick=()=>choose('observed');$('inferred').onclick=()=>choose('inferred');
$('next').onclick=()=>{if(quizAnswers[quizIndex]){quizIndex++;renderQuiz()}};
$('restart').onclick=()=>{quizIndex=0;quizAnswers=[];renderQuiz()};
translate();
})(typeof globalThis!=='undefined'?globalThis:this);
