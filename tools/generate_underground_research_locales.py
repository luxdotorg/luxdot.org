#!/usr/bin/env python3
"""Build/check the AU dossier locale rows against pinned Arabic source and stable HTML leaves."""
import hashlib
import html
import json
import re
import sys
from pathlib import Path
from html.parser import HTMLParser

ROOT = Path(__file__).resolve().parents[1]
DIR = ROOT / 'data/underground-locales'
PACK = ROOT / 'data/content-locales/index.json'
LANGS = 'ar en nl de fr es tr uk pl he fa hi id zh pt sw ku jv'.split()
NAMES = {'earth-interior': 'pg02', 'kola-superdeep-borehole': 'pg03', 'hollow-earth-theory': 're04', 'agartha-tradition': 'df09', 'shambhala-tradition': 'df10', 'derinkuyu': 'au04', 'archaeoacoustics': 'ph06', 'maastricht-underground': 'au07', 'valkenburg-underground': 'au08', 'malta-hypogeum': 'au01', 'longyou-grottoes': 'au06', 'oracle-room-malta': 'au02', 'sleeping-lady-malta': 'ao01', 'ellora-caves': 'as04', 'roman-london-buried': 'ac03', 'lalibela': 'as05', 'abu-simbel': 'as06', 'panga-ya-saidi': 'am02', 'karahan-tepe': 'as02', 'nuremberg-burials': 'am03'}
FIELDS = ('title', 'lead', 'location', 'depth', 'documented', 'limits', 'plan', 'source1', 'source2')
def fields(name):
    if name in ('agartha-tradition','shambhala-tradition'):return FIELDS[:-1]
    if name in ('derinkuyu','malta-hypogeum','panga-ya-saidi'):return FIELDS+('source3',)
    return FIELDS
ROUND10_KEYS = ('heritage', 'method', 'site', 'malta-link', 'longyou-link', 'maastricht-link', 'oracle-link', 'abu-simbel-link')
ROUND11_KEYS = ('roman-london-link', 'ellora-link', 'sleeping-lady-link')
ROUND12_KEYS = ('artifact', 'panga-link', 'lalibela-link')
ROUND13_KEYS = ('karahan-link', 'nuremberg-link')
COMMON_KEYS = ('research', 'science', 'rejected', 'edition', 'archaeoacoustics', 'agartha')
SHARED_KEYS = ('sources', 'documented-heading', 'plan-heading', 'open-atlas', 'limits-heading', 'threads', 'atlas-link', 'lab-link', 'source-note', 'thread-note')
GOBEKLI_KEYS = ('graph','atlas','edition','title','lead','notice','gallery','context','evidence','hypotheses','videos','sources','section-context','section-evidence','architecture','food','burials','section-hypotheses','section-regional','section-conclusion','section-videos','section-sources')
GOBEKLI_EVIDENCE_KEYS = ('context-dating', 'context-period', 'timeline-monuments', 'timeline-skulls', 'timeline-inscription', 'timeline-grinding', 'timeline-burials', 'architecture-material', 'architecture-limits', 'food-material', 'food-limits', 'burial-material', 'burial-limits')
GOBEKLI_HYPOTHESIS_KEYS = ('hypotheses-intro', 'hypothesis-support', 'hypothesis-limits', 'hypothesis-test', 'h1-title', 'h1-support', 'h1-limits', 'h1-test', 'h2-title', 'h2-support', 'h2-limits', 'h2-test', 'h3-title', 'h3-support', 'h3-limits', 'h3-test', 'h4-title', 'h4-support', 'h4-limits', 'h4-test', 'h5-title', 'h5-support', 'h5-limits', 'h5-test', 'regional-comparison', 'ellora-comparison-link', 'conclusion-material', 'conclusion-confidence')
GOBEKLI_ALIASES = {'karahan-comparison-link': 'au.as02.link', 'acoustics-comparison-link': 'au.ph06.link', 'lab-comparison-link': 'au.common.lab-link'}
GOBEKLI_REPEAT_KEYS = ("hypothesis-support", "hypothesis-limits", "hypothesis-test")
GOBEKLI_MEDIA_KEYS = ('gallery-building', 'gallery-license', 'gallery-relief', 'gallery-aerial', 'gallery-context', 'video-field-title', 'video-field-description', 'video-field-link', 'video-tour-title', 'video-tour-description', 'video-tour-link', 'source1-description', 'source2-description', 'source3-description', 'source4-description', 'source5-description', 'source6-description', 'source-note', 'timeline-era', 'source1-label', 'source2-label', 'source3-label', 'source4-label', 'source5-label', 'source6-label', 'meta-description')
GOBEKLI_ALT_KEYS = ("gallery-building", "gallery-relief", "gallery-aerial")
AR = re.compile(r'[\u0621-\u064A\u0671-\u06D3]')
LEAF = re.compile(r'<(a|span|h1|h2|p|strong|small)\b([^>]*)>([^<>]+)</\1>')
def load(p): return json.loads(p.read_text(encoding='utf-8'))
def save(p, data): p.write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
def leaves(page): return LEAF.finditer(re.search(r'<main\b.*?</main>',page,re.S).group(0))
def read_tsv(name, keys, source):
    rows = {'ar': [source[k] for k in keys]}
    for line in (DIR/(name+'.tsv')).read_text().splitlines():
        lang, *vals = line.split('\t')
        assert lang not in rows and len(vals)==len(keys) and all(v.strip() for v in vals), (name,lang)
        assert lang=='fa' or all(not AR.search(v) for v in vals), (name,lang)
        rows[lang]=vals
    assert set(rows)==set(LANGS),name
    return {f:{lang:rows[lang][i] for lang in LANGS} for i,f in enumerate(keys)}
