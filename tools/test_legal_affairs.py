from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import json
ROOT=Path(__file__).resolve().parents[1]
class Page(HTMLParser):
    def __init__(self,path):
        super().__init__();self.ids=set();self.links=[];self.labels=[];self.feed(path.read_text())
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:self.ids.add(a['id'])
        if 'data-lx2-label' in a:
            v=json.loads(a['data-lx2-label'])
            assert len(v)==3 and all(isinstance(s,str) and s.strip() for s in v),v
            self.labels.append(v)
        if tag=='a' and 'href' in a:self.links.append(a['href'])
        if tag=='img':assert (ROOT/a['src'].lstrip('/')).is_file()
p=Page(ROOT/'legal-affairs.html')
sections={'registration','governance','statutes','rights','compliance','finance','documents'}
assert sections<=p.ids and len(p.labels)>55
for h in p.links:
    u=urlsplit(h)
    if u.scheme or u.netloc:continue
    dest=ROOT/(u.path or 'legal-affairs.html')
    assert dest.is_file(),h
    if u.fragment:assert u.fragment in (p.ids if dest.name=='legal-affairs.html' else Page(dest).ids),h
assert 'legal-affairs.html' in Page(ROOT/'about-luxdot.html').links
tree=json.loads((ROOT/'data/navigation-tree.json').read_text())
nodes=tree['nodes']
if isinstance(nodes,dict):nodes=list(nodes.values())
for id in sections:assert any(n.get('href')=='/legal-affairs.html#'+id and all(n.get('labels',[])) for n in nodes),id
print('Legal affairs: trilingual cartouche, 7 route sections, document links, translations and tree nodes passed.')
