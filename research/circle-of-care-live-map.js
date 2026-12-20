(()=>{
'use strict';
const points=Array.isArray(window.CARE_POINTS)?window.CARE_POINTS:[];
const labels=window.CARE_LOCALES;
const $=id=>document.getElementById(id);
const center=[51.506,4.862], radius=25000;
const groups=['all','elder','health','family','money','community','refugees','animals','partners','volunteer'];
const colors={all:'#dec28b',elder:'#edb985',health:'#73cde6',family:'#c9a8eb',money:'#e9bf65',community:'#86cead',refugees:'#87b8ef',animals:'#bddc74',partners:'#c1bba8',volunteer:'#6cdaa1'};
const rank={reviewed:0,listed:1,lead:2};
let lang='en',group='all',map=null,layer=null,circle=null,markers=new Map(),booted=false;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function language(){let q=new URLSearchParams(location.search).get('lang');if(labels[q])return q;try{q=window.LuxLang?.get?.()||localStorage.getItem('luxdot.lang')}catch{}return labels[q]?q:'en'}
const t=k=>labels[lang][k];
const hasPin=p=>p.mapPin===true&&p.status==='reviewed'&&p.privacy==='Public'&&Number.isFinite(p.lat)&&Number.isFinite(p.lon);
function townName(p){return lang==='ar'&&p.town==='Chaam'?'شام':p.town}
function desc(p){return p.description?.[lang]||''}
function safeUrl(v){try{let u=new URL(v);return u.protocol==='https:'?u.href:''}catch{return ''}}
function distance(p){const rad=Math.PI/180,dy=(p.lat-center[0])*rad,dx=(p.lon-center[1])*rad,a=Math.sin(dy/2)**2+Math.cos(center[0]*rad)*Math.cos(p.lat*rad)*Math.sin(dx/2)**2;return 6371*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a))}
function filtered(){let q=$('careSearch').value.toLocaleLowerCase().trim(),town=$('careTown').value,status=$('careStatus').value;return points.filter(p=>(group==='all'||(group==='volunteer'?p.volunteer===true:p.group===group))&&(!town||p.town===town)&&(!status||p.status===status)&&(!q||[p.name,p.town,townName(p),t(p.group),p.category,desc(p),Object.values(p.description||{}).join(' ')].join(' ').toLocaleLowerCase().includes(q))).sort((a,b)=>(rank[a.status]-rank[b.status])||((a.town==='Chaam'?0:1)-(b.town==='Chaam'?0:1))||a.id-b.id)}
function opt(el,items){const old=el.value;el.replaceChildren();items.forEach(([value,text])=>el.add(new Option(text,value)));if(items.some(x=>x[0]===old))el.value=old}
function text(id,key){$(id).textContent=t(key)}
function badge(p){return t(p.status==='lead'?'leadStatus':p.status)}
function popup(p){return '<div dir="'+(['ar','he','fa'].includes(lang)?'rtl':'ltr')+'"><strong>'+esc(p.name)+'</strong><p>'+esc(t(p.group))+' · '+esc(townName(p))+'</p>'+ (safeUrl(p.url)?'<a href="'+esc(safeUrl(p.url))+'" target="_blank" rel="noopener noreferrer">'+esc(t('source'))+'</a>':'')+'</div>'}
function renderCard(p){let pin=hasPin(p),url=safeUrl(p.url),phone=p.status==='reviewed'&&/^\d{3,12}$/.test(p.phone||'')?p.phone:'';
return '<article class="care-card" data-care-id="'+p.id+'" data-status="'+p.status+'"><strong dir="auto">'+esc(p.name)+'</strong><div class="care-meta">'+esc(t(p.group))+' · <bdi>'+esc(townName(p))+'</bdi></div><span class="care-status">'+esc(badge(p))+(p.reviewedAt?' · '+esc(p.reviewedAt):'')+'</span>'+(desc(p)?'<p>'+esc(desc(p))+'</p>':'<p>'+esc(t('verify'))+'</p>')+(pin?'<small class="care-distance"><bdi>'+esc(p.location)+'</bdi> · ~'+distance(p).toFixed(1)+' km</small>':'<small>'+esc(t('remote'))+'</small>')+'<div class="care-actions">'+(phone?'<a href="tel:'+phone+'">'+esc(t('call'))+' <bdi>'+phone+'</bdi></a>':'')+(url?'<a class="care-source" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(t('source'))+' ↗</a>':'')+(pin&&map?'<button type="button" data-focus-pin="'+p.id+'">'+esc(t('show'))+'</button>':'')+'</div></article>'}
function renderPaths(){ $('carePaths').innerHTML=groups.map(k=>'<button class="care-path" type="button" aria-pressed="'+(k===group)+'" data-group="'+k+'"><i style="--group-color:'+colors[k]+'"></i>'+esc(t(k))+'</button>').join('');}
function draw(){const f=filtered(),pins=f.filter(hasPin);$('careStats').textContent=f.length+' / '+points.length+' '+t('results')+' · '+pins.length+' '+t('onmap');$('careList').innerHTML=f.length?f.map(renderCard).join(''):'<p class="care-noscript">'+esc(t('empty'))+'</p>';
if(map){layer.clearLayers();markers.clear();pins.forEach(p=>{const m=L.circleMarker([p.lat,p.lon],{radius:9,color:'#fff',weight:2,fillColor:colors[p.group],fillOpacity:.95}).bindPopup(popup(p)).addTo(layer);markers.set(p.id,m)});if(group==='all'&&!$('careSearch').value&&!$('careTown').value&&!$('careStatus').value){map.fitBounds(circle.getBounds(),{padding:[16,16],animate:false});}else if(pins.length){map.fitBounds(L.featureGroup([...markers.values()]).getBounds().pad(.25),{maxZoom:13,animate:false})}}
$('careLegend').innerHTML=[...new Set(pins.map(p=>p.group))].map(k=>'<span><i style="background:'+colors[k]+'"></i>'+esc(t(k))+'</span>').join('');
}
function translate(){lang=language();[['careTitle','title'],['careSubtitle','subtitle'],['careLead','lead'],['careEmergency','emergency'],['careNeed','need'],['careReset','reset'],['careDirectoryLabel','directory'],['careMapNote','mapnote'],['careDetailsNote','details']].forEach(([id,k])=>text(id,k));$('careDetailsNote').hidden=['ar','en','nl'].includes(lang);$('carePaths').setAttribute('aria-label',t('need'));$('careSearch').placeholder=t('search');$('careSearch').setAttribute('aria-label',t('search'));$('careTown').setAttribute('aria-label',t('areas'));$('careStatus').setAttribute('aria-label',t('statuses'));$('careLeafletMap').setAttribute('aria-label',t('mapnote'));document.title=t('title')+' · LuxDot';opt($('careTown'),[['',t('areas')],...[...new Set(points.map(p=>p.town))].sort().map(v=>[v,townName({town:v})])]);opt($('careStatus'),[['',t('statuses')],['reviewed',t('reviewed')],['listed',t('listed')],['lead',t('leadStatus')]]);renderPaths();if(!map)$('careLeafletMap').innerHTML='<p class="care-noscript">'+esc(t('mapfail'))+'</p>';draw()}
function boot(){if(booted||!$('careDirectory'))return;booted=true;try{if(window.L){map=L.map('careLeafletMap',{scrollWheelZoom:false,preferCanvas:true}).setView(center,10);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap contributors'}).addTo(map);circle=L.circle(center,{radius,color:'#3e9a62',fillOpacity:.035,weight:2,interactive:false}).addTo(map);layer=L.layerGroup().addTo(map)}}catch{map=null}
$('carePaths').addEventListener('click',e=>{let b=e.target.closest('button[data-group]');if(!b)return;group=b.dataset.group;for(const x of $('carePaths').querySelectorAll('button'))x.setAttribute('aria-pressed',String(x.dataset.group===group));draw()});
$('careList').addEventListener('click',e=>{let b=e.target.closest('button[data-focus-pin]');if(!b)return;let m=markers.get(Number(b.dataset.focusPin));if(m&&map){map.setView(m.getLatLng(),14,{animate:false});m.openPopup();$('careLeafletMap').scrollIntoView({block:'center'})}});
$('careReset').addEventListener('click',()=>{group='all';$('careSearch').value='';$('careTown').value='';$('careStatus').value='';renderPaths();draw()});
$('careSearch').addEventListener('input',draw);$('careTown').addEventListener('change',draw);$('careStatus').addEventListener('change',draw);
translate();document.addEventListener('luxlang',()=>setTimeout(translate,0));window.addEventListener('popstate',translate);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();