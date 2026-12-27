from pathlib import Path
import json
from html.parser import HTMLParser
ROOT=Path(__file__).resolve().parents[1]
M=json.loads((ROOT/'data/music-catalogue.json').read_text(encoding='utf-8'))
clips={x['id']:x for x in M['originalExamples']+M['historicalScores']}
assert len(clips)==11
for clip in clips.values():
 p=ROOT/clip['file'];assert p.is_file() and p.stat().st_size>10000
assert {r['category'] for r in M['entries']}=={'instruments','musicians','schools','genres'}
assert all(r['clip'] is None or r['clip'] in clips for r in M['entries'])
assert all(any(r['category']==k and r['clip'] for r in M['entries']) for k in ('instruments','musicians','schools','genres'))
class Check(HTMLParser):
 def __init__(self):super().__init__();self.audios=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='audio':
   assert 'controls' in a and 'autoplay' not in a and a.get('preload')=='none'
   assert (ROOT/a['src'].lstrip('/')).is_file();self.audios.append(a['src'])
p=Check();p.feed((ROOT/'music-catalogue.html').read_text(encoding='utf-8'));assert len(p.audios)==sum(r['clip'] is not None for r in M['entries'])
assert 'href="music-catalogue.html"' in (ROOT/'music-galaxy.html').read_text(encoding='utf-8')
print('PASS: 4 categories,',len(M['entries']),'records,',len(clips),'audio assets,',len(p.audios),'manual players')