def record(row):
    assert set(row)==set(LANGS)
    return {'source':'ar','source_sha256':hashlib.sha256(row['ar'].encode()).hexdigest(),'translations':row}
def compile_pack(source):
    shared=load(ROOT/'data/locale-corrections.json')['shared']
    entries={}
    for k,row in read_tsv('common',COMMON_KEYS,source['common']).items(): entries['au.common.'+k]=record(row)
    for k,row in read_tsv('round10-common',ROUND10_KEYS,source['round10-common']).items(): entries['au.common.'+k]=record(row)
    for k,row in read_tsv('round11-common',ROUND11_KEYS,source['round11-common']).items(): entries['au.common.'+k]=record(row)
    for k,row in read_tsv('round12-common',ROUND12_KEYS,source['round12-common']).items(): entries['au.common.'+k]=record(row)
    for k,row in read_tsv('round13-common',ROUND13_KEYS,source['round13-common']).items(): entries['au.common.'+k]=record(row)
    for k in SHARED_KEYS:
        text=source['shared'][k]; entry=shared[text]
        assert all(name+'.html' in entry['pages'] for name in NAMES)
        assert entry['translations']['ar']==text
        entries['au.common.'+k]=record(entry['translations'])
    for name,lki in NAMES.items():
        for k,row in read_tsv(name,fields(name),source[name]).items(): entries['au.'+lki+'.'+k]=record(row)
        row=entries['au.'+lki+'.title']['translations']
        entries['au.'+lki+'.link']=record({l:lki.upper()+' · '+v for l,v in row.items()})
    # The long AS01 dossier has paired Arabic and English source editions.
    for name, keys in [('gobekli-opening', GOBEKLI_KEYS), ('gobekli-evidence', GOBEKLI_EVIDENCE_KEYS), ('gobekli-hypotheses', GOBEKLI_HYPOTHESIS_KEYS), ('gobekli-media', GOBEKLI_MEDIA_KEYS)]:
        opening=source[name]
        rows={l:[opening[k][l] for k in keys] for l in ('ar','en')}
        for line in (DIR/(name+'.tsv')).read_text().splitlines():
            lang,*vals=line.split('\t')
            assert lang not in rows and len(vals)==len(keys) and all(v.strip() for v in vals),(name,lang)
            assert lang=='fa' or all(not AR.search(v) for v in vals),(name,lang)
            rows[lang]=vals
        assert set(rows)==set(LANGS),name
        for i,k in enumerate(keys):entries['au.as01.'+k]=record({l:rows[l][i] for l in LANGS})
    for k,target in GOBEKLI_ALIASES.items():
        row=entries[target]['translations'].copy()
        # Preserve the exact paired source spelling; other locales reuse the canonical titles.
        src=source['gobekli-aliases'][k]
        assert row['ar']==src['ar'] and row['en'].casefold()==src['en'].casefold(), (k,target)
        row.update(src)
        entries['au.as01.'+k]=record(row)
    entries['au.as01.link']=record({l:'AS01 · '+v for l,v in entries['au.as01.title']['translations'].items()})
    # All aliases of a now-localized dossier must remain identical to its canonical title.
    for alias,lki in [('maastricht-link','au07'),('malta-link','au01'),('longyou-link','au06'),('oracle-link','au02'),('sleeping-lady-link','ao01'),('ellora-link','as04'),('roman-london-link','ac03'),('lalibela-link','as05'),('abu-simbel-link','as06'),('panga-link','am02'),('karahan-link','as02'),('nuremberg-link','am03')]:
        assert entries['au.common.'+alias]==entries['au.'+lki+'.link'], alias
    return entries
