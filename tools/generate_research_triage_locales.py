#!/usr/bin/env python3
"""Bind translated triage text only to its exact, unchanged canonical AR/EN/NL source."""
import json,re,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
D=ROOT/'data/research-quality-locales'
LANGS='de fr es tr uk pl he fa hi id zh pt sw ku jv'.split()
FIELDS=('reason','action','trigger')
source=json.loads((D/'triage-source.json').read_text())
assert source['schema']=='luxdot.research-triage-locales.v1'
records=json.loads((ROOT/'data/research-quality.json').read_text())['records']
actual={p:r['triage'] for p,r in records.items() if r['triage']}
assert set(actual)==set(source['records']),'Triage record set changed: review translation source'
canonical={f['id']:f['source'] for f in source['fields']}
assert len(canonical)==len(source['fields']) and len({v[1] for v in canonical.values()})==len(canonical)
assert {i for m in source['records'].values() for i in m.values()}==set(canonical)
for p,row in source['records'].items():
    assert set(row)==set(FIELDS)
    for f,k in row.items():assert canonical[k]==actual[p][f],f'Source changed: {p} {f}'
translated={}
for line in (D/'triage.tsv').read_text().splitlines():
    k,*values=line.split('|')
    assert k in canonical and k not in translated and len(values)==len(LANGS) and all(v.strip() for v in values),k
    assert all(l=='fa' or not re.search(r'[\u0621-\u064A]',v) for l,v in zip(LANGS,values)),k
    translated[k]=dict(zip(LANGS,values))
assert set(translated)==set(canonical)
pack={v[1]:{'source':v,'locales':translated[k]} for k,v in canonical.items()}
p=ROOT/'research-quality.js';s=p.read_text()
a='/* BEGIN GENERATED TRIAGE LOCALES */';b='/* END GENERATED TRIAGE LOCALES */'
block=a+'\nconst TRIAGE_LOCALES='+json.dumps(pack,ensure_ascii=False,separators=(',',':'))+';\n'+b
assert s.count(a)==s.count(b)==1
new=re.sub(re.escape(a)+r'.*?'+re.escape(b),lambda _:block,s,flags=re.S)
if '--check' in sys.argv:assert new==s,'Regenerate triage locales'
else:p.write_text(new)
print(f'Triage: {len(actual)} records, {len(actual)*len(FIELDS)} pinned instances, {len(pack)} distinct texts × 18 languages; evidence unchanged.')
