"""Generate an explicit, multilingual, source-scoped public panel. No automatic claims or truth ratings."""
from pathlib import Path
import json,html,re,sys,urllib.parse
R=Path(__file__).resolve().parents[1]
d=json.loads((R/'data/source-foundation.json').read_text())
langs=['ar','en','nl'];esc=html.escape
labels={
 'title':['المراجع العلمية وحدود الاستنتاج','Research sources and scope','Onderzoeksbronnen en reikwijdte'],
 'scoped':['مراجعة ادعاء محدد','Scoped claim review','Afgebakende claimcontrole'],
 'context':['مرجع سياقي أو منهجي — ليس إثباتاً للفرضية','Contextual or methodological source — not proof of the hypothesis','Contextuele of methodologische bron — geen bewijs van de hypothese'],
 'limit':['حدود الاستنتاج','Limits of the conclusion','Grenzen van de conclusie'],
 'sources':['المصادر التي روجعت','Sources consulted','Geraadpleegde bronnen'],
 'register':['افتح السجل التفصيلي','Open the detailed register','Open het gedetailleerde register'],
 'date':['تاريخ مراجعة المصدر: 29 ديسمبر 2026','Source review date: 29 December 2026','Broncontrole: 29 december 2026'],
 'primary-text':['نص أصلي','Primary text','Primaire tekst'],
 'scholarly-reference':['مرجع أكاديمي أو تخصصي','Scholarly or specialist reference','Academische of vakinhoudelijke bron'],
 'institutional':['مرجع مؤسسي','Institutional reference','Institutionele bron'],
 'tradition-commentary':['مرجع ديني/تقليدي','Religious/traditional reference','Religieuze/traditionele bron'],
}
def tr(k,i):return labels[k][i]
def panel(p,r):
 parts=['<!-- LX15-SOURCE-BEGIN -->','<section class="lx15-source" id="lx15-source" translate="no" aria-label="Research sources and scope">']
 for i,l in enumerate(langs):
  parts.append(f'<div lang="{l}" data-lx15-lang="{l}"'+(' hidden' if l!='ar' else '')+f'><h2>{tr("title",i)}</h2><h3>{tr(r["kind"],i)}</h3><p>{esc(r["statement"][i])}</p><p><strong>{tr("limit",i)}:</strong> {esc(r["scope"][i])}</p><h3>{tr("sources",i)}</h3><ul>')
  for x in r['sources']:
   parts.append(f'<li><a href="{esc(x["url"],quote=True)}" rel="noopener noreferrer" target="_blank">{esc(x["title"])}</a> <span>· {tr(x["class"],i)}</span></li>')
  parts.append(f'</ul><p>{tr("date",i)} · <a data-lx15-route href="/research-quality.html?lang={l}&amp;filter=foundation&amp;q={urllib.parse.quote(p)}">{tr("register",i)}</a></p></div>')
 parts.append('</section><script defer src="/source-foundation.js?v=15"></script>\n<!-- LX15-SOURCE-END -->')
 return '\n'.join(parts)
for p,r in d['records'].items():
 f=R/p;s=f.read_text();new=re.sub(r'<!-- LX15-SOURCE-BEGIN -->.*?<!-- LX15-SOURCE-END -->\n?','',s,flags=re.S)
 css='<link rel="stylesheet" href="/source-foundation.css?v=15">'
 if css not in new:new=re.sub(r'</head>',css+'</head>',new,count=1,flags=re.I)
 pos=new.lower().rfind('</body>');assert pos>=0,p
 new=new[:pos]+panel(p,r)+'\n'+new[pos:]
 if '--check' in sys.argv:
  if s!=new:raise SystemExit('Stale source foundation panel: '+p)
 else:f.write_text(new)
print('Source foundation:',len(d['records']),'public panels; 3 languages each')
