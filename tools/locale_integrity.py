#!/usr/bin/env python3
"""Page-by-page static language inventory and fail-closed new-content locale contract.
The inventory is candidate evidence, not a rendered-page or linguistic certification.
Never write raw text from private pages to the audit.
"""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
import argparse, hashlib, json, re, subprocess, sys

ROOT=Path(__file__).resolve().parents[1]
LANGS='ar en nl de fr es tr uk pl he fa hi id zh pt sw ku jv'.split()
AR=re.compile(r'[\u0621-\u064A\u0671-\u06D3]')
VOID=set('area base br col embed hr img input link meta param source track wbr'.split())
SKIP=set('head script style svg canvas noscript template iframe audio video code pre kbd samp'.split())
CHROME=set('header nav footer'.split())
PRIVATE=re.compile(r'(^|/)(admin|guardian|account|login|harm|witness)([-./]|$)|(^|/)(contact|corrections|support|participate|person-record|report-verify|radio-studio|ruqayya-green-journey|living-book|academy|removing-harm-way|knowledge-workbench|kaizen-observatory|common-ground|sls-system|sls-spectrum|nabd|human-systems-lab|human-systems-field-lab|human-systems-simulation|human-systems-observatory|environment-sustainability|pet-galaxy)([./]|$)')
EDITORIAL_FIELDS={'title','label','summary','description','impact','question','body','excerpt','note','text','subtitle','intro','lead','content','finding','claim','caption'}
# Authored research/content datasets, not generated search indexes or operational records.
EDITORIAL_DATA={'data/luxdot-2-people.json','data/luxdot-2-clusters.json','data/research-reviewed-claims.json','data/research-excerpts29.json','data/research-enrichment41.json','data/values-research-index.json','data/praxis-research-index.json','data/foundation-book-studies.json','data/knowledge-atlas.json','data/kids-galaxy-atlas.json'}
def norm(s):return ' '.join(s.split())
def prose(s):
    if not isinstance(s,str):return False
    s=norm(s)
    return bool(s and any(c.isalpha() for c in s) and not re.match(r'^(https?://|mailto:|/[^ ]+|#[\w-]+$)',s) and not re.fullmatch(r'[A-Z0-9_-]{1,14}',s))
def read(p):return json.loads((ROOT/p).read_text(encoding='utf-8'))
def private(path,source):
    return bool(PRIVATE.search(path) or re.search(r'data-lux-(?:private-page|local-vault)\b|<input[^>]+type=["\']password',source,re.I))
class Scan(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True);self.stack=[];self.fragments=[];self.keyed=[];self.invalid_keys=[];self.panels=set()
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        ancestor=next((x.get('data-lux-content-key') for _,x in reversed(self.stack) if x.get('data-lux-content-key')),None)
        if ancestor:self.invalid_keys.append(ancestor)
        if a.get('data-lux-content-key') and tag in VOID:self.invalid_keys.append(a['data-lux-content-key'])
        if a.get('data-lux-alt-key') and (tag!='img' or not norm(a.get('alt',''))):self.invalid_keys.append(a['data-lux-alt-key'])
        if a.get('data-lux-ui-key') and not (tag=='option' and not a.get('data-lux-ui-attribute') or tag=='input' and a.get('data-lux-ui-attribute')=='placeholder' and norm(a.get('placeholder',''))):
            self.invalid_keys.append(a['data-lux-ui-key'])
        panel=a.get('data-locale') or a.get('data-lang-panel')
        if panel in LANGS:self.panels.add(panel)
        if tag not in VOID:self.stack.append((tag,a))
        if tag in {'img','button','input','textarea','a'}:
            for k in ('alt','aria-label','placeholder','title'):
                v=a.get(k)
                if v:self.record(v,extra=a,attribute=k,attribute_key=a.get("data-lux-alt-key") if tag=="img" and k=="alt" else a.get("data-lux-ui-key") if tag=="input" and k=="placeholder" and a.get("data-lux-ui-attribute")==k else None)
    def handle_startendtag(self,tag,attrs):
        self.handle_starttag(tag,attrs)
        if tag not in VOID:self.handle_endtag(tag)
    def handle_endtag(self,tag):
        for i in range(len(self.stack)-1,-1,-1):
            if self.stack[i][0]==tag:del self.stack[i:];break
    def record(self,text,extra=None,attribute=None,attribute_key=None):
        s=norm(text)
        if not prose(s) or not any(tag=='body' for tag,a in self.stack):return
        if any(tag in SKIP|CHROME for tag,a in self.stack):return
        attrs=[a for tag,a in self.stack]+([extra] if extra else [])
        panel=next((a.get('data-locale') or a.get('data-lang-panel') for a in reversed(attrs) if (a.get('data-locale') or a.get('data-lang-panel')) in LANGS),None)
        original=any('data-lux-original' in a and a.get('lang') in LANGS and a.get('data-lux-source-ref') for a in attrs)
        hidden=any(('hidden' in a or a.get('aria-hidden')=='true') and not (a.get('data-locale') in LANGS or a.get('data-lang-panel') in LANGS) for a in attrs)
        key=attribute_key or next(((a.get('data-lux-content-key') or a.get('data-lux-ui-key')) for a in reversed(attrs) if a.get('data-lux-content-key') or a.get('data-lux-ui-key')),None)
        self.fragments.append(dict(text=s,panel=panel,original=original,hidden=hidden,key=key,attribute=attribute,attributeKey=attribute_key))
    def handle_data(self,data):self.record(data)
