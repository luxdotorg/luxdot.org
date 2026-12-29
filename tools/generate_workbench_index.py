"""Small public-only workbench catalog from existing records. No novel claims or private data."""
from pathlib import Path
import json,re,sys
from collections import defaultdict
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
idx={r['href']:r for r in read('search-index.json')}
quality=read('data/research-quality.json')['records']
atlas=defaultdict(list)
for r in read('data/knowledge-atlas.json')['records']:atlas[r['href']].append({k:r.get(k) for k in ['id','title','date','place','status','precision'] }|{'mapped':r['coords'] is not None})
curated=set('knowledge-explorer.html research-quality.html knowledge-timeline.html world-knowledge-atlas.html academy.html cos.html sls-system.html sls-spectrum.html luxicon.html human-systems-simulation.html common-ground.html luxdot-method.html library.html philosophy-atlas.html music-galaxy.html science-galaxy.html history-galaxy.html human-writing-geometry-atlas.html civilization-transformers-atlas.html prewriting-history.html numerical-atlas.html knowledge-laws-galaxy.html'.split())
# Workbench covers research-quality catalog, atlas-linked pages and chosen educational tools.
# Exclude personal/family, care case, witness and administrative pages even if they have a general public index entry.
exclude=re.compile(r'(^|/)(?:admin|private|internal)(?:/|[-.]|$)|(?:vault|preview|report-verify|memory-submit|player-shell|stone-review|harm-dashboard|ruqayya|alhajj|rafi|family|witness|circle-of-care|care-25km|support\.html|legal-affairs|participate|complaint|personal|police|shaam-|chaam-sacred|west-brabant-family|van-velthoven|withagen)',re.I)
selected={p for p in (set(quality)|set(atlas)|curated) if p in idx and not exclude.search(p)}
records=[]
for p in sorted(selected):
    r=idx[p];q=quality.get(p)
    item={'href':p,'title':r['title'],'labels':r['labels'],'lki':r['lki'],'domains':r['domains'],'status':r['status'],'quality':{'stage':q['stage'],'links':q['listed_links'],'claims':len(q['claims']),'reviewed_on':q['reviewed_on']} if q else None,'atlas':atlas.get(p,[]),'related':[{'href':e['href'],'kind':e['kind']} for e in r['related'] if e['href'] in selected]}
    records.append(item)
payload={'schema':'luxdot.workbench.v1','records':records}
text=json.dumps(payload,ensure_ascii=False,separators=(',',':'))+'\n'
path=R/'data/workbench-index.json'
if '--check' in sys.argv:
    if not path.exists() or path.read_text()!=text:raise SystemExit('Workbench index must be regenerated')
else:path.write_text(text)
print(f'Workbench catalog: {len(records)} research/atlas/education records; {sum(r["quality"] is not None for r in records)} with quality-register metadata; {sum(bool(r["atlas"]) for r in records)} atlas-linked pages; personal/administrative routes excluded.')
