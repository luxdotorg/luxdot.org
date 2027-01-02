import copy,hashlib
from locale_integrity import *
doc=read('data/content-locales/index.json');row=doc['strings']['medical.clinical-medicine'];assert full(row['translations'])
assert pack_check(doc)==[]
bad=copy.deepcopy(doc);del bad['strings']['medical.clinical-medicine']['translations']['nl'];assert pack_check(bad)
bad=copy.deepcopy(doc);bad['strings']['medical.clinical-medicine']['translations']['ar']+=' جديد';assert pack_check(bad)
bad=copy.deepcopy(doc);bad['strings']['medical.clinical-medicine']['translations']['en']='الطب السريري';assert pack_check(bad)
html=lambda x:'<html><body><main>'+x+'</main></body></html>'
assert not html_errors('test.html',html('<p>Old text</p>'),html('<div><p>Old text</p></div>'),doc['strings'])
assert html_errors('test.html',html(''),html('<p>New text without translation.</p>'),doc['strings'])
assert not html_errors('test.html',html(''),html('<p data-lux-content-key="medical.clinical-medicine">الطب السريري</p>'),doc['strings'])
assert html_errors('test.html',html(''),html('<p data-lux-content-key="medical.clinical-medicine">Changed source</p>'),doc['strings'])
assert html_errors('test.html',html(''),html('<p data-lux-content-key="medical.clinical-medicine"><b>الطب السريري</b></p>'),doc['strings'])
assert html_errors('test.html',html(''),html('<p lang="ar" data-lux-original>نص جديد بلا مصدر</p>'),doc['strings'])
assert not html_errors('test.html',html(''),html('<p lang="ar" data-lux-original data-lux-source-ref="source-id">اقتباس أصلي</p>'),doc['strings'])
# Explicit image-alt binding is separate from plain-text leaf bindings.
assert not html_errors('test.html',html(''),html('<img alt="الطب السريري" data-lux-alt-key="medical.clinical-medicine">'),doc['strings'])
assert html_errors('test.html',html(''),html('<img alt="Changed source" data-lux-alt-key="medical.clinical-medicine">'),doc['strings'])
assert html_errors('test.html',html(''),html('<img alt="الطب السريري" data-lux-alt-key="unknown.key">'),doc['strings'])
assert html_errors('test.html',html(''),html('<img alt="" data-lux-alt-key="medical.clinical-medicine">'),doc['strings'])
assert html_errors('test.html',html(''),html('<button data-lux-alt-key="medical.clinical-medicine">الطب السريري</button>'),doc['strings'])
# Source-pinned input and option labels must be complete, not visitor values.
assert not html_errors('test.html',html(''),html('<input type="search" data-lux-ui-key="eti-atlas.placeholder" data-lux-ui-attribute="placeholder" placeholder="ابحث بالاسم أو الرمز">'),doc['strings'])
assert html_errors('test.html',html(''),html('<input data-lux-ui-key="eti-atlas.placeholder" data-lux-ui-attribute="placeholder" placeholder="wrong">'),doc['strings'])
assert not html_errors('test.html',html(''),html('<option value="all" data-lux-ui-key="eti-atlas.all">الكل</option>'),doc['strings'])
assert html_errors('test.html',html(''),html('<button data-lux-ui-key="eti-atlas.all">الكل</button>'),doc['strings'])
assert data_errors('x.json','{}','{"summary":"new editorial text"}')
assert not data_errors('x.json','{}',json.dumps({'summary': row['translations']}))
assert len(topic_table())==242
shared=read('data/locale-corrections.json')
assert not shared_errors(shared)
source=next(iter(shared['shared']));broken=copy.deepcopy(shared);del broken['shared'][source]['translations']['de'];assert shared_errors(broken)
broken=copy.deepcopy(shared);broken['shared'][source]['pages'].append('support.html');assert shared_errors(broken)
broken=copy.deepcopy(shared);del broken['shared'][source];assert shared_errors(broken,shared)
report=audit();assert report['totals']['pages']==len(report['pages']);assert report['totals']['profileEnglishTopics']==242;assert report['totals']['profileAllLocaleTopics']>=124
print('Locale audit: complete pack, missing locale, changed source, invalid original, HTML and editorial JSON gate tests passed.')
