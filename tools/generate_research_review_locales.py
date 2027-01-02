#!/usr/bin/env python3
"""Source-pinned translations of comparison/claim/foundation prose, separate from the evidence ledger.

Add further reviewNN-source.json and reviewNN.tsv batches, with exact trilingual source rows.
A field is rendered in a new locale only when its whole AR/EN/NL source tuple matches.
"""
import json,re,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
D=ROOT/'data/research-quality-locales'
LANGS='de fr es tr uk pl he fa hi id zh pt sw ku jv'.split()
COMPARISON=('title','question','context','counter','test','reading_note','text_locator','memory_note','local_note','archive_locator','archive_access')
records=json.loads((ROOT/'data/research-quality.json').read_text())['records']
triage=json.loads((D/'triage-source.json').read_text())['fields']
tri_by={f['id']:f['source'] for f in triage}
pack={'fields':{},'records':{}}
total=0
for source in sorted(D.glob('review[0-9][0-9]-source.json')):
    batch=source.name.removesuffix('-source.json')
    data=json.loads(source.read_text())
    assert data['schema']=='luxdot.research-review-locales.v1'
    fields={f['id']:f for f in data['fields']}
    assert len(fields)==len(data['fields'])
    translated={}
    for line in (D/f'{batch}.tsv').read_text().splitlines():
        k,*values=line.split('|')
        assert k in fields and k not in translated and 'triage_alias' not in fields[k] and len(values)==len(LANGS) and all(v.strip() for v in values),k
        assert all(l=='fa' or not re.search(r'[\u0621-\u064A]',v) for l,v in zip(LANGS,values)),k
        translated[k]=dict(zip(LANGS,values))
    assert set(translated)=={k for k,f in fields.items() if 'triage_alias' not in f}
    for k,f in fields.items():
        val=f['source'];assert len(val)==3 and all(isinstance(s,str) and s.strip() for s in val)
        entry={'source':val}
        if 'triage_alias' in f:
            assert tri_by[f['triage_alias']]==val
            entry['triage']=True
        else:entry['locales']=translated[k]
        pack['fields'][f'{batch}.{k}']=entry
    used=set()
    for path,ref in data['records'].items():
        assert path in records and path not in pack['records'],path
        r=records[path];assert r['comparison']
        assert set(ref['comparison'])==set(COMPARISON)&set(r['comparison']),path
        nested=[(r['comparison'],ref['comparison'])]
        assert len(ref['claims'])==len(r['claims']),path
        for claim,ids in zip(r['claims'],ref['claims']):
            assert set(ids)=={'claim','scope'}
            nested.append((claim,ids))
        if r.get('foundation') and r['foundation']['kind']=='context':
            assert set(ref.get('foundation',{}))=={'statement','scope'}
            nested.append((r['foundation'],ref['foundation']))
        else:assert 'foundation' not in ref
        row=[]
        for obj,mapping in nested:
            for field,k in mapping.items():
                assert fields[k]['source']==obj[field],f'Changed review source: {path} {field}'
                row.append(f'{batch}.{k}');used.add(k);total+=1
        pack['records'][path]=list(dict.fromkeys(row))
    assert used==set(fields),'Unused translation'
assert pack['records']
p=ROOT/'research-quality.js';s=p.read_text()
a='/* BEGIN GENERATED REVIEW LOCALES */';b='/* END GENERATED REVIEW LOCALES */'
block=a+'\nconst REVIEW_LOCALES='+json.dumps(pack,ensure_ascii=False,separators=(',',':'))+';\n'+b
assert s.count(a)==s.count(b)==1
new=re.sub(re.escape(a)+r'.*?'+re.escape(b),lambda _:block,s,flags=re.S)
if '--check' in sys.argv:assert new==s,'Regenerate review locales'
else:p.write_text(new)
print(f'Review: {len(pack["records"])} dossiers, {total} source-pinned instances, {len(pack["fields"])} distinct texts ({sum("triage" not in f for f in pack["fields"].values())} newly authored) × 18 languages.')
