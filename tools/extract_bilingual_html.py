"""Read only existing, static public translation labels/panels; never infer translations."""
import json,re,subprocess
from lxml import html
rows=[]
langs=set('ar nl de fr es tr uk pl he fa hi id zh pt sw ku jv'.split())
tags=set('h1 h2 h3 h4 h5 h6 p li dt dd th td label button a summary legend figcaption span strong b small option'.split())
attrs=['data-locale','data-bs-lang','data-lx14-lang','data-lx15-lang','data-lx16-lang','data-lx17-lang','data-ca-lang','data-canonical']
def txt(e):
 return ' '.join(' '.join(e.itertext()).split())
def safe(e):
 return not any(x.tag in ('script','style','svg','form','textarea','input','code','pre') or 'data-lux-private' in x.attrib or 'data-lux-original' in x.attrib for x in [e,*e.iterancestors()])
def match(a,b,l):
 if a.tag!=b.tag or not safe(a) or not safe(b): return
 ac=[x for x in a if isinstance(x.tag,str)];bc=[x for x in b if isinstance(x.tag,str)]
 if a.tag in tags and not any(x.tag in tags-{'span','strong','b','small'} for x in a.iterdescendants()) and not any(x.tag in tags-{'span','strong','b','small'} for x in b.iterdescendants()):
  s,t=txt(a),txt(b)
  if s and t: rows.append([l,s,t])
 if len(ac)==len(bc) and all(x.tag==y.tag for x,y in zip(ac,bc)):
  for x,y in zip(ac,bc): match(x,y,l)
for f in subprocess.check_output(['git','ls-files','-z','*.html']).decode().split('\0'):
 if not f or re.search(r'(^|/)(admin|guardian|account|login|harm|witness)(-|/|\.)',f): continue
 try: doc=html.parse(f)
 except Exception: continue
 for e in doc.xpath('//*[@data-lx2-label]'):
  try:
   a,b,c=json.loads(e.get('data-lx2-label'))
   rows.extend([['ar',a,b],['nl',c,b]])
  except Exception: pass
 for at in attrs:
  for parent in doc.xpath('//*[@'+at+']/parent::*'):
   group={}
   for e in parent:
    if isinstance(e.tag,str) and e.get(at) in langs|{'en'}: group.setdefault(e.get(at),[]).append(e)
   en=group.get('en',[])
   if not en: continue
   for l,aa in group.items():
    if l!='en' and len(aa)==len(en):
     for a,b in zip(aa,en): match(a,b,l)
print(json.dumps(rows,ensure_ascii=False))
