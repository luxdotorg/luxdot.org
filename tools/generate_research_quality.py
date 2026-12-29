"""Deterministic audit of public research records. Never awards confidence or verifies claims automatically."""
import json,re,sys
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,urlunsplit,unquote
from collections import Counter
ROOT=Path(__file__).resolve().parents[1]
def read(p):return json.loads((ROOT/p).read_text(encoding='utf-8'))
def url(raw):
    try:
        p=urlsplit(raw)
        if p.scheme not in ('http','https') or not p.hostname or p.username or p.password:return None
        if p.hostname.lower() in ('luxdot.org','www.luxdot.org','localhost','127.0.0.1'):return None
        return urlunsplit((p.scheme,p.netloc,p.path or '/',p.query,p.fragment))
    except (ValueError,TypeError):return None
class Page(HTMLParser):
    def __init__(self):super().__init__(convert_charrefs=True);self.links={};self.active=None;self.noindex=False
    def handle_starttag(self,t,attrs):
        a=dict(attrs)
        if t=='meta' and a.get('name','').lower()=='robots' and 'noindex' in a.get('content','').lower():self.noindex=True
        if t=='a' and (u:=url(a.get('href',''))):self.active=[u,'']
    def handle_data(self,d):
        if self.active:self.active[1]+=d
    def handle_endtag(self,t):
        if t=='a' and self.active:
            u,label=self.active;self.links[u]=re.sub(r'\s+',' ',label).strip()[:180];self.active=None
manifest=read('research-manifest.json');inv=read('source-inventory.json');manual=read('data/research-reviewed-claims.json')
labels={r['href']:r.get('labels',[]) for r in read('search-index.json')}
records={}; redirects={'research/global-savior-atlas.html':'savior-atlas.html','research/shaam-breda.html':'shaam-breda.html','sacred-25km-atlas.html':'sacred-120km-network.html'}
for original,m in sorted(manifest.items()):
    p=redirects.get(original,original)
    if original!=p and p in manifest:continue # alias, not a second research dossier
    target=ROOT/p
    if not target.is_file() or re.search(r'(?:^|/)(?:private|admin)(?:/|[-.]|$)|vault|preview\.html',p,re.I):continue
    page=Page();page.feed(target.read_text(encoding='utf-8'))
    if page.noindex:continue
    sources={u:{'url':u,'label':label,'origin':'page','review':'unverified'} for u,label in page.links.items()}
    for item in inv.get(p,[]) + (inv.get(original,[]) if original!=p else []):
        if not isinstance(item,dict) or not (u:=url(item.get('url',''))):continue
        row=sources.setdefault(u,{'url':u,'label':'','origin':'inventory-only','review':'unverified'})
        if item.get('label') and not row['label']:row['label']=item['label']
        if item.get('class_suggestion'):row['suggestion']=item['class_suggestion']
    manual_record=manual['records'].get(p,{})
    claims=manual_record.get('claims',[])
    for claim in claims:
        for cited in claim['sources']:
            u=url(cited['url'])
            if not u:raise ValueError('Invalid reviewed source')
            row=sources.setdefault(u,{'url':u,'label':cited['title'],'origin':'review-added'})
            row.update({'review':'checked-for-scoped-claim','class':cited['class'],'label':cited['title']})
    old=m.get('review_status') or 'not-reviewed';conf=m.get('confidence') or 'not-assigned'
    listed=len(sources);onpage=len(page.links)
    flags=[]
    if not onpage:flags.append('no-external-link-in-html')
    if not listed:flags.append('no-listed-external-link')
    if old=='not-reviewed':flags.append('legacy-not-reviewed')
    if conf=='not-assigned':flags.append('confidence-unassigned')
    if claims:stage='scoped-review'
    elif old=='not-reviewed':stage='awaiting-review'
    else:stage='existing-record'
    records[p]={'path':p,'manifest_path':original,'title':m.get('title',p),'lki':m.get('lki'),'labels':labels.get(p,[]),'legacy_status':old,'legacy_confidence':conf,'stage':stage,'page_links':onpage,'listed_links':listed,'flags':flags,'sources':list(sources.values()),'claims':claims,'reviewed_on':manual_record.get('checked_on',manual['checked_on']) if claims else None}
missing=set(manual['records'])-set(records)
if missing:raise ValueError(str(missing))
stats={'manifest_records':len(manifest),'records':len(records),'duplicate_redirect_aliases':sum(p in manifest for p in redirects.values()),'awaiting_review':sum(r['stage']=='awaiting-review' for r in records.values()),'legacy_not_reviewed':sum(r['legacy_status']=='not-reviewed' for r in records.values()),'no_listed_links':sum(not r['listed_links'] for r in records.values()),'no_html_links':sum(not r['page_links'] for r in records.values()),'unassigned_confidence':sum(r['legacy_confidence']=='not-assigned' for r in records.values()),'scoped_reviews':sum(bool(r['claims']) for r in records.values()),'reviewed_claims':sum(len(r['claims']) for r in records.values()),'listed_links':sum(r['listed_links'] for r in records.values())}
payload={'schema':'luxdot.research-quality.v1','stats':stats,'records':records}
files={'data/research-quality.json':json.dumps(payload,ensure_ascii=False,separators=(',',':'))+'\n','research-quality-routes.js':'/* Generated public research routes; load the review UI only where relevant. */\n(()=>{const paths=new Set('+json.dumps(list(records),ensure_ascii=False,separators=(',',':'))+');let p=decodeURIComponent(location.pathname).replace(/^\\//,"");if(!p.endsWith(".html"))p+=".html";if(!paths.has(p)&&p!=="research-quality.html")return;const d=document;if(d.querySelector("script[data-rq-ui]"))return;const l=d.createElement("link");l.rel="stylesheet";l.href="/research-quality.css?v=1";d.head.append(l);const s=d.createElement("script");s.src="/research-quality.js?v=cycle10";s.defer=true;s.dataset.rqUi="1";d.head.append(s)})();\n'}
for p,s in files.items():
    f=ROOT/p
    if '--check' in sys.argv:
        if not f.exists() or f.read_text(encoding='utf-8')!=s:raise SystemExit('Stale '+p)
    else:f.write_text(s,encoding='utf-8')
print(json.dumps(stats))
