#!/usr/bin/env python3
"""Build a source-controlled 18-language inline quality-card UI pack."""
import json,re,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
LANGS='de fr es tr uk pl he fa hi id zh pt sw ku jv'.split()
KEYS='inline existing pending scoped sources onpage legacy notassigned notice notreviewed unverified page dynamic inventory added checked foundationSource nosources register date supported interpretation limit detailMap reviewOriginal'.split()
DASHBOARD_KEYS='title intro explorer kaizen memory workbench learn method search filter more all nolinks unassigned records claims results details error none foundationTitle foundationIntro foundationShow comparisonTitle comparisonIntro comparisonShow triageTitle triage21 triage-open triage-unsupported phil20Title local19Title memory18Title sources17Title comparisonRecords comparisonScoped comparisonSources triageCount triageDate memory18Open foundationScopedCount foundationContextCount phil20Promoted sources17Atlas dashboardNotice method1 method2 method3 method4 triageIntro phil20Intro local19Intro memory18Intro sources17Intro phil20Show local19Show memory18Show sources17Show'.split()
ALIASES={'foundation':'foundationTitle','comparison':'comparisonTitle','triage-scoped':'scoped','phil20':'phil20Title','local19':'local19Title','memory18':'memory18Title','sources17':'sources17Title','foundationRecords':'records','foundationUnique':'comparisonSources','unsupported':'triage-unsupported'}
DETAIL_KEYS='foundationContext foundationScoped foundationDate comparisonContext comparisonCounter comparisonTest comparisonDate open limited contradicted historical-context memory18Context memory18Limit local19Context local19Limit local19Locator phil20Context phil20Limit phil20Locator triageReason triageAction triageTrigger primary-text scholarly-reference institutional tradition-commentary directText localAtlasLink enrichmentLink'.split()+['Institutional methodology','Technical guideline','Institutional research','Professional guide','Institutional principles','Normative primary document','Peer-reviewed meta-analysis']
sources=[ROOT/'data/research-quality-locales'/f'{name}.tsv' for name in ('inline','dashboard','detail-ui')]
KEYS+=DASHBOARD_KEYS+DETAIL_KEYS
pack={l:{} for l in LANGS}
for line in (line for source in sources for line in source.read_text().splitlines()):
    k,*values=line.split('|')
    assert len(values)==len(LANGS) and k in KEYS and k not in pack[LANGS[0]] and all(v.strip() for v in values),k
    for l,v in zip(LANGS,values):
        assert l=='fa' or not re.search(r'[\u0621-\u064A]',v),(l,k)
        pack[l][k]=v
assert all(set(row)==set(KEYS) for row in pack.values())
for row in pack.values():
    for key,source in ALIASES.items():row[key]=row[source]
js=ROOT/'research-quality.js'
a='/* BEGIN GENERATED INLINE LOCALES */'
b='/* END GENERATED INLINE LOCALES */'
block=a+'\nconst INLINE_LOCALES='+json.dumps(pack,ensure_ascii=False,separators=(',',':'))+';\n'+b
s=js.read_text()
assert s.count(a)==s.count(b)==1, 'Missing generated locale anchors'
new=re.sub(re.escape(a)+r'.*?'+re.escape(b),lambda _:block,s,flags=re.S)
if '--check' in sys.argv:assert new==s,'Run tools/generate_research_quality_inline_locales.py'
else:js.write_text(new)
print(f'Research-quality UI: {len(KEYS)+len(ALIASES)} UI fields × {len(LANGS)} added languages')
