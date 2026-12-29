"""Generate a bounded institutional audit from authorized local Git snapshots.
Pass --refresh to advance anchors deliberately. Source SHA256 is not a scientific review or legal signature.
No old page text, personal files, raw Git authors, commit bodies or credentials are exported.
"""
from pathlib import Path
from html.parser import HTMLParser
import argparse,hashlib,json,re,subprocess
R=Path(__file__).resolve().parents[1]
P=R.parent.parent/'navigation-tree'/'preview'
OUT=R/'data/institutional-memory.json'
arg=argparse.ArgumentParser()
arg.add_argument('--review-repo',type=Path,default=P)
arg.add_argument('--refresh',action='store_true')
arg.add_argument('--check',action='store_true')
a=arg.parse_args()
def git(repo,*args):
 return subprocess.check_output(['git','-C',str(repo),*args])
def decode(b):return b.decode('utf-8','replace')
def js(p):return json.loads((R/p).read_text())
def sha(b):return hashlib.sha256(b).hexdigest()
class Text(HTMLParser):
 def __init__(self):super().__init__(convert_charrefs=True);self.skip=[];self.parts=[]
 def handle_starttag(self,tag,attrs):
  if tag in {'head','script','style','template','noscript','nav','footer'}:self.skip.append(tag)
 def handle_endtag(self,tag):
  if self.skip and self.skip[-1]==tag:self.skip.pop()
 def handle_data(self,d):
  if not self.skip and d.strip():self.parts.append(d.strip())
def fingerprint(b):
 p=Text();p.feed(decode(b));return sha(b),sha(' '.join(' '.join(p.parts).split()).encode())
