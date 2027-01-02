"""Deterministic audit of public research records. Never awards confidence or verifies claims automatically."""
import json,re,sys,ast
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
        if t=='a' and (u:=url(a.get('href',''))):
            # Cartographic licence attribution is interface metadata, not research evidence.
            if a.get('data-research-exclude')=='map-attribution' and u=='https://www.openstreetmap.org/copyright':return
            self.active={'url':u,'label':'','outside':'','parts':[],'leaf':None,'canonical':a.get('data-lux-canonical-source-label')}
        if self.active and t=='span' and a.get('data-lux-content-key') and a.get('lang') in ('ar','en') and 'hsl-'+a['lang'] in a.get('class','').split():
            part=[a['data-lux-content-key'],a['lang'],'']
            self.active['parts'].append(part);self.active['leaf']=part
    def handle_data(self,d):
        if self.active:
            self.active['label']+=d
            if self.active['leaf'] is not None:self.active['leaf'][2]+=d
            else:self.active['outside']+=d
    def handle_endtag(self,t):
        if self.active and t=='span':self.active['leaf']=None
        if t=='a' and self.active:
            a=self.active; label=a['label']; parts=a['parts']
            # An explicitly keyed AR/EN label is presentation, not new evidence.
            # Preserve the explicit canonical source label and evidence fingerprint.
            if a['canonical'] in ('ar','en') and not a['outside'].strip() and len(parts)==2 and parts[0][0]==parts[1][0] and [p[1] for p in parts]==['ar','en']:
                label=parts[0 if a['canonical']=='ar' else 1][2]
            self.links[a['url']]=re.sub(r'\s+',' ',label).strip()[:180];self.active=None
