/* LX-RPT-001 — Canonical snapshot, local SHA-256 and print template. */
(()=>{'use strict';if(window.LuxDotReportCore)return;
const copy={
 ar:{brand:'نقطة نور',type:'تقرير لوكسدوت',snapshot:'لقطة معرفية مؤرخة من المحتوى المنشور أو الظاهر في الخرطوشة',generated:'زمن إنشاء التقرير',utc:'التوقيت العالمي',source:'المصدر',code:'رمز البحث',id:'معرّف التقرير',scope:'نطاق التقرير',lang:'لغة المحتوى',full:'محتوى الملف المرتبط',card:'محتوى الخرطوشة',index:'فهرس العنقود',page:'محتوى الصفحة الحالية',fallback:'محتوى الخرطوشة فقط — تعذّر تحميل الملف المرتبط',refs:'المراجع والروابط الملتقطة',fingerprint:'بصمة المحتوى · SHA-256',verify:'امسح رمز QR لعرض معرّف التقرير والبصمة',lim:'تُحسب البصمة من سجل المحتوى الملتقط وبيانات إنشائه، وليست توقيعاً رقمياً أو بصمة لبايتات ملف PDF. لا تثبت صحة الادعاءات، ولا تتحقق من الصور الخارجية أو أن الملف لم يُعدّل. احتفظ بملف التحقق JSON لمقارنة السجل لاحقاً.',original:'رابط المصدر',unavailable:'لم تُضمَّن الصورة الخارجية؛ مرجعها مدرج ضمن الروابط.',pages:'صفحة',edition:'نظام التقارير LX-RPT-001 · v1.0'},
 en:{brand:'A point of light',type:'LuxDot report',snapshot:'Timestamped snapshot of the published or displayed cartouche content',generated:'Report generated',utc:'UTC timestamp',source:'Source',code:'Research code',id:'Report ID',scope:'Report scope',lang:'Content language',full:'Linked dossier content',card:'Cartouche content',index:'Cluster index',page:'Current page content',fallback:'Cartouche only — linked dossier could not be loaded',refs:'Captured references and links',fingerprint:'Content fingerprint · SHA-256',verify:'Scan QR to view the report ID and fingerprint',lim:'The fingerprint covers the captured content manifest and generation metadata. It is not a digital signature or a hash of the PDF bytes; it does not certify claims, external image bytes or that the PDF was not edited. Keep the JSON verification file to compare the manifest later.',original:'Source link',unavailable:'External image not embedded; its reference appears among the links.',pages:'Page',edition:'Report system LX-RPT-001 · v1.0'},
 nl:{brand:'Een lichtpunt',type:'LuxDot-rapport',snapshot:'Momentopname van de gepubliceerde of getoonde kaartinhoud',generated:'Rapport aangemaakt',utc:'UTC-tijdstip',source:'Bron',code:'Onderzoekscode',id:'Rapport-ID',scope:'Rapportbereik',lang:'Taal van de inhoud',full:'Inhoud van het gekoppelde dossier',card:'Inhoud van de cartouche',index:'Clusterindex',page:'Inhoud van de huidige pagina',fallback:'Alleen de cartouche — het gekoppelde dossier kon niet worden geladen',refs:'Vastgelegde bronnen en links',fingerprint:'Inhoudsvingerafdruk · SHA-256',verify:'Scan de QR-code voor rapport-ID en vingerafdruk',lim:'De vingerafdruk omvat het vastgelegde inhoudsmanifest en de aanmaakgegevens. Het is geen digitale handtekening of hash van de pdf-bytes; het bewijst geen beweringen, externe afbeeldingen of dat het pdf-bestand niet is bewerkt. Bewaar het JSON-verificatiebestand om het manifest later te vergelijken.',original:'Bronlink',unavailable:'Externe afbeelding niet opgenomen; de bron staat bij de links.',pages:'Pagina',edition:'Rapportensysteem LX-RPT-001 · v1.0'}
};
const uiLang=l=>copy[l]?l:'en';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>String(s??'').replace(/\s+/gu,' ').trim();
const stable=v=>Array.isArray(v)?'['+v.map(stable).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}':JSON.stringify(v);
async function digest(v){if(!window.crypto?.subtle)throw new Error('SHA-256 requires HTTPS or localhost');const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(stable(v)));return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')}
function urlOf(raw,base){try{let u=new URL(raw,base);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)return '';for(let k of [...u.searchParams.keys()])if(/token|secret|password|session|auth|key|signature|code_verifier/i.test(k))u.searchParams.delete(k);return u.href}catch{return ''}}
function canonicalSource(raw,base=location.href){const u=new URL(raw,base);for(const k of [...u.searchParams.keys()])if(k==='luxembed'||k==='lxreport'||k==='lxpreview'||/^utm_|token|secret|password|session|auth|key|signature/i.test(k))u.searchParams.delete(k);return urlOf(u.href,base)}
const skip='script,style,link,meta,noscript,template,button,input,textarea,select,option,form,nav,iframe,canvas,svg,video,audio,object,embed,[hidden],[aria-hidden="true"],[data-lx-report-ui],[data-report-private],.lx-report-card-actions,.lux-report-btn,.lux-report-dialog,.lux-challenge-modal,.lux-claim-trigger,.lux-challenge-trigger,.lux-challenge-btn,.lux-review-links,.lux-search-overlay,.lux-correction-hub,.lux-memory-fab,.luxdot-radio-dock,.lx-cartouche-art,.sls-global-inline,.rr-close,.top,.r-top,.lux-header-43108,.lux-main-nav,.lux-signal-header,.lux-blank-overlay,.leaflet-container,.mapboxgl-map';
const tags=new Set('article section div header footer h1 h2 h3 h4 h5 h6 p br hr ul ol li dl dt dd table thead tbody tfoot tr th td caption blockquote pre code strong b em i u small span a figure figcaption img details summary sup sub mark'.split(' '));
function capture(root,{source,lang='ar',title='',scope='card',code='',state='',base=source}={}){
 const refs=new Map(),l=uiLang(lang),origin=new URL(base,location.href).origin;
 const remember=(href,label)=>{if(href&&!refs.has(href))refs.set(href,clean(label)||href)};
 function visit(n){
  if(n.nodeType===3)return esc(n.nodeValue);
  if(n.nodeType!==1)return '';
  const tag=n.tagName.toLowerCase();
  if(n.matches(skip)||n.matches('.lux-correction,.luxdot-claim-actions,.lux-claim-actions,[data-private]'))return '';
  // Paired editorial pages keep both source spans in the DOM. Capture only
  // the active localized span, and include English explicitly in bilingual mode.
  if(n.hasAttribute('data-lux-content-key')&&(n.classList.contains('hsl-ar')||n.classList.contains('hsl-en'))&&n.closest('[data-lux-local-editorial="paired"]')){
   if(!n.classList.contains(lang==='ar'?'hsl-ar':'hsl-en'))return '';
   const value=esc(n.textContent),en=n.getAttribute('data-lux-bi-english');
   const both=n.ownerDocument.documentElement.dataset.luxBilingual==='on'&&lang!=='en'&&en&&en!==n.textContent;
   return '<span lang="'+esc(lang)+'" dir="'+(['ar','he','fa'].includes(lang)?'rtl':'ltr')+'">'+value+'</span>'+(both?' <span lang="en" dir="ltr">'+esc(en)+'</span>':'');
  }
  const explicit=n.getAttribute('data-lang');if(explicit&&/^[a-z]{2}$/i.test(explicit)&&explicit!==lang)return '';
  if(tag==='img'){
   const raw=n.getAttribute('src')||n.getAttribute('data-src')||n.currentSrc,href=raw&&urlOf(raw,base),alt=clean(n.getAttribute('alt')||n.getAttribute('title'));
   if(!href)return '';remember(href,alt||copy[l].original);
   if(new URL(href).origin!==origin||(!alt&&n.closest('.lx2-art,.lx-illustrated-cartouche,.gw-art')))return alt?'<p>'+esc(alt)+' · '+esc(copy[l].unavailable)+'</p>':'';
   return '<img src="'+esc(href)+'" alt="'+esc(alt)+'" />';
  }
  let body=Array.from(n.childNodes,visit).join('');
  if(!tags.has(tag))return body;
  if(tag==='br'||tag==='hr')return '<'+tag+'>';
  if(!clean(n.textContent)&&!body.includes('<img')&&!body.includes('<table'))return '';
  let attr='';
  for(const name of ['dir','lang']){const value=n.getAttribute(name);if(value&&/^[a-zA-Z0-9-]{2,20}$/.test(value))attr+=' '+name+'="'+esc(value)+'"'}
  if(tag==='a'){
   const href=urlOf(n.getAttribute('href')||'',base);if(!n.getAttribute('href')||!href)return body;
   const active=n.querySelector('[data-lux-content-key].'+(lang==='ar'?'hsl-ar':'hsl-en'));
   const en=active?.getAttribute('data-lux-bi-english'),both=active&&n.ownerDocument.documentElement.dataset.luxBilingual==='on'&&lang!=='en'&&en&&en!==active.textContent;
   remember(href,active?(active.textContent+(both?' · '+en:'')):(n.innerText||n.textContent));attr+=' href="'+esc(href)+'"';
  }
  if(tag==='th'||tag==='td')for(const k of ['colspan','rowspan']){const v=n.getAttribute(k);if(v&&/^\d{1,2}$/.test(v)&&Number(v)>0)attr+=' '+k+'="'+v+'"'}
  if(tag==='details')attr+=' open';
  return '<'+tag+attr+'>'+body+'</'+tag+'>';
 }
 const content=Array.from(root.childNodes,visit).join('').trim();
 const contentTitle=clean(title||root.querySelector('h1,h2,h3,[data-title]')?.textContent||'LuxDot');
 return {schema:'luxdot-report/1',source:canonicalSource(source,base),title:contentTitle,lang,scope,code:clean(code),state:clean(state),content,links:[...refs].map(([url,label])=>({url,label}))};
}
async function create(captured,time=new Date()){
 const record={...captured,generatedAt:time.toISOString(),timezone:'Europe/Amsterdam'};
 const fingerprint=await digest(record);const id='LX-RPT-'+record.generatedAt.slice(0,10).replace(/-/g,'')+'-'+fingerprint.slice(0,12).toUpperCase();
 return {record,fingerprint,id};
}
function verifyUrl(report,origin=location.origin){
 const p=new URLSearchParams({v:'1',h:report.fingerprint,i:report.id,t:report.record.generatedAt,s:report.record.source});
 return new URL('/report-verify.html',origin).href+'#'+p.toString()
}
function svgQR(url){
 const m=window.LuxDotQR.matrix(url),n=m.length+8;
 let p='';m.forEach((row,y)=>row.forEach((v,x)=>{if(v)p+='M'+(x+4)+' '+(y+4)+'h1v1h-1z'}));
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+n+' '+n+'" width="166" height="166" shape-rendering="crispEdges" aria-label="QR code"><rect width="'+n+'" height="'+n+'" fill="#fff"/><path d="'+p+'" fill="#000"/></svg>'
}
function render(report,{origin=location.origin}={}){
 const r=report.record,l=uiLang(r.lang),t=copy[l],rtl=['ar','he','fa','ur'].includes(r.lang),q=verifyUrl(report,origin);
 const local=new Intl.DateTimeFormat(l==='ar'?'ar-NL-u-nu-latn':l==='nl'?'nl-NL':'en-GB',{timeZone:r.timezone,dateStyle:'long',timeStyle:'long'}).format(new Date(r.generatedAt));
 const qr=svgQR(q), fontRoot=new URL('/assets/fonts/',origin).href;
 const refHtml=r.links.length?'<h2>'+esc(t.refs)+'</h2><ol class="refs">'+r.links.map(x=>'<li>'+esc(x.label)+'<br><a dir="ltr" href="'+esc(x.url)+'">'+esc(x.url)+'</a></li>').join('')+'</ol>':'';
 return `<!doctype html><html lang="${esc(r.lang)}" dir="${rtl?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(r.title)} · ${esc(report.id)}</title><style>
 @font-face{font-family:LuxKufi;src:url("${fontRoot}NotoKufiArabic-Regular.ttf") format("truetype");font-weight:400;font-display:swap}
 @font-face{font-family:LuxKufi;src:url("${fontRoot}NotoKufiArabic-Bold.ttf") format("truetype");font-weight:700;font-display:swap}
 @page{size:A4;margin:16mm 15mm 19mm;@bottom-left{content:"LUXDOT · ${esc(report.id)}";font:8pt Arial;color:#3e5548}@bottom-right{content:counter(page) " / " counter(pages);font:8pt Arial;color:#3e5548}}
 *{box-sizing:border-box}html{background:#e8eee8;color:#182a1f}body{max-width:210mm;margin:12px auto;background:#fff;padding:14mm 15mm;font:10.4pt/1.82 LuxKufi,Arial,sans-serif;overflow-wrap:anywhere;print-color-adjust:exact;-webkit-print-color-adjust:exact}
 .mast{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:3px double #24543a;padding-bottom:10px;margin-bottom:16px}.brand{font:700 29pt/1 Georgia,serif;letter-spacing:3px;color:#24543a}.brand i{font-style:normal;color:#a48236}.brandname{font-size:10pt;color:#48574c;margin-top:8px}.edition{font-size:8pt;color:#526357;text-align:end}
 h1,h2,h3,h4,h5,h6{color:#174c34;line-height:1.55;break-after:avoid;orphans:3;widows:3}h1{font-size:20pt;margin:12px 0 7px}h2{font-size:14pt;border-bottom:1px solid #c1d0c4;padding-bottom:4px;margin:20px 0 8px}h3{font-size:12pt;margin:14px 0 5px}h4,h5,h6{font-size:10.5pt;margin:10px 0 5px}p,li{orphans:3;widows:3}p{margin:6px 0 9px}a{color:#1d563a;text-decoration:underline;overflow-wrap:anywhere}.snapshot{font-size:9pt;color:#55685a;margin-bottom:10px}
 .receipt{border:1px solid #b9c9b9;border-inline-start:4px solid #a68a45;padding:10px 12px;display:grid;grid-template-columns:1fr 40mm;gap:10px;background:#f7faf6;break-inside:avoid;margin-bottom:16px}.receipt dl{display:grid;grid-template-columns:minmax(76px,auto) 1fr;gap:4px 10px;margin:0;font-size:8.5pt}.receipt dt{font-weight:700;color:#2c5139}.receipt dd{margin:0;min-width:0}.mono{font:9pt/1.4 Arial,sans-serif;direction:ltr;unicode-bidi:isolate;overflow-wrap:anywhere}.qr{align-self:center;text-align:center}.qr svg{display:block;width:40mm;height:40mm;margin:auto}.qr small{font-size:7.3pt;display:block;color:#4a6453;line-height:1.6}
 .fingerprint{font-size:8pt;line-height:1.5;border-top:1px solid #c2cec4;margin:10px 0 0;padding-top:7px}.fingerprint code{display:block;direction:ltr;text-align:start;overflow-wrap:anywhere;font:8.5pt/1.55 monospace}.report-content{min-width:0}.report-content header,.report-content footer{display:block}.report-content section,.report-content article{margin:12px 0}.report-content img{display:block;max-width:100%;max-height:82mm;object-fit:contain;margin:8px auto;break-inside:avoid}.report-content figure{margin:12px 0;break-inside:avoid}.report-content figcaption{font-size:8pt;text-align:center;color:#506659}.report-content table{border-collapse:collapse;max-width:100%;width:100%;font-size:8.5pt;table-layout:fixed;margin:8px 0}.report-content th,.report-content td{border:1px solid #c4d2c7;padding:5px;text-align:start;vertical-align:top;overflow-wrap:anywhere}.report-content th{background:#ecf3ec;color:#174c34}.report-content tr{break-inside:avoid}.report-content thead{display:table-header-group}.report-content pre{white-space:pre-wrap;overflow-wrap:anywhere;font:9pt/1.6 monospace}.report-content summary{font-weight:700;color:#174c34}.report-content blockquote{margin:12px 0;border-inline-start:3px solid #b59c64;padding:0 12px}.refs{font-size:8.1pt;padding-inline-start:20px}.refs li{margin:8px 0;break-inside:avoid}.refs a{font:8pt/1.5 Arial,sans-serif;display:block;direction:ltr;unicode-bidi:isolate;overflow-wrap:anywhere}.integrity{border-top:2px solid #24543a;margin:22px 0 0;padding-top:10px;font-size:8pt;color:#506358}.integrity p{margin:0}.integrity a{display:block;direction:ltr;font-size:7pt;overflow-wrap:anywhere}
 @media screen{body{box-shadow:0 2px 22px #192c1933}}@media print{html,body{background:#fff}body{max-width:none;margin:0;padding:0;box-shadow:none}.receipt{break-inside:avoid}}
 </style></head><body><header class="mast"><div><div class="brand" dir="ltr">LUX<i>DOT</i> ·</div><div class="brandname">${esc(t.brand)}</div></div><div class="edition">${esc(t.type)}<br>${esc(t.edition)}</div></header>
 <h1>${esc(r.title)}</h1><p class="snapshot">${esc(t.snapshot)}</p>
 <section class="receipt"><div><dl><dt>${esc(t.id)}</dt><dd class="mono">${esc(report.id)}</dd><dt>${esc(t.generated)}</dt><dd>${esc(local)} · Europe/Amsterdam</dd><dt>${esc(t.utc)}</dt><dd class="mono">${esc(r.generatedAt)}</dd><dt>${esc(t.scope)}</dt><dd>${esc(t[r.scope]||r.scope)}</dd><dt>${esc(t.lang)}</dt><dd class="mono">${esc(r.lang.toUpperCase())}</dd>${r.code?'<dt>'+esc(t.code)+'</dt><dd class="mono">'+esc(r.code)+'</dd>':''}${r.state?'<dt>'+esc(l==='ar'?'حالة البحث':l==='nl'?'Onderzoeksstatus':'Research status')+'</dt><dd>'+esc(r.state)+'</dd>':''}<dt>${esc(t.source)}</dt><dd class="mono"><a href="${esc(r.source)}">${esc(r.source)}</a></dd></dl><div class="fingerprint"><b>${esc(t.fingerprint)}</b><code>${esc(report.fingerprint)}</code></div></div><div class="qr">${qr}<small>${esc(t.verify)}</small></div></section>
 <div class="report-content">${r.content}</div>${refHtml}
 <footer class="integrity"><p>${esc(t.lim)}</p><a href="${esc(q)}">${esc(q)}</a></footer></body></html>`;
}
window.LuxDotReportCore={capture,create,stable,digest,verifyUrl,svgQR,render,copy,uiLang,clean,canonicalSource,urlOf};
})();
