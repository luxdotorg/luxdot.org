from pathlib import Path
from site_health import AuditParser
import json,re
R=Path(__file__).resolve().parents[1]
p=AuditParser();p.feed('''<html lang="en"><head><title>Test</title></head><body>
<button>Search <span>all</span></button><button id="empty"></button><button><img alt="Print report"></button>
<label for="q">Search articles</label><input id="q"><input id="unlabelled" placeholder="Name"><select id="onlyOption"><option>Topic</option></select>
<label><input name="consent" type="checkbox">I agree</label><label>Category<select id="category"><option>One</option></select></label>
<span id="labelled">Source</span><textarea aria-labelledby="labelled"></textarea><textarea aria-labelledby="missing"></textarea>
<button aria-label="Next section">→</button><button>→</button><input type="submit"><button data-t="dynamic"></button>
</body></html>''')
expected=[True,False,True,True,False,False,True,True,True,False,True,False,True,False]
assert [p.has_static_name(n) for n in p.controls]==expected
form=(R/'removing-harm-way.html').read_text();parser=AuditParser();parser.feed(form)
for node in parser.controls:
 a=node['attrs'];id=a.get('id','');
 if id.startswith('harm-'):assert parser.has_static_name(node),id
for n in ('title','risk_level','description','location_text','reporter_name','reporter_email','reporter_phone'):assert 'name="'+n+'"' in form
js=(R/'luxdot-reading-guide.js').read_text();shell=(R/'site-shell.js').read_text();css=(R/'luxdot-reading-guide.css').read_text()
assert 'main.dossier,main.re-dossier' in js and 'headings.length<4' in js and 'h.focus({preventScroll:true})' in js and 'encodeURIComponent(h.id)' in js
assert 'data-lx-control-label' in js and 'localizeControls' in js and 'luxdot-language-ready' in js
assert 'In this research' in js and 'في هذا البحث' in js and 'In dit onderzoek' in js
assert 'luxdot-reading-guide.js?v=23' in shell and 'luxdot-reading-guide.css?v=23' in shell
assert '@media(max-width:600px)' in css and '@media print' in css
for p in ['report-verify.html','stone-review.html','linguistics-galaxy.html','person-record.html','radio-studio.html','harari-reading.html','philosophy-galaxy.html','lx-nine-preview.html']:
 parser=AuditParser();parser.feed((R/p).read_text());assert parser.meta_description,p
assert 'auditMethodChanged' in (R/'kaizen-observatory.js').read_text()
print('Stage 23: actual names, explicit labels, form associations, trilingual reading guide, methodology boundary and eight metadata repairs passed.')