# Regression: only a complete keyed label pair collapses to its canonical source name.
_fixture=Page()
_fixture.feed('<a href="https://example.org/ref" data-lux-canonical-source-label="en"><span class="hsl-ar" lang="ar" data-lux-content-key="test">عنوان</span><span class="hsl-en" lang="en" data-lux-content-key="test">Source title</span></a><a href="https://example.org/plain">Plain <span>label</span></a>')
assert _fixture.links=={'https://example.org/ref':'Source title','https://example.org/plain':'Plain label'}
_ar_fixture=Page()
_ar_fixture.feed('<a href="https://example.org/ref" data-lux-canonical-source-label="ar"><span class="hsl-ar" lang="ar" data-lux-content-key="test">عنوان</span><span class="hsl-en" lang="en" data-lux-content-key="test">Source title</span></a>')
assert _ar_fixture.links=={'https://example.org/ref':'عنوان'}
manifest=read('research-manifest.json');inv=read('source-inventory.json');manual=read('data/research-reviewed-claims.json');foundation=read('data/source-foundation.json');comparison=read('data/evidence-comparison.json');triage=read('data/review-triage.json')
labels={r['href']:r.get('labels',[]) for r in read('search-index.json')}
records={}; redirects={'research/global-savior-atlas.html':'savior-atlas.html','research/shaam-breda.html':'shaam-breda.html','sacred-25km-atlas.html':'sacred-120km-network.html'}
for original,m in sorted(manifest.items()):
    p=redirects.get(original,original)
    if original!=p and p in manifest:continue # alias, not a second research dossier
    target=ROOT/p
    if not target.is_file() or re.search(r'(?:^|/)(?:private|admin)(?:/|[-.]|$)|vault|preview\.html',p,re.I):continue
    raw=target.read_text(encoding='utf-8')
    page=Page();page.feed(raw)
    if page.noindex:continue
    sources={u:{'url':u,'label':label,'origin':'page','review':'unverified'} for u,label in page.links.items()}
    # JR_PAGE embeds JSON that the Jewish Research renderer turns into source links.
    # Parse this explicit schema without executing scripts or claiming source validity.
    dynamic={}
    match=re.search(r'window\.JR_PAGE\s*=\s*(?=\{)',raw)
    if match:
        data,_=json.JSONDecoder().raw_decode(raw[match.end():])
        for item in data.get('sources',[]):
            if isinstance(item,list) and len(item)==2 and isinstance(item[0],str) and (u:=url(item[1])):
                dynamic[u]=item[0]
    if p in ("humanitarian-day-memory.html", "saint-genis-memory.html"):
        match=re.search(r'const SOURCES\s*=\s*(?=\[)',raw)
        if match:
            embedded,_=json.JSONDecoder().raw_decode(raw[match.end():])
            for label,href in embedded:
                if u:=url(href):dynamic[u]=label
    # Explicit, page-specific renderer arrays; parse literals, never execute source JS.
    if p in ("red-heifer.html","shaam-breda.html"):
        name,pattern,label_col,url_col=(
            ("red-heifer.js",r"const src\s*=\s*(\[.*?\]\s*);",0,1)
            if p=="red-heifer.html" else
            ("shaam-breda.js",r"const SOURCES\s*=\s*(\[.*?\])\s*const EVENTS",1,3))
        match=re.search(pattern,(ROOT/name).read_text(encoding="utf-8"),re.S)
        if not match:raise ValueError("Missing source array in "+name)
        for item in ast.literal_eval(match.group(1).strip()):
            if u:=url(item[url_col]):dynamic[u]=item[label_col]
    if p=="human-systems-lab.html":
        hsl=read("data/human-systems/v0.2.0.json")
        for item in [x["source"] for x in hsl["systems"]]+hsl["methods"]:
            if u:=url(item.get("url","")):dynamic[u]=item["label"]
    for u,label in dynamic.items():
        sources.setdefault(u,{'url':u,'label':label,'origin':'dynamic-page','review':'unverified'})
    for item in inv.get(p,[]) + (inv.get(original,[]) if original!=p else []):
        if not isinstance(item,dict) or not (u:=url(item.get('url',''))):continue
        row=sources.setdefault(u,{'url':u,'label':'','origin':'inventory-only','review':'unverified'})
        if item.get('label') and not row['label']:row['label']=item['label']
        if item.get('class_suggestion'):row['suggestion']=item['class_suggestion']
    foundation_record=foundation['records'].get(p)
    if foundation_record:
        for cited in foundation_record['sources']:
            u=url(cited['url'])
            if not u:raise ValueError('Invalid foundation source')
            row=sources.setdefault(u,{'url':u,'label':cited['title'],'origin':'review-added'})
            row.update({'review':'context-reviewed','class':cited['class'],'label':cited['title']})
    comparison_record=comparison['records'].get(p)
    if comparison_record:
        for cited in comparison_record['support_sources']+comparison_record['counter_sources']:
            u=url(cited['url'])
            if not u:raise ValueError('Invalid comparison source')
            row=sources.setdefault(u,{'url':u,'label':cited['title'],'origin':'review-added'})
            row.update({'review':'context-reviewed','class':cited['class'],'label':cited['title']})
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
    records[p]={'path':p,'manifest_path':original,'title':m.get('title',p),'lki':m.get('lki'),'labels':labels.get(p,[]),'legacy_status':old,'legacy_confidence':conf,'stage':stage,'page_links':onpage,'dynamic_links':len(dynamic),'listed_links':listed,'flags':flags,'sources':list(sources.values()),'claims':claims,'reviewed_on':manual_record.get('checked_on',manual['checked_on']) if claims else None,'review_cycle':manual_record.get('review_cycle'),'foundation':foundation_record,'comparison':comparison_record,'triage':triage['records'].get(p)}