def validate_page(page, name, entries):
    assert 'data-lux-local-editorial="au"' in page
    assert 'luxdot-locale-integrity.js?v=14' in page
    assert page.index('luxdot-locale-integrity.js?v=14') < page.index('content-language-core.js'), 'Load the explicit version before the general loader'
    seen=[]
    for m in leaves(page):
        text=html.unescape(m[3]); key=re.search(r'data-lux-content-key="([^"]+)"',m[2])
        if AR.search(text):
            assert key, (name,text)
            k=key[1]
            assert k in entries and text==entries[k]['translations']['ar'], (name,k,text)
            seen.append(k)
        else: assert not key, (name,text)
    assert len(seen)==len(set(seen))+2, (name, seen)  # status and atlas link each repeat
    assert all('au.'+NAMES[name]+'.'+f in seen for f in fields(name)), name
    # Declared count prevents partial packs from being certified as complete at runtime.
    assert f'data-lux-editorial-count="{len(seen)}"' in page
    assert re.search(r'<title>'+re.escape(entries['au.'+NAMES[name]+'.title']['translations']['ar'])+r' · LuxDot</title>',page)
    assert re.search(r'<meta name="description" content="'+re.escape(entries['au.'+NAMES[name]+'.lead']['translations']['ar'])+r'">',page)
    return len(seen)
class PairedEditorialAudit(HTMLParser):
    # Proper credits, license names, citation numbers and identifiers are not prose.
    invariant={'AS01','Dosseman ·','Guérin Nicolas ·','DAI / E. Kücük; Dietrich et al. (2019) ·',
               'CC BY-SA 4.0','CC BY-SA 3.0','CC BY 2.5 (Commons)','Wikimedia Commons','·'}
    void={'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}
    def __init__(self):
        super().__init__(convert_charrefs=True); self.stack=[]
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if tag=='img' and any(t=='main' for t,_ in self.stack):
            assert attrs.get('data-lux-alt-key') and attrs.get('alt'), 'New dossier image requires localized alt'
        if tag not in self.void: self.stack.append((tag,attrs))
    def handle_endtag(self,tag):
        if self.stack and self.stack[-1][0]==tag: self.stack.pop()
    def handle_data(self,data):
        t=data.strip()
        if not t or not any(tag=='main' for tag,_ in self.stack):return
        if any('data-lux-content-key' in attrs for _,attrs in self.stack):return
        assert t in self.invariant or re.fullmatch(r'\[\d+\]|\d{4}',t), ('Unbound dossier prose',t)

def main():
    source=load(DIR/'source.json')
    entries=compile_pack(source)
    counts={n:validate_page((ROOT/(n+'.html')).read_text(),n,entries) for n in NAMES}
    opening=(ROOT/'gobekli-tepe.html').read_text()
    assert 'data-lux-local-editorial="paired"' in opening
    assert 'data-lux-partial-notice' not in opening
    assert 'data-lux-editorial-count="210"' in opening and opening.count('data-lux-content-key=')==210
    assert 'data-lux-editorial-alt-count="3"' in opening and opening.count('data-lux-alt-key=')==3
    assert 'luxdot-locale-integrity.js?v=14' in opening
    for k in GOBEKLI_KEYS+GOBEKLI_EVIDENCE_KEYS+GOBEKLI_HYPOTHESIS_KEYS+tuple(GOBEKLI_ALIASES)+GOBEKLI_MEDIA_KEYS[:-1]:
        key='au.as01.'+k
        for l in ('ar','en'):
            text=entries[key]['translations'][l]
            expected=re.findall(r'<span[^>]*lang="'+l+r'"[^>]*data-lux-content-key="'+re.escape(key)+r'"[^>]*>([^<>]+)</span>',opening)
            assert len(expected)==(5 if k in GOBEKLI_REPEAT_KEYS else 3 if k=="gallery-license" else 1) and all(html.unescape(v)==text for v in expected),(key,l)
    # Every editorial pair and translated attribute must be source-pinned.
    pairs=re.findall(r'<span class="hsl-ar"[^>]*data-lux-content-key="([^"]+)"[^>]*>[^<>]+</span><span class="hsl-en"[^>]*data-lux-content-key="([^"]+)"[^>]*>[^<>]+</span>',opening)
    assert len(pairs)==105 and all(a==b for a,b in pairs)
    for k in GOBEKLI_ALT_KEYS:
        expected=entries['au.as01.'+k]['translations']['ar']
        assert re.search(r'<img[^>]*alt="'+re.escape(html.escape(expected,quote=True))+r'" data-lux-alt-key="au.as01.'+k+r'"',opening)
    assert 'data-lux-meta-key="au.as01.meta-description"' in opening
    assert re.search(r'<meta name="description" content="'+re.escape(entries['au.as01.meta-description']['translations']['ar'])+'">',opening)
    PairedEditorialAudit().feed(opening)
    doc=load(PACK)
    expected={k:v for k,v in doc['strings'].items() if not k.startswith('au.')}
    expected.update(entries)
    if '--check' in sys.argv:
        assert doc['strings']==expected,'AU editorial pack is stale; regenerate after reviewing source.'
    else:
        doc['strings']=expected
        save(PACK,doc)
    print(f'AU dossiers: {len(entries)} pinned fields × {len(LANGS)} locales; {sum(counts.values())} bound leaves across {len(counts)} files')
if __name__=='__main__':main()
