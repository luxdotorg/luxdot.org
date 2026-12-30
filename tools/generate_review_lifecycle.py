"""LX37: append-only evidence metadata snapshots, not scientific validation.
A maintainer runs this with --as-of and --revision after changing evidence data.
No fabricated historic versions, no page/claim text in the ledger, no private paths.
"""
import argparse, datetime as dt, hashlib, json, re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'data/research-lifecycle.json'
SCHEMA='luxdot.research-lifecycle.v1'
def read(p):return json.loads((ROOT/p).read_text('utf-8'))
def digest(v):return hashlib.sha256(json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
def valid_path(s):return isinstance(s,str) and re.fullmatch(r'[A-Za-z0-9_./-]+\.html',s) and not s.startswith('/') and '..' not in s.split('/')
def evidence(q):
 return {k:q.get(k) for k in ('stage','reviewed_on','sources','claims','comparison','triage','foundation')} if isinstance(q,dict) else None
def current():
 db=read('data/semantic-network.json');structure=read('data/luxdot-2-clusters.json');quality=read('data/research-quality.json')
 assert quality['schema']=='luxdot.research-quality.v1'
 ids={n['href'] for n in db['nodes']}|{r['id'] for r in structure['records'] if not r.get('aliasOf')}
 rows={}
 for id in sorted(ids):
  assert valid_path(id) and (ROOT/id).is_file(),id
  q=quality['records'].get(id)
  v=evidence(q)
  rows[id]={'fingerprint':digest(v),'stage':q.get('stage') if q else 'unlisted','reviewed_on':q.get('reviewed_on') if q else None,'claims':len(q.get('claims',[])) if q else 0,'references':len(q.get('sources',[])) if q else 0,'comparison':(q.get('comparison') or {}).get('disposition') if q else None,'triage':(q.get('triage') or {}).get('state') if q else None}
 return rows
def advance(old,rows,date,revision):
 assert not old or old['schema']==SCHEMA
 if old:
  assert date>=old['snapshot_date'],'non-monotonic snapshot date'
 result={}
 for id,v in rows.items():
  prev=(old or {}).get('records',{}).get(id);history=list(prev.get('history',[])) if prev else []
  if not history or history[-1]['fingerprint']!=v['fingerprint']:
   history.append({'kind':'evidence-change' if history else 'baseline','date':date,'revision':revision,**v})
  result[id]={'current':v,'history':history}
 # Removed records are not exposed in future active ledgers. Old releases retain snapshots.
 return {'schema':SCHEMA,'snapshot_date':date,'revision':revision,'policy':{'standard_days':180,'open_question_days':90},'records':result}
def main():
 a=argparse.ArgumentParser();a.add_argument('--as-of');a.add_argument('--revision');a.add_argument('--check',action='store_true');args=a.parse_args()
 rows=current();old=json.loads(OUT.read_text('utf-8')) if OUT.exists() else None
 if args.check:
  assert old and old['schema']==SCHEMA
  assert set(rows)==set(old['records']),'record set changed: regenerate'
  for id,v in rows.items():
   r=old['records'][id];assert v==r['current'] and r['history'] and r['history'][-1]['fingerprint']==v['fingerprint'],f'stale evidence snapshot: {id}'
   assert all(re.fullmatch(r'[0-9a-f]{64}',e['fingerprint']) and re.fullmatch(r'[0-9a-f]{40}',e['revision']) for e in r['history'])
   assert [e['date'] for e in r['history']]==sorted(e['date'] for e in r['history'])
  print(f'LX37 snapshot checked: {len(rows)} active records');return
 assert args.as_of and dt.date.fromisoformat(args.as_of).isoformat()==args.as_of
 assert args.revision and re.fullmatch(r'[0-9a-f]{40}',args.revision)
 new=advance(old,rows,args.as_of,args.revision)
 OUT.write_text(json.dumps(new,ensure_ascii=False,separators=(',',':'))+'\n','utf-8')
 print(f'LX37 snapshot: {len(rows)} records; {sum(len(r["history"]) for r in new["records"].values())} recorded evidence versions')
if __name__=='__main__':main()
