#!/usr/bin/env python3
"""Build/check the AU dossier locale rows against pinned Arabic source and stable HTML leaves."""
import hashlib
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIR = ROOT / 'data/underground-locales'
PACK = ROOT / 'data/content-locales/index.json'
LANGS = 'ar en nl de fr es tr uk pl he fa hi id zh pt sw ku jv'.split()
NAMES = {'earth-interior': 'pg02', 'kola-superdeep-borehole': 'pg03', 'hollow-earth-theory': 're04', 'agartha-tradition': 'df09', 'shambhala-tradition': 'df10', 'derinkuyu': 'au04', 'archaeoacoustics': 'ph06'}
FIELDS = ('title', 'lead', 'location', 'depth', 'documented', 'limits', 'plan', 'source1', 'source2')
def fields(name):
    if name in ('agartha-tradition','shambhala-tradition'):return FIELDS[:-1]
    if name=='derinkuyu':return FIELDS+('source3',)
    return FIELDS
ROUND10_KEYS = ('heritage', 'method', 'site', 'malta-link', 'longyou-link', 'maastricht-link', 'oracle-link', 'abu-simbel-link')
COMMON_KEYS = ('research', 'science', 'rejected', 'edition', 'archaeoacoustics', 'agartha')
SHARED_KEYS = ('sources', 'documented-heading', 'plan-heading', 'open-atlas', 'limits-heading', 'threads', 'atlas-link', 'lab-link', 'source-note', 'thread-note')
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
    for k in SHARED_KEYS:
        text=source['shared'][k]; entry=shared[text]
        assert all(name+'.html' in entry['pages'] for name in NAMES)
        assert entry['translations']['ar']==text
        entries['au.common.'+k]=record(entry['translations'])
    for name,lki in NAMES.items():
        for k,row in read_tsv(name,fields(name),source[name]).items(): entries['au.'+lki+'.'+k]=record(row)
        row=entries['au.'+lki+'.title']['translations']
        entries['au.'+lki+'.link']=record({l:lki.upper()+' · '+v for l,v in row.items()})
    return entries
def validate_page(page, name, entries):
    assert 'data-lux-local-editorial="au"' in page
    assert 'luxdot-locale-integrity.js?v=7' in page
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
def main():
    source=load(DIR/'source.json')
    entries=compile_pack(source)
    counts={n:validate_page((ROOT/(n+'.html')).read_text(),n,entries) for n in NAMES}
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
