"""Public, deterministic semantic network. Relationship existence is not evidential validity."""
from pathlib import Path
from itertools import combinations
from collections import defaultdict, Counter
from urllib.parse import urlsplit, unquote
import json,re,sys
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
w=read('data/workbench-index.json')['records']; q=read('data/research-quality.json')['records']; m=read('research-manifest.json')
nodes={r['href']:{k:r[k] for k in ('href','title','labels','lki','domains','quality')} for r in w}
for p,n in nodes.items():
    if m.get(p,{}).get('legacy_lki'):n['legacy_lki']=m[p]['legacy_lki']
# Only workbench-approved public routes. Legacy codes stay as recorded, not silently renumbered.
edges={}
def get(a,b):
    if a==b or a not in nodes or b not in nodes:return None
    x,y=sorted((a,b));return edges.setdefault((x,y),{'a':x,'b':y,'editorial':[],'navigation':[],'sources':[],'questions':[]})
def path(raw):return unquote(urlsplit(raw or '').path.lstrip('/'))
for p,v in m.items():
    if p not in nodes:continue
    for e in v.get('related',[]):
        to=path(e.get('id'));record=get(p,to)
        if record is None:continue
        rel=e.get('relationship') or 'unspecified'
        obj={'from':p,'to':to,'relationship':rel}
        if obj not in record['editorial']:record['editorial'].append(obj)
for r in w:
    for e in r['related']:
        if e['kind'] not in ('parent','child'):continue
        a,b=(r['href'],e['href']) if e['kind']=='child' else (e['href'],r['href'])
        edge=get(a,b)
        if edge is not None and {'parent':a,'child':b} not in edge['navigation']:
            edge['navigation'].append({'parent':a,'child':b})
sources=defaultdict(dict)
for p,v in q.items():
    if p not in nodes:continue
    for s in v['sources']:
        url=s['url']; u=urlsplit(url)
        # Exclude home pages, general bibliographic indexes, and license/attribution links.
        if not u.path.strip('/') or re.search(r'creativecommons\.org|/licenses?/|/copyright|/terms-of-use|/terms-of-service|/privacy-policy',url,re.I):continue
        sources[url][p]={'label':s.get('label') or url,'review':s['review'],'origin':s['origin']}
for url,rows in sorted(sources.items()):
    for a,b in combinations(sorted(rows),2):
        edge=get(a,b)
        edge['sources'].append({'url':url,'label':rows[a]['label'] if rows[a]['label']!=url else rows[b]['label'],'a_review':rows[a]['review'],'b_review':rows[b]['review'],'a_origin':rows[a]['origin'],'b_origin':rows[b]['origin']})
bridges=read('data/semantic-bridges.json')['bridges']
for b in bridges:
    edge=get(b['a'],b['b'])
    if edge is None:raise ValueError('Invalid question endpoints: '+str(b))
    if len(b['question'])!=3 or len(b['method'])!=3:raise ValueError('Incomplete translations')
    edge['questions'].append({k:b[k] for k in ['question','method','cycle','record','kind'] if k in b})
for e in edges.values():
    e['editorial'].sort(key=lambda x:(x['from'],x['to'],x['relationship']))
    e['navigation'].sort(key=lambda x:(x['parent'],x['child']))
    e['sources'].sort(key=lambda x:x['url'])
    e['domains']=sorted(set(nodes[e['a']]['domains'])&set(nodes[e['b']]['domains']))
    e['kinds']=[k for k in ['sources','editorial','questions','navigation'] if e[k]]
edges=list(edges.values());edges.sort(key=lambda e:(e['a'],e['b']))
# Count each pair once, even if several traceable reasons exist.
stats={'nodes':len(nodes),'pairs':len(edges),'sources':sum(bool(e['sources']) for e in edges),'source_urls':len({s['url'] for e in edges for s in e['sources']}),'editorial':sum(bool(e['editorial']) for e in edges),'questions':sum(len(e['questions']) for e in edges),'navigation':sum(bool(e['navigation']) for e in edges),'both_scoped':sum(any(s['a_review']==s['b_review']=='checked-for-scoped-claim' for s in e['sources']) for e in edges),'isolated':len(set(nodes)-{e[k] for e in edges for k in ['a','b']})}
enrichment=[b for b in bridges if b.get('cycle')==14]
stats.update(enriched_records=len(enrichment),enriched_research=sum(b['kind']=='research-question' for b in enrichment),enriched_learning=sum(b['kind']=='learning-route' for b in enrichment),enrichment_new_scoped=sum(q.get(b['record'],{}).get('review_cycle')==14 for b in enrichment))
out={'schema':'luxdot.semantic-network.v1','stats':stats,'nodes':list(nodes.values()),'edges':edges,'domains':read('data/knowledge-spectrum.json')['domains']}
raw=json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n'
f=R/'data/semantic-network.json'
if '--check' in sys.argv:
    if not f.exists() or f.read_text()!=raw:raise SystemExit('Stale semantic network')
else:f.write_text(raw)
print('Semantic network:',json.dumps(stats))
