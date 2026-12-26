(async()=>{'use strict';const root=document.querySelector('#lx2-clusters');if(!root)return;
const lang=new URLSearchParams(location.search).get('lang')||window.LuxLang?.get?.()||'ar',idx=({ar:0,en:1,nl:2})[lang]??1,t=v=>v[idx]||v[0];
const el=(tag,txt)=>{const a=document.createElement(tag);if(txt!==undefined)a.textContent=txt;return a};
try{const [structure,manifest]=await Promise.all(['data/luxdot-2-clusters.json','research-manifest.json'].map(async u=>{const r=await fetch(u);if(!r.ok)throw Error(r.status);return r.json()}));
let selected='all';const controls=el('div');controls.className='lx2-filters';let search=el('input');search.type='search';search.placeholder=t(['ابحث بعنوان البحث أو رمزه','Search by title or code','Zoeken op titel of code']);search.setAttribute('aria-label',search.placeholder);
let all=el('button',t(['كل الأبحاث','All studies','Alle studies']));all.type='button';controls.append(search,all);
let sky=el('div');sky.className='lx2-sky';let results=el('div');results.className='lx2-cluster-records';let status=el('p');status.setAttribute('aria-live','polite');
const buttons=new Map();const records=structure.records.filter(r=>!r.aliasOf);
for(const c of structure.clusters){const b=el('button');b.type='button';b.append(Object.assign(el('span'),{className:'lx2-point'}),el('strong',t(c.name)),el('small',String(records.filter(r=>r.primary===c.id).length)));b.onclick=()=>{selected=c.id;render()};buttons.set(c.id,b);sky.append(b)}
all.onclick=()=>{selected='all';render()};search.oninput=render;root.append(controls,sky,status,results);
function render(){const q=search.value.toLowerCase().trim();buttons.forEach((b,id)=>b.setAttribute('aria-pressed',String(selected===id)));let rows=records.filter(r=>(selected==='all'||r.primary===selected||r.secondary.includes(selected))&&(!q||[r.id,r.lki,manifest[r.id]?.title].join(' ').toLowerCase().includes(q)));status.textContent=rows.length+' '+t(['بحثاً','studies','studies']);results.replaceChildren();if(selected==='all'&&!q){results.append(el('p',t(['اختر عنقوداً لاستكشاف ملفاته أو ابحث عن بحث محدد.','Choose a cluster to explore its records, or search for a study.','Kies een cluster om de dossiers te verkennen of zoek een studie.'])));return}for(const r of rows){const a=el('a');let u=new URL(r.id,location.href);u.searchParams.set('lang',lang);a.href=u.pathname+u.search;a.append(el('strong',manifest[r.id]?.title||r.id),el('div',[r.lki,t(structure.clusters.find(c=>c.id===r.primary).name)].filter(Boolean).join(' · ')));results.append(a)}}
render();
}catch(e){root.textContent=t(['تعذر تحميل الفهرس الجديد. الفهرس السابق متاح أدناه.','New index could not load; legacy index is available below.','Nieuwe index kon niet laden; de oude index staat hieronder.']);console.error(e)}
})();
