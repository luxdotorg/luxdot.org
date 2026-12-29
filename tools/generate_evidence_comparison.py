"""Generate source-scoped multilingual evidence comparisons; no automatic truth/confidence rating."""
from pathlib import Path
import json,re,html,sys,urllib.parse
R=Path(__file__).resolve().parents[1]
D=json.loads((R/'data/evidence-comparison.json').read_text())
L={
'title':['ميزان الأدلة والفرضيات','Evidence and hypothesis comparison','Vergelijking van bewijs en hypothesen'],
 'readingTitle':['مراجعة النصوص والمناهج والتأويل','Text, method and interpretation review','Controle van teksten, methoden en interpretatie'],
'readingContext':['ما يرد في المصدر ضمن نطاقه','What the source states within scope','Wat de bron binnen haar reikwijdte vermeldt'],
'readingCounter':['ما لا يثبته النص أو النموذج','What the text or model does not establish','Wat de tekst of het model niet aantoont'],
'readingLocator':['موضع القراءة','Reading reference','Leesverwijzing'],
'readingNotice':['توثيق فكرة أو معتقد أو نموذج لا يثبت صحته المطلقة، ولا يحوّله إلى دليل على هوية شخصية أو تنبؤ.','Documenting a belief, idea or model does not establish absolute truth, personal identity or predictive power.','Documentatie van een overtuiging, idee of model bewijst geen absolute waarheid, persoonsidentiteit of voorspellende kracht.'],
 'localTitle' :['مراجعة أرشيف التاريخ المحلي','Local history archival review','Archiefcontrole lokale geschiedenis'],
'localContext':['ما يظهر في السجل أو المرجع','What the record or reference establishes','Wat de registratie of bron vastlegt'],
'localCounter':['حدود السجل وما لا تثبته الوثيقة','Record scope and what is not established','Reikwijdte en wat niet is vastgesteld'],
'localLocator':['مرجع البحث الأرشيفي','Archival locator','Archiefverwijzing'],
'localNotice':['الفهرس أو الإسناد ليس صورة الوثيقة الأصلية. لا تثبت صلة عائلية إلا بسلسلة سجلات متطابقة.','An index or attribution is not an original-document image. A family link requires a matching chain of records.','Een index of toeschrijving is geen afbeelding van een origineel stuk. Een familieband vereist een sluitende keten van akten.'],
 'memoryTitle' :['مراجعة مصادر الذاكرة الإنسانية','Human memory source review','Bronnencontrole menselijke herinnering'],
'memoryContext':['ما توثقه المؤسسة','What the institution documents','Wat de instelling documenteert'],
'memoryCounter':['حدود التوثيق وما لا تثبته المصادر','Documentation scope and limitations','Reikwijdte en beperkingen van documentatie'],
'memoryNotice':['مراجعة محدودة للمصدر المحدد، وليست شهادة جديدة أو تحققاً كاملاً من الملف.','A limited review of the specified source, not a new testimony or a full case verification.','Een beperkte controle van de genoemde bron, geen nieuwe getuigenis of volledige verificatie van het dossier.'],
'context':['ما تدعمه المصادر ضمن نطاقها','What the sources support within scope','Wat de bronnen binnen hun reikwijdte ondersteunen'],
'counter':['الأدلة المعارضة والحدود والتفسيرات البديلة','Counterevidence, limits and alternatives','Tegenbewijs, grenzen en alternatieve verklaringen'],
'test':['خطوة التحقق التالية','Next verification step','Volgende verificatiestap'],
'date':['مراجعة المصادر: 29 ديسمبر 2026','Sources reviewed: 29 December 2026','Bronnen beoordeeld: 29 december 2026'],
'register':['سجل جودة الأبحاث','Research quality register','Register onderzoekskwaliteit'],
'notice':['هذا فحص مقارن محدود؛ لا يثبت الفرضية ولا يرفع درجة الثقة آلياً.','A limited comparative review; it does not establish the hypothesis or automatically raise confidence.','Een beperkte vergelijking; zij bewijst de hypothese niet en verhoogt betrouwbaarheid niet automatisch.'],
'unsupported':['الفرضية غير مثبتة','Hypothesis not established','Hypothese niet aangetoond'],
'open':['سؤال مفتوح — يحتاج أدلة إضافية','Open question — further evidence needed','Open vraag — aanvullend bewijs nodig'],
'limited':['دعم محدود أو مشروط','Limited or conditional support','Beperkte of voorwaardelijke ondersteuning'],
'historical-context':['سياق تاريخي أو ديني موثق','Documented historical or religious context','Gedocumenteerde historische of religieuze context'],
'contradicted':['معارضة وثائقية للرواية','Documentary evidence against the account','Documentair tegenbewijs bij het verhaal'],
}
def tr(k,i):return L[k][i]
esc=html.escape
def sources(ss):
 return '<ul>'+''.join(f'<li><a href="{esc(s["url"],quote=True)}" rel="noopener noreferrer" target="_blank">{esc(s["title"])}</a></li>' for s in ss)+'</ul>'
