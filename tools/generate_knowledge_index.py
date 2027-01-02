"""Generate deterministic public search index from current navigation, SLS and research metadata."""
import json,re,sys
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
from collections import defaultdict
ROOT=Path(__file__).resolve().parents[1]
def read(p):return json.loads((ROOT/p).read_text(encoding='utf-8'))
def compact(s):return re.sub(r'\s+',' ',s).strip()
def jsconst(s,name):
    return json.JSONDecoder().raw_decode(s.split('const '+name+'=',1)[1])[0]
def path(url):return unquote(urlsplit(url or '').path.lstrip('/'))
def public(p):return p.endswith('.html') and not re.search(r'(^|/)(?:admin|private|internal)(?:/|[-.]|$)|(?:vault|preview|report-verify|memory-submit|player-shell|PAGE_TEMPLATE|stone-review|harm-dashboard|ruqayya-green-journey)',p,re.I)
editorial=read('data/content-locales/index.json')['strings']
class Page(HTMLParser):
    def __init__(self,p):
        super().__init__(convert_charrefs=True); self.stack=[];self.title=[];self.headings=[];self.body=[];self.trans=[];self.title_trans=[];self.desc='';self.noindex=False
        self.feed(p.read_text(encoding='utf-8'))
    def handle_starttag(self,t,attrs):
        a=dict(attrs)
        if t=='meta':
            if a.get('name','').lower()=='description':self.desc=a.get('content','')
            if a.get('name','').lower()=='robots' and 'noindex' in a.get('content','').lower():self.noindex=True
        if t not in ('area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'):
            self.stack.append(t)
        if 'h1' in self.stack and 'main' in self.stack and a.get('data-lux-content-key','').startswith(('au.','gi-atlas.')):
            vals=editorial.get(a['data-lux-content-key'],{}).get('translations',{})
            self.title_trans.extend(v for k,v in vals.items() if k!='ar' and isinstance(v,str) and (t=='h1' or v not in self.title_trans))
        if t in ('h1','h2','h3','p','a','span') and a.get('data-lx2-label') and 'main' in self.stack:
            try:
                labels=json.loads(a['data-lx2-label'])
                if isinstance(labels,list):self.trans.extend(x for x in labels[:3] if isinstance(x,str))
            except ValueError:pass
    def handle_endtag(self,t):
        if t in self.stack:
            i=len(self.stack)-1-self.stack[::-1].index(t);del self.stack[i:]
    def handle_data(self,d):
        if 'title' in self.stack:self.title.append(d)
        if any(x in self.stack for x in ('script','style','template','noscript','nav','footer','form')):return
        if any(x in self.stack for x in ('h1','h2','h3')):self.headings.append(d)
        if 'main' in self.stack and any(x in self.stack for x in ('p','li','h1','h2','h3','summary','dt','dd','blockquote')):self.body.append(d)
nav=read('data/navigation-tree.json')['nodes']; nodes={n['id']:n for n in nav}
sls=(ROOT/'luxdot-sls-spectrum.js').read_text(encoding='utf-8')
domains=jsconst(sls,'domains'); catalog={r[0]:r for r in jsconst(sls,'catalog')}; lki=jsconst(sls,'LKI_DATA')['assignments']; manifest=read('research-manifest.json')
navpages={}
for n in nav:
    url=n.get('href') or '';p=path(url)
    if n.get('canonical') and url and not urlsplit(url).fragment and not urlsplit(url).query and public(p) and (ROOT/p).is_file():navpages[p]=n
records={};localized_titles={}
for p,n in sorted(navpages.items()):
    x=Page(ROOT/p)
    if x.noindex:continue
    c=catalog.get(p); m=manifest.get(p,{})
    labels=(n.get('labels',[])+['','',''])[:3]
    if c:labels[0]=c[1] or labels[0];labels[1]=c[2] or labels[1]
    title=compact(' '.join(x.title)) or next((v for v in labels if v),p)
    headings=compact(' · '.join(v for v in map(compact,x.headings) if v))[:1100]
    # Do not index bank coordinates or form submissions; index support headings only.
    body='' if p=='support.html' else compact(' '.join(x.body+x.trans))[:2500]
    if x.title_trans:localized_titles[p]=compact(' · '.join(x.title_trans))
    # Explicit page titles/labels, no inferred translation or fabricated confidence.
    records[p]={'href':p,'title':title,'labels':labels,'headings':headings,'text':compact(localized_titles.get(p,'')+' '+x.desc+' '+body),'domains':c[3] if c else [],'status':c[4] if c else None,'lki':lki.get(p) or m.get('lki'),'confidence':m.get('confidence'),'review':m.get('review_status'),'related':[]}
def add(p,q,kind):
    if p==q or p not in records or q not in records:return
    if not any(r['href']==q and r['kind']==kind for r in records[p]['related']):records[p]['related'].append({'href':q,'kind':kind})
for p,m in manifest.items():
    for r in m.get('related',[]):
        q=path(r.get('id',''));add(p,q,'research');add(q,p,'research')
for p,n in navpages.items():
    par=nodes.get(n.get('parent'),{}); q=path(par.get('href',''));add(p,q,'parent');add(q,p,'child')
for p,r in records.items(): r['related'].sort(key=lambda x:({'research':0,'parent':1,'child':2}[x['kind']],x['href']))
out=list(records.values())
meta={'domains':[{'id':d[0],'color':d[1],'labels':d[2:5]} for d in domains],'statuses':[{'id':s[0],'labels':s[1:4]} for s in jsconst(sls,'statuses')],'count':len(out),'classified':sum(bool(x['domains']) for x in out),'connections':sum(len(x['related']) for x in out)}
# Keep the global header lookup lightweight; complete text and relations remain in the full index.
quick=[{k:r[k] for k in ('href','title','labels','lki')}|{'headings':r['headings'][:260],'text':r['text'][:max(320,len(localized_titles.get(r['href'],'')))]} for r in out]
files={'search-index.json':out,'data/knowledge-spectrum.json':meta,'data/quick-search-index.json':quick}
for p,v in files.items():
    s=json.dumps(v,ensure_ascii=False,separators=(',',':'))+'\n'
    f=ROOT/p
    if '--check' in sys.argv:
        if not f.exists() or f.read_text(encoding='utf-8')!=s:raise SystemExit('Stale '+p+'; run python tools/generate_knowledge_index.py')
    else:f.write_text(s,encoding='utf-8')
print(meta['count'],'public pages;',meta['classified'],'SLS classified;',meta['connections'],'directed relationship entries.')
