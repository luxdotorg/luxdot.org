"""QA for the ten extended foundation studies and their unchanged eleven-book shelf."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
from collections import Counter
import json,re
root=Path(__file__).resolve().parents[1]
data=json.loads((root/"data/foundation-book-studies.json").read_text())
assert len(data)==10 and len({b["slug"] for b in data})==10
assert sum(b["access"]=="gutenberg" for b in data)==5
for b in data:
 assert len(b["summary"])==3 and len(b["ideas"])==4 and len(b["sources"])>=1 and len(b["links"])==3
 assert all(len(p)==2 and all(p) for p in b["summary"])
 assert all(len(x)==4 and all(x) for x in b["ideas"])
 assert b["cover"].startswith("https://") and b["coverSource"].startswith("https://")
 assert any(x[2]==b["coverSource"] for x in b["sources"])
 assert all(x[2].startswith("https://") for x in b["sources"])
 class P(HTMLParser):
  def __init__(self):super().__init__();self.ids=[];self.href=[];self.scripts=[];self.imgs=[]
  def handle_starttag(self,tag,attrs):
   a=dict(attrs)
   if "id" in a:self.ids.append(a["id"])
   if tag=="a" and "href" in a:self.href.append(a["href"])
   if tag=="script" and "src" in a:self.scripts.append(a["src"])
   if tag=="img":self.imgs.append(a)
 page=root/(b["slug"]+"-reader.html");s=page.read_text();p=P();p.feed(s)
 assert not [k for k,v in Counter(p.ids).items() if v>1],page
 assert set(["author","summary","ideas","critical","practice","related","sources"])<=set(p.ids),page
 assert any("luxdot-foundation-study.js" in x for x in p.scripts),page
 assert p.imgs and p.imgs[0].get("alt"),page
 assert all(x[2] in p.href for x in b["sources"]),page
 assert 'data-bs-lang="ar"' in s and 'data-bs-lang="en"' in s,page
main=(root/"library.html").read_text()
shelf=main[main.index('id="human-foundation-shelf"'):main.index('id="lx-blank-book-dialog"')]
assert len(re.findall(r'class="human-book(?: blank)?"',shelf))==11
assert 'data-blank-book' in shelf
for b in data:assert b['slug']+'-reader.html' in shelf
print("10 foundation studies × 3 overview sections and 4 key ideas, 5 full-text sources, source-linked visuals, 10 reader routes and blank book: passed")