def scan(source):
    p=Scan();p.feed(source);return p
def topic_table(source=None):
    if source is None:source=(ROOT/'luxdot-transformer-locales28.js').read_text()
    m=re.search(r'const topics=(\{.*?\});\s*const pending=',source,re.S)
    return json.loads(m.group(1)) if m else {}
def full(row):
    return isinstance(row,dict) and set(row)==set(LANGS) and all(isinstance(row[l],str) and norm(row[l]) for l in LANGS)
def pack_check(doc):
    errors=[]
    if doc.get('schema')!='luxdot.content-locales.v1' or not isinstance(doc.get('strings'),dict):return ['Invalid content pack schema']
    for key,row in doc['strings'].items():
        if not re.fullmatch(r'[a-z0-9][a-z0-9._-]+',key):errors.append(f'{key}: invalid stable key')
        vals=row.get('translations',{});src=row.get('source')
        if not full(vals):errors.append(f'{key}: expected all {len(LANGS)} nonempty locale values');continue
        if src not in LANGS or row.get('source_sha256')!=hashlib.sha256(vals[src].encode()).hexdigest():
            errors.append(f'{key}: source changed; review and refresh translations and source hash')
        for l,v in vals.items():
            if l not in ('ar','fa') and AR.search(v):errors.append(f'{key}/{l}: Arabic-script residue in translated value')
    return errors
def shared_by_page(doc):
    bypage={}
    for source,entry in doc.get('shared',{}).items():
        for path in entry.get('pages',[]):
            bypage.setdefault(path,{})[source]=entry.get('translations',{})
    return bypage
def shared_errors(doc,previous=None):
    errors=[]; shared=doc.get('shared',{}); inventory=read('data/i18n-coverage.json')
    if not isinstance(shared,dict):return ['Invalid shared corrections map']
    source_cache={}
    for source,entry in shared.items():
        labels=entry.get('translations',{}); pages=entry.get('pages',[])
        if not full(labels) or not norm(source) or not AR.search(source):
            errors.append('Shared correction requires 18 locale values and an Arabic-script source');continue
        if any(AR.search(v) for l,v in labels.items() if l not in ('ar','fa')):
            errors.append('Shared correction contains Arabic-script residue in translated value')
        if not isinstance(pages,list) or not pages or len(set(pages))!=len(pages):
            errors.append('Shared correction requires distinct audited pages');continue
        for path in pages:
            if path not in inventory:
                errors.append(f'{path}: shared correction scope is not an inventory page');continue
            if path not in source_cache:
                html=(ROOT/path).read_text(encoding='utf-8')
                source_cache[path]=None if private(path,html) or 'data-lux-profile28' in html else {f['text'] for f in scan(html).fragments if not f['hidden'] and not f['original'] and f['panel'] in (None,'en')}
            if source_cache[path] is None or source not in source_cache[path]:
                errors.append(f'{path}: shared correction does not match an eligible source fragment')
    # A full source-bound paired edition may supersede a legacy mixed-language
    # shared correction, but only if both exact original halves are still bound
    # to the same complete 18-language row on that very page.
    pack=read('data/content-locales/index.json')['strings']
    for source,entry in (previous or {}).get('shared',{}).items():
        missing=set(entry['pages'])-set(shared.get(source,{}).get('pages',[]))
        for path in missing:
            page=ROOT/path
            valid=False
            if page.is_file():
                raw=page.read_text(encoding='utf-8')
                if 'data-lux-local-editorial="paired"' in raw:
                    # Do not accept arbitrary key presence: verify both authored source leaves.
                    fragments=scan(raw).fragments
                    bykey={}
                    for f in fragments:
                        if f['key']:bykey.setdefault(f['key'],set()).add(f['text'])
                    for key,texts in bykey.items():
                        row=pack.get(key,{}).get('translations',{})
                        if full(row) and {norm(row['ar']),norm(row['en'])}.issubset(texts) and norm(source) in {norm(row['ar']),norm(row['ar']+' · '+row['en'])}:
                            valid=True;break
            if not valid:errors.append(f'{path}: Shared correction scope regressed without complete keyed replacement')
    return errors
