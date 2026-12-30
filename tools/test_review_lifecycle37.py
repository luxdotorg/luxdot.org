import copy
from generate_review_lifecycle import advance, current, digest
rows=current()
first=advance(None,rows,'2026-12-30','a'*40)
second=advance(first,rows,'2027-01-01','b'*40)
assert all(len(r['history'])==1 for r in second['records'].values())
changed=copy.deepcopy(rows);key=next(iter(changed));changed[key]['fingerprint']=digest(['test-only'])
third=advance(second,changed,'2027-01-02','c'*40)
assert len(third['records'][key]['history'])==2
assert third['records'][key]['history'][-1]['kind']=='evidence-change'
assert sum(len(r['history']) for r in third['records'].values())==len(rows)+1
assert first['records'][key]['history'][0]==third['records'][key]['history'][0]
print('LX37 change ledger: baseline retained, changed digest appends, identical digest does not')
