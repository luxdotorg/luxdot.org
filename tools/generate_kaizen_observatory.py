"""Reproducible, bounded improvement snapshot. No automatic truth/translation ratings.
Run after SEO/navigation/search/quality/workbench generators and final HTML edits.
No private paths, raw audit messages, source snippets or user drafts in output.
"""
from pathlib import Path
from datetime import datetime,timezone
from collections import Counter,defaultdict
import argparse,hashlib,json,subprocess
from urllib.parse import urlsplit
R=Path(__file__).resolve().parents[1]
OUT=R/'data/kaizen-observatory.json'
ap=argparse.ArgumentParser();ap.add_argument('--check',action='store_true');args=ap.parse_args()
def read(p):return json.loads((R/p).read_text())
def dump(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'),sort_keys=True)
scope=read('data/workbench-index.json')['records']
eligible={r['href'] for r in scope}
inventory=read('data/i18n-coverage.json')
nav={urlsplit(n['href']).path.lstrip('/') for n in read('data/navigation-tree.json')['nodes'] if n.get('canonical') and n.get('href')}
editorial=read('data/editorial-queue.json')
queue={x['path']:{'group':k,'state':x['state']} for k in ('practice','values') for x in editorial[k] if x['path'] in eligible}
audit=json.loads(subprocess.check_output(['python',str(R/'tools/site_health.py'),'--json','--fail-on','none'],cwd=R))
# Prior interface QA, limited to UI — does not certify complete native research text.
tested={'knowledge-explorer.html','research-quality.html','knowledge-timeline.html','world-knowledge-atlas.html','knowledge-workbench.html','institutional-memory.html','participate.html','academy.html'}
by_issue=defaultdict(Counter)
for i in audit['issues']:
 if i['path'] in eligible:
  by_issue[i['path']][(i['severity'],i['code'])]+=1
records=[]
langs=['ar','en','nl']
for r in scope:
 p=r['href'];q=r['quality'];cov=inventory.get(p,{});native=[l for l in langs if l in cov.get('native',[])];missing=[l for l in langs if l not in native];label_gaps=[l for l,v in zip(langs,r['labels']) if not v.strip()]
 findings=[]
 def flag(kind,priority):findings.append({'kind':kind,'priority':priority})
 if q:
  if q['links']==0:flag('sources',1)
  if q['stage']=='awaiting-review':flag('pending-review',2)
  elif q['stage']=='existing-record':flag('legacy-review',3)
 else:flag('register-scope',3)
 if missing:flag('language-register',2 if 'ar' in missing else 3)
 if label_gaps:flag('index-title',3)
 if not r['domains']:flag('classification',2)
 if p not in nav:flag('navigation',1)
 issues=[{'severity':s,'code':c,'count':n} for (s,c),n in sorted(by_issue[p].items())]
 if issues:flag('static-audit',1 if any(i['severity'] in ('error','warning') for i in issues) else 3)
 if p in queue:flag('editorial',2 if queue[p]['state'] in ('queued','concept-reviewed-v1') else 3)
 records.append({'href':p,'title':r['title'],'labels':r['labels'],'lki':r['lki'],'domains':r['domains'],'quality':q,'native_registered':native,'coverage_entry':p in inventory,'native_evidence':cov.get('nativeEvidence','not-registered'),'ui_tested':langs if p in tested else [],'label_gaps':label_gaps,'in_navigation':p in nav,'audit':issues,'editorial':queue.get(p),'findings':findings})
kinds=Counter(f['kind'] for r in records for f in r['findings'])
priority=Counter(str(f['priority']) for r in records for f in r['findings'])
stats={
 'scope_records':len(records),'quality_registered':sum(r['quality'] is not None for r in records),
 'review_pending':kinds['pending-review'],'quality_existing':kinds['legacy-review'],
 'scoped_review':sum(r['quality'] is not None and r['quality']['stage']=='scoped-review' for r in records),
 'no_listed_links':kinds['sources'],'listed_links':sum(r['quality']['links'] for r in records if r['quality']),
 'scoped_claims':sum(r['quality']['claims'] for r in records if r['quality']),
 'native_registered':{l:sum(l in r['native_registered'] for r in records) for l in langs},
 'native_registered_all':sum(len(r['native_registered'])==3 for r in records),
 'inventory_missing':sum(not r['coverage_entry'] for r in records),
 'title_gaps':{l:sum(l in r['label_gaps'] for r in records) for l in langs},
 'classified':sum(bool(r['domains']) for r in records),'navigation_covered':sum(r['in_navigation'] for r in records),
 'issue_records':sum(bool(r['audit']) for r in records),
 'editorial_records':len(queue),'editorial_states':dict(Counter(q['state'] for q in queue.values())),
 'finding_counts':dict(kinds),'priority_counts':dict(priority),'findings_total':sum(kinds.values()),
 'audit':{'method':audit.get('method','legacy-v1'),'pages':audit['pages'],'references':audit['references'],'counts':audit['counts'],'codes':dict(Counter(i['code'] for i in audit['issues']))}
}
core={'schema':'luxdot.kaizen-observatory.v1','records':records,'stats':stats,'wip_limit':2}
hashv=hashlib.sha256(dump(core).encode()).hexdigest()
cohort=hashlib.sha256(dump(sorted(eligible)).encode()).hexdigest()
prior=json.loads(OUT.read_text()) if OUT.exists() else None
if args.check:
 if not prior or prior.get('scan_sha256')!=hashv or any(prior.get(k)!=v for k,v in core.items()):raise SystemExit('Kaizen snapshot stale; regenerate after changes')
 if not prior['snapshots'] or prior['snapshots'][-1]['sha256']!=hashv:raise SystemExit('Kaizen snapshot history mismatched')
else:
 history=list(prior.get('snapshots',[])) if prior and prior.get('schema')==core['schema'] else []
 if not history or history[-1]['sha256']!=hashv:
  history.append({'observed_at':datetime.now(timezone.utc).isoformat(timespec='seconds'),'sha256':hashv,'cohort_sha256':cohort,'stats':stats})
  history=history[-12:]
 payload=core|{'scan_sha256':hashv,'snapshots':history}
 OUT.write_text(dump(payload)+'\n')
print(f"Kaizen: {len(records)} research/learning records, {stats['findings_total']} suggested work items; {stats['no_listed_links']} without listed links, {stats['review_pending']} awaiting review, {stats['navigation_covered']} in tree; static audit {audit['counts']}")