def panel(path,r):
 parts=['<!-- LX16-EVIDENCE-BEGIN -->','<section id="lx16-evidence" class="lx16-evidence" aria-label="Evidence and hypothesis comparison" translate="no">']
 memory=r.get('review_cycle')==18
 local=r.get('review_cycle')==19
 reading=r.get('review_cycle')==20
 for i,l in enumerate(['ar','en','nl']):
  provenance=f'<p class="lx16-memory-provenance">{esc(r["memory_note"][i])}</p>' if memory else ''
  if local:
   provenance=f'<p class="lx16-memory-provenance">{esc(r["local_note"][i])}</p><p class="lx16-archive-locator"><strong>{tr("localLocator",i)}</strong> · {esc(r["archive_locator"][i])}</p>'
   if r.get('archive_access'):provenance+=f'<p class="lx16-memory-provenance">{esc(r["archive_access"][i])}</p>'
  if reading:
   provenance=f'<p class="lx16-memory-provenance">{esc(r["reading_note"][i])}</p><p class="lx16-archive-locator"><strong>{tr("readingLocator",i)}</strong> · {esc(r["text_locator"][i])}</p>'
  filter_id='triage21' if r.get('review_cycle')==21 else 'phil20' if reading else 'local19' if local else 'memory18' if memory else 'sources17' if r.get('review_cycle')==17 else 'comparison'
  parts.append(f'<div lang="{l}" dir="{"rtl" if l=="ar" else "ltr"}" data-lx16-lang="{l}"'+(' hidden' if l!='ar' else '')+f'><h2>{tr("readingTitle" if reading else "localTitle" if local else "memoryTitle" if memory else "title",i)}</h2>{provenance}<p class="lx16-disposition" data-disposition="{r["disposition"]}">{tr(r["disposition"],i)}</p><h3>{esc(r["question"][i])}</h3><div class="lx16-sides"><article><h4>{tr("readingContext" if reading else "localContext" if local else "memoryContext" if memory else "context",i)}</h4><p>{esc(r["context"][i])}</p>{sources(r["support_sources"])}</article><article><h4>{tr("readingCounter" if reading else "localCounter" if local else "memoryCounter" if memory else "counter",i)}</h4><p>{esc(r["counter"][i])}</p>{sources(r["counter_sources"])}</article></div><h4>{tr("test",i)}</h4><p>{esc(r["test"][i])}</p><p class="lx16-foot">{tr("readingNotice" if reading else "localNotice" if local else "memoryNotice" if memory else "notice",i)}<br>{tr("date",i)} · <a href="/research-quality.html?lang={l}&amp;filter={filter_id}&amp;q={urllib.parse.quote(path)}">{tr("register",i)}</a></p></div>')
 parts.append('</section><script defer src="/evidence-comparison.js?v=16"></script>\n<!-- LX16-EVIDENCE-END -->')
 return '\n'.join(parts)
for p,r in D['records'].items():
 f=R/p;s=f.read_text();new=re.sub(r'<!-- LX16-EVIDENCE-BEGIN -->.*?<!-- LX16-EVIDENCE-END -->\n?','',s,flags=re.S)
 new=re.sub(r'/evidence-comparison.css\?v=1[6789]', '/evidence-comparison.css?v=20',new)
 css='<link rel="stylesheet" href="/evidence-comparison.css?v=20">'
 if css not in new:new=re.sub(r'</head>',css+'</head>',new,count=1,flags=re.I)
 pos=new.lower().rfind('</body>');assert pos>=0,p
 if p.startswith('research/savior/') and r.get('review_cycle')==17:
  pos=new.index('<details id="lx17-legacy-notes"')
 new=new[:pos]+panel(p,r)+'\n'+new[pos:]
 if '--check' in sys.argv:
  if s!=new:raise SystemExit('Stale '+p)
 else:f.write_text(new)
print('Evidence comparisons:',len(D['records']),'public panels, 3 languages each')