def audit():
    inv=read('data/i18n-coverage.json');pairs=read('data/bilingual/ar.json');table=topic_table();correction_doc=read('data/locale-corrections.json');corrections=correction_doc['pages'];shared=shared_by_page(correction_doc);pack=read('data/content-locales/index.json')['strings']
    pairs={norm(k):v for k,v in pairs.items() if not AR.search(v)}
    rows={};totals=Counter()
    for path,entry in sorted(inv.items()):
        source=(ROOT/path).read_text(encoding='utf-8')
        row={'source':entry.get('source'),'englishRegistered':'en' in entry.get('native',[]),'registeredLocaleCount':len(entry.get('native',[]))}
        if private(path,source):
            row['audit']='local-only-sensitive';rows[path]=row;totals['localOnlySensitive']+=1;continue
        if 'data-lux-profile28' in source:
            m=re.search(r'<h2>نقطة التحول</h2>\s*<p><b>(.*?)</b>',source,re.S);topic=table.get(m.group(1),{}) if m else {}
            row.update(audit='profile-template',topicLocaleCount=len(topic),englishTopic=bool(topic.get('en')),allTopicLocales=full(topic))
            totals['profilePages']+=1;totals['profileEnglishTopics']+=bool(topic.get('en'));totals['profileAllLocaleTopics']+=full(topic)
        else:
            p=scan(source);fr=[x for x in p.fragments if not x['original'] and not x['hidden'] and x['panel'] in (None,'en') and AR.search(x['text'])]
            exact=sum(x['text'] in pairs or (corrections.get(path,{}).get(x['text']) or shared.get(path,{}).get(x['text'],{})).get('en') is not None or (x['key'] in pack and full(pack[x['key']].get('translations',{})) and pack[x['key']]['translations'].get(pack[x['key']]['source'])==x['text']) for x in fr);remain=len(fr)-exact
            row.update(audit='static-candidate',arabicCandidateFragments=len(fr),exactLocalEnglishPairs=exact,unpairedArabicCandidates=remain)
            totals['staticPages']+=1;totals['pagesWithArabicCandidates']+=bool(fr);totals['pagesWithUnpairedArabicCandidates']+=bool(remain);totals['exactCandidateFragments']+=exact;totals['unpairedCandidateFragments']+=remain
        rows[path]=row
    totals.update(pages=len(rows),englishRegistered=sum(r['englishRegistered'] for r in rows.values()),allLocalesRegistered=sum(r['registeredLocaleCount']==len(LANGS) for r in rows.values()))
    return dict(schema='luxdot.locale-integrity-audit.v1',method='Static source candidates; excludes hidden non-English panels, labelled originals and sensitive surfaces; does not certify rendered/automatic translation.',locales=LANGS,totals=dict(totals),pages=rows)
def git(*args):
    return subprocess.run(['git',*args],cwd=ROOT,text=True,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,check=True).stdout
def oldfile(base,path):
    try:return git('show',f'{base}:{path}')
    except subprocess.CalledProcessError:return ''
def html_errors(path,before,after,pack):
    a=scan(before);b=scan(after);previous=Counter((x['text'],x['panel'],x['attribute']) for x in a.fragments if not x['original'])
    errors=[f'{path}: keyed content {key} must be a plain-text leaf' for key in set(b.invalid_keys)]
    for f in b.fragments:
        marker=(f['text'],f['panel'],f['attribute'])
        if f['key']:
            row=pack.get(f['key'],{}).get('translations',{})
            if f.get('attributeKey'):
                src=pack.get(f['key'],{}).get('source')
                if f['attribute'] not in ('alt','placeholder') or not full(row) or f['text']!=norm(row.get(src,'')):
                    errors.append(f'{path}: invalid keyed localized attribute {f["key"]} (requires exact source and 18 locales)')
            elif f['attribute'] or not full(row) or f['text'] not in {norm(v) for v in row.values()}:
                errors.append(f'{path}: invalid keyed content {f["key"]} (keyed text must be a complete local pack and a leaf text node)')
            continue
        if f['original']:continue
        if previous[marker]:previous[marker]-=1;continue
        errors.append(f'{path}: new unkeyed editorial text (add an 18-language content key)')
    return errors