catalog=js('data/workbench-index.json')['records']
eligible={r['href'] for r in catalog}
# Additional non-sensitive platform milestones, not research dossiers.
official={
'5da6137':(['حزمة المركز الإعلامي','Media centre release','Mediacentrum-uitgave'],'media-center.html'),
'd030d21':(['تقارير الخراطيش وبصمة التحقق','Cartouche reports and verification fingerprint','Dossierrapporten en verificatievingerafdruk'],'report-verify.html'),
'd25ee66':(['الدعم الطوعي والشفافية','Voluntary support and transparency','Vrijwillige steun en transparantie'],'support.html'),
'922ffe1':(['إبراز رابط الدعم','Prominent support link','Zichtbare steunlink'],'home.html'),
'bd3ed79':(['توحيد واجهة الموقع واللغات','Unified shell and language selector','Uniforme interface en taalkeuze'],'home.html'),
'cd35075':(['شجرة التنقّل والسجل القانوني','Navigation tree and legal register','Navigatieboom en juridisch register'],'legal-affairs.html'),
'd92b2ee':(['نشر مراحل التطوير 1–10','Publication of development stages 1–10','Publicatie van ontwikkelfasen 1–10'],'kaizen-observatory.html'),
'90b5a54':(['رأس الموقع الموحّد والمضغوط','Compact shared site header','Compacte gedeelde websitekop'],'home.html'),
'832ac9d':(['شجرة التنقّل ومسار الموقع','Navigation tree and current location','Navigatieboom en huidige locatie'],'research.html'),
'e09dc27':(['سجل التأسيس والشؤون القانونية','Establishment and legal affairs register','Register oprichting en juridische zaken'],'legal-affairs.html')
}
review={
'4b0ca49':(['المرحلة 14 — إثراء الشبكة وتدقيق المصادر','Stage 14 — Network enrichment and source review','Fase 14 — Netwerkverrijking en broncontrole'],'knowledge-graph.html'),
'747e1c6':(['المرحلة 13 — شبكة العلاقات المعرفية','Stage 13 — Knowledge connections','Fase 13 — Kennisverbindingen'],'knowledge-graph.html'),
'3df4170':(['المرحلة 12 — مختبر القيم والتطبيق','Stage 12 — Values in practice','Fase 12 — Waarden in de praktijk'],'values.html'),
'709630c':(['المرحلة 11 — دورة التحسين الثانية','Stage 11 — Second improvement cycle','Fase 11 — Tweede verbetercyclus'],'kaizen-observatory.html'),
'b5ce68a':(['معاينة شجرة التنقّل','Navigation tree review','Voorbeeld navigatieboom'],'research.html'),
'26c26ec':(['معاينة الشؤون القانونية','Legal affairs review','Voorbeeld juridische zaken'],'legal-affairs.html'),
'3801d7a':(['تنظيم الرموز وعناصر الواجهة','Symbol and interface refinements','Verfijning symbolen en interface'],'home.html'),
'a2801f9':(['المرحلة 1 — مستكشف المعرفة','Stage 1 — Knowledge Explorer','Fase 1 — Kennisverkenner'],'knowledge-explorer.html'),
'03467ee':(['المرحلة 2 — سجل جودة الأبحاث','Stage 2 — Research Quality Register','Fase 2 — Register onderzoekskwaliteit'],'research-quality.html'),
'8c47c45':(['المرحلة 3 — الأداء وإمكانية الوصول','Stage 3 — Performance and accessibility','Fase 3 — Prestaties en toegankelijkheid'],'home.html'),
'e3b130c':(['المرحلة 4 — الأطالس الزمنية والجغرافية','Stage 4 — Timeline and world atlas','Fase 4 — Tijd- en wereldatlas'],'world-knowledge-atlas.html'),
'f00571b':(['المرحلتان 5 و6 — الأكاديمية والمشاركة','Stages 5 and 6 — Academy and participation','Fasen 5 en 6 — Academie en deelname'],'participate.html'),
'e9fe7c1':(['المرحلة 10 — دورة التحسين الأولى','Stage 10 — First improvement cycle','Fase 10 — Eerste verbetercyclus'],'kaizen-observatory.html'),
'619605c':(['المرحلة 9 — مرصد التحسين المستمر','Stage 9 — Kaizen Observatory','Fase 9 — Kaizen-verbeterobservatorium'],'kaizen-observatory.html'),
'03110d2':(['المرحلة 8 — الذاكرة المؤسسية','Stage 8 — Institutional memory','Fase 8 — Institutioneel geheugen'],'institutional-memory.html'),
'8fbab76':(['المرحلة 7 — منصة أدوات المعرفة','Stage 7 — Knowledge Workbench','Fase 7 — Kenniswerkplaats'],'knowledge-workbench.html')
}
pulse_nl=['Neuraal netwerk van levend geheugen','Uitgebreide radiobibliotheek en weekprogramma','Waarborgen voor audiorechten','Radio en kalender gekoppeld','Seizoen van licht · december 2026','Getallenatlas · 19 en 606','Universele symbooltaal SLS · v0.4-pilot','Vergelijkende toetsingsstandaard voor hypothesen','Vergelijkend onderzoek Grote Kerk Breda','Filosofie en buitenaards leven','Uitgebreide levende waarden','Grondslagen van levende waarden','Praxis-atlas','Onderzoek lezen en veldlab','Oplossingen- en simulatielab','Observatorium menselijke systemen','Lab menselijke systemen · grondslag','Ondergrondse wereldatlas']
if OUT.exists() and not a.refresh:
 anchors=json.loads(OUT.read_text())['anchors']
else:
 anchors={'official':decode(git(R,'rev-parse','HEAD')).strip(),'review':decode(git(a.review_repo,'rev-parse','HEAD')).strip()}