missing=set(manual['records'])-set(records)
if missing:raise ValueError(str(missing))
stats={'manifest_records':len(manifest),'records':len(records),'duplicate_redirect_aliases':sum(p in manifest for p in redirects.values()),'awaiting_review':sum(r['stage']=='awaiting-review' for r in records.values()),'legacy_not_reviewed':sum(r['legacy_status']=='not-reviewed' for r in records.values()),'no_listed_links':sum(not r['listed_links'] for r in records.values()),'no_html_links':sum(not r['page_links'] for r in records.values()),'unassigned_confidence':sum(r['legacy_confidence']=='not-assigned' for r in records.values()),'scoped_reviews':sum(bool(r['claims']) for r in records.values()),'reviewed_claims':sum(len(r['claims']) for r in records.values()),'listed_links':sum(r['listed_links'] for r in records.values()),'dynamic_links':sum(r['dynamic_links'] for r in records.values()),'dynamic_records':sum(bool(r['dynamic_links']) for r in records.values())}
stats.update(foundation_records=len(foundation['records']),foundation_scoped=sum(x['kind']=='scoped' for x in foundation['records'].values()),foundation_context=sum(x['kind']=='context' for x in foundation['records'].values()),foundation_unique_sources=len({x['url'] for r in foundation['records'].values() for x in r['sources']}),foundation_source_assignments=sum(len(r['sources']) for r in foundation['records'].values()))
stats.update(comparison_records=len(comparison['records']),comparison_scoped=sum(r['scoped'] for r in comparison['records'].values()),comparison_unique_sources=len({s['url'] for r in comparison['records'].values() for s in r['support_sources']+r['counter_sources']}),comparison_dispositions=dict(Counter(r['disposition'] for r in comparison['records'].values())))
c17=[r for r in comparison['records'].values() if r.get('review_cycle')==17]
stats.update(comparison17_records=len(c17),comparison17_atlas=sum(p.startswith('research/savior/') and r.get('review_cycle')==17 for p,r in comparison['records'].items()),comparison17_unique_sources=len({x['url'] for r in c17 for x in r['support_sources']+r['counter_sources']}),comparison17_source_kinds=dict(Counter(x['class'] for r in c17 for x in r['support_sources'])))
c18=[r for r in comparison['records'].values() if r.get('review_cycle')==18]
stats.update(comparison18_records=len(c18),comparison18_scoped=sum(r['scoped'] for r in c18),comparison18_unique_sources=len({x['url'] for r in c18 for x in r['support_sources']+r['counter_sources']}),comparison18_source_types=dict(Counter(r['memory_source_type'] for r in c18)))
c19=[r for r in comparison['records'].values() if r.get('review_cycle')==19]
stats.update(comparison19_records=len(c19),comparison19_scoped=sum(r['scoped'] for r in c19),comparison19_unique_sources=len({x['url'] for r in c19 for x in r['support_sources']+r['counter_sources']}),comparison19_source_types=dict(Counter(r['local_source_type'] for r in c19)),comparison19_access_limits=sum(bool(r.get('archive_access')) for r in c19))
c20=[r for r in comparison['records'].values() if r.get('review_cycle')==20]
stats.update(comparison20_records=len(c20),comparison20_scoped=sum(r['scoped'] for r in c20),comparison20_unique_sources=len({x['url'] for r in c20 for x in r['support_sources']+r['counter_sources']}),comparison20_source_types=dict(Counter(r['reading_source_type'] for r in c20)),comparison20_promoted_foundation=sum(p in foundation['records'] and foundation['records'][p]['kind']=='context' for p,r in comparison['records'].items() if r.get('review_cycle')==20))
if set(triage['records'])-set(records):raise ValueError('Missing triage paths')
for p,t in triage['records'].items():
    if (t['state']=='scoped') != bool(records[p]['claims']):raise ValueError('Triage must be consistent with claim evidence: '+p)
    if t['state']=='unsupported' and records[p]['comparison']['disposition']!='unsupported':raise ValueError('Unsupported disposition mismatch: '+p)
stats.update(triage21_records=len(triage['records']),triage21_states=dict(Counter(t['state'] for t in triage['records'].values())),triage21_reviewed_on=triage['reviewed_on'])
if set(comparison['records'])-set(records):raise ValueError('Missing comparison paths')
payload={'schema':'luxdot.research-quality.v1','stats':stats,'records':records}
files={'data/research-quality.json':json.dumps(payload,ensure_ascii=False,separators=(',',':'))+'\n','research-quality-routes.js':'/* Generated public research routes; load the review UI only where relevant. */\n(()=>{const paths=new Set('+json.dumps(list(records),ensure_ascii=False,separators=(',',':'))+');let p=decodeURIComponent(location.pathname).replace(/^\\//,"");if(!p.endsWith(".html"))p+=".html";if(!paths.has(p)&&p!=="research-quality.html")return;const d=document;if(d.querySelector("script[data-rq-ui]"))return;const l=d.createElement("link");l.rel="stylesheet";l.href="/research-quality.css?v=21";d.head.append(l);const s=d.createElement("script");s.src="/research-quality.js?v=47";s.defer=true;s.dataset.rqUi="1";d.head.append(s)})();\n'}
for p,s in files.items():
    f=ROOT/p
    if '--check' in sys.argv:
        if not f.exists() or f.read_text(encoding='utf-8')!=s:raise SystemExit('Stale '+p)
    else:f.write_text(s,encoding='utf-8')
print(json.dumps(stats))