def editorial_values(obj):
    if isinstance(obj,dict):
        for k,v in obj.items():
            if k in EDITORIAL_FIELDS:
                if isinstance(v,str) and prose(v):yield ('legacy',norm(v))
                elif isinstance(v,list) and any(isinstance(w,str) and prose(w) for w in v):yield ('legacy',json.dumps(v,ensure_ascii=False,sort_keys=True))
                elif isinstance(v,dict) and any(l in v for l in LANGS):
                    yield ('complete' if full(v) else 'legacy',json.dumps(v,ensure_ascii=False,sort_keys=True))
                else:yield from editorial_values(v)
            else:yield from editorial_values(v)
    elif isinstance(obj,list):
        for item in obj:yield from editorial_values(item)
def data_errors(path,before,after):
    a=Counter(editorial_values(json.loads(before))) if before else Counter();b=Counter(editorial_values(json.loads(after)))
    return [f'{path}: {count} new or changed editorial field(s) without all 18 locales' for (mode,v),count in (b-a).items() if mode=='legacy']
def gate(base):
    pack=read('data/content-locales/index.json');errors=pack_check(pack)
    files=git('diff','--name-only','--diff-filter=ACMR',base).splitlines()
    for p in files:
        path=ROOT/p
        if not path.is_file():continue
        if p.endswith('.html'):
            s=path.read_text(encoding='utf-8')
            # Secured and locally rendered admin/form surfaces are not public editorial pages.
            if not re.search(r'(^|/)(admin|guardian|account|login)([-./]|$)',p):errors+=html_errors(p,oldfile(base,p),s,pack['strings'])
        elif p in EDITORIAL_DATA:errors+=data_errors(p,oldfile(base,p),path.read_text(encoding='utf-8'))
    prev=topic_table(oldfile(base,'luxdot-transformer-locales28.js'))
    now=topic_table()
    # Existing incomplete profile topics can be improved incrementally; new topics must be complete.
    # The migration from the old script without a topic table is a one-time baseline.
    if prev:
        for key,row in now.items():
            if key not in prev and not full(row):errors.append('New profile topic lacks 18 locales')
            elif key in prev and not set(prev[key]).issubset(row):errors.append('Profile translation regression')
    legacy=oldfile(base,'data/locale-corrections.json')
    errors+=shared_errors(read('data/locale-corrections.json'),json.loads(legacy) if legacy else None)
    if legacy:
        previous=json.loads(legacy).get('pages',{})
        current=read('data/locale-corrections.json').get('pages',{})
        for path,rows in previous.items():
            for source,row in rows.items():
                if source not in current.get(path,{}):errors.append(f'{path}: existing correction deleted')
        for path,rows in current.items():
            for source,row in rows.items():
                if not all(l in LANGS and isinstance(v,str) and norm(v) for l,v in row.items()):errors.append(f'{path}: invalid or empty translation value')
                prevrow=previous.get(path,{}).get(source)
                if prevrow is None and not full({'ar':source,**row}):
                    errors.append(f'{path}: new correction requires 18 locales')
                elif prevrow and not set(prevrow).issubset(row):
                    errors.append(f'{path}: correction translation regression')
    return errors
def main():
    parser=argparse.ArgumentParser();parser.add_argument('--base');parser.add_argument('--audit',action='store_true');parser.add_argument('--check-audit',action='store_true');args=parser.parse_args()
    errors=pack_check(read('data/content-locales/index.json'));p=ROOT/'data/locale-integrity-audit.json'
    if args.audit or args.check_audit:
        result=audit();encoded=json.dumps(result,ensure_ascii=False,indent=2)+'\n';print(json.dumps(result['totals'],ensure_ascii=False))
        if args.audit:p.write_text(encoded,encoding='utf-8')
        elif not p.exists() or p.read_text()!=encoded:errors.append('Locale-integrity inventory stale (run --audit)')
    if args.base:errors.extend(gate(args.base))
    if errors:print('\n'.join(dict.fromkeys(errors)),file=sys.stderr);sys.exit(1)
    print('Locale integrity contract passed.')
if __name__=='__main__':main()