history={p:[] for p in eligible};release=[]
def stream(repo,anchor,scope,prefix,labels):
 commits=[line.split('|',1) for line in decode(git(repo,'log','--first-parent','--reverse','--format=%H|%cI',anchor)).splitlines()]
 tables=[];blobs=set()
 for h,stamp in commits:
  tree={}
  for line in git(repo,'ls-tree','-r','-z',h,prefix or '.').split(b'\0'):
   if not line:continue
   info,path=line.split(b'\t',1);p=decode(path)
   if prefix and not p.startswith(prefix):continue
   p=p[len(prefix):]
   if p not in eligible:continue
   oid=decode(info).split()[2];tree[p]=oid;blobs.add(oid)
  tables.append(tree)
 # Batch object read by object ID — do not expose original text.
 ids=sorted(blobs);raw=git_batch(repo,ids);fp={oid:fingerprint(raw[oid]) for oid in ids}
 previous={}
 for i,((h,stamp),tree) in enumerate(zip(commits,tables)):
  changed=0
  for p in eligible:
   old,new=previous.get(p),tree.get(p)
   if old==new:continue
   if new:
    file,static=fp[new]
    kind='baseline' if i==0 else 'added' if not old else 'static-text' if fp[old][1]!=static else 'source-only'
    history[p].append({'scope':scope,'commit':h,'time':stamp,'kind':kind,'sha256':file,'static_sha256':static})
   elif old:history[p].append({'scope':scope,'commit':h,'time':stamp,'kind':'removed','sha256':None,'static_sha256':None})
   if i>0:changed+=1
  label,route=labels.get(h[:7],(['تعديل موثّق في المصدر','Recorded source revision','Vastgelegde bronwijziging'],'research.html'))
  release.append({'scope':scope,'commit':h,'time':stamp,'title':label,'href':route,'changed_records':None if i==0 else changed,'baseline':i==0})
  previous=tree
def git_batch(repo,ids):
 if not ids:return {}
 result=subprocess.run(['git','-C',str(repo),'cat-file','--batch'],input=('\n'.join(ids)+'\n').encode(),stdout=subprocess.PIPE,check=True).stdout
 out={};pos=0
 for oid in ids:
  end=result.index(b'\n',pos);hdr=result[pos:end].split();assert decode(hdr[0])==oid and hdr[1]==b'blob'
  size=int(hdr[2]);pos=end+1;out[oid]=result[pos:pos+size];pos+=size+1
 return out
stream(R,anchors['official'],'official','',official)
stream(a.review_repo,anchors['review'],'review','dist/',review)
for i,x in enumerate(z for z in js('data/pulse-feed.json')['items'] if z.get('type')=='update' and z.get('commit')):
 if x['url'] not in {'memory.html','radio.html','research.html','sls-system.html','values.html','praxis.html','human-systems-simulation.html','human-systems-observatory.html','human-systems-lab.html'}:continue
 if not re.fullmatch('[a-f0-9]{40}',x['commit']):continue
 release.append({'scope':'pulse','commit':x['commit'],'time':x['time'],'title':[x['title'],x['title_en'],pulse_nl[i] if i<len(pulse_nl) else x['title_en']],'href':x['url'],'changed_records':None,'baseline':False})
records=[]
for r in catalog:
 p=r['href'];f,s=fingerprint((R/p).read_bytes());events=history[p]
 latest=next((x for x in reversed(events) if x['scope']=='review'),None)
 records.append({'href':p,'title':r['title'],'labels':r['labels'],'lki':r['lki'],'quality':r['quality'],'domains':r['domains'],'current_sha256':f,'current_static_sha256':s,'current_differs':not latest or latest['sha256']!=f,'events':events})
# chronological order by actual offset, no invented dates for current draft
from datetime import datetime
release.sort(key=lambda x:datetime.fromisoformat(x['time'].replace('Z','+00:00')),reverse=True)
payload={'schema':'luxdot.institutional-memory.v1','anchors':anchors,'releases':release,'records':records}
text=json.dumps(payload,ensure_ascii=False,separators=(',',':'))+'\n'
if a.check:
 if not OUT.exists() or OUT.read_text()!=text:raise SystemExit('Institutional memory index stale')
else:OUT.write_text(text)
print(f"Institutional memory: {len(records)} current public records, {sum(len(r['events']) for r in records)} observed file events; {len(release)} source milestones; {sum(any(e['kind'] not in ('baseline',) for e in r['events']) for r in records)} records changed within history.")
