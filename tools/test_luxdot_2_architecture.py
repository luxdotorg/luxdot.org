from pathlib import Path
from html.parser import HTMLParser
import json
from collections import Counter
ROOT=Path(__file__).resolve().parents[1]
def read(path):return (ROOT/path).read_text(encoding="utf-8")
def data(path):return json.loads(read(path))
class Check(HTMLParser):
 def __init__(self):super().__init__();self.cards=0
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='a' and 'lx2-card' in a.get('class','').split():self.cards+=1
def check_cards(file,n):
 p=Check();p.feed(read(file));assert p.cards==n,(file,p.cards,n)
check_cards('home.html',14)
check_cards('index.html',1)
check_cards('science-galaxy.html',22)
check_cards('galaxies.html',8)
check_cards('music-galaxy.html',10)
for file in ('galaxies.html','audiovisual.html','audio-library.html','radio.html'):
 assert 'href="music-galaxy.html"' in read(file),file
check_cards('knowledge-laws-galaxy.html',8)
check_cards('linguistics-galaxy.html',18)
nav=data('data/luxdot-2-navigation.json')
for group in nav.values():
 for g in group:
  for i in g['items']:
   assert len(i['name'])==3
   route=i['url'].split('#')[0]
   assert not route or (ROOT/route).is_file(),route
manifest=data('research-manifest.json');cl=data('data/luxdot-2-clusters.json')
assert len(cl['clusters'])==12
assert set(manifest)=={r['id'] for r in cl['records']}
assert len(manifest)==len(cl['records'])
for r in cl['records']:
 assert r['lki']==manifest[r['id']].get('lki','')
 assert r['legacyCluster']==manifest[r['id']].get('cluster','')
people=data('data/luxdot-2-people.json')
assert len(people['philosophy'])==96
assert len(people['civilization'])>=200
for xs in people.values():
 for x in xs:
  if x.get('profile'):assert (ROOT/x['profile']).is_file()
  if 'photo' in x:
   ph=x['photo'];assert ph['source'].startswith('https://commons.wikimedia.org/wiki/File:') and ph['license'] and ph['image'].startswith('https://')
print('PASS: 14 home cards; landing pet; 22 science; 8 knowledge; 18 linguistics; 12 clusters /',len(manifest),'records; people counts',[(k,len(v),sum('photo' in x for x in v)) for k,v in people.items()])

import runpy
runpy.run_path(str(ROOT/'tools/test_music_catalogue.py'))
