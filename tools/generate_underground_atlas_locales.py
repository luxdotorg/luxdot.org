#!/usr/bin/env python3
"""Bind AU00 catalogue to exact dossier rows and pin the interactive atlas copy."""
import hashlib, html, json, re, sys
from pathlib import Path
from generate_underground_research_locales import ROOT, DIR, PACK, LANGS, AR
PAGE=ROOT/'underground-world-atlas.html'
PREFIX='au-atlas.'
BASE='2a48b85e351ec52f9c4fc225f0eac40bcc361996'
def record(v):return {'source':'ar','source_sha256':hashlib.sha256(v['ar'].encode()).hexdigest(),'translations':v}
def rows(doc):
    r={k:v['translations'] for k,v in doc['strings'].items() if not k.startswith(PREFIX)}
    def add(key,v):assert key not in r; r[key]=v
    for line in (DIR/'atlas.tsv').read_text().splitlines():
        key,*vals=line.split('|')
        assert len(vals)==18 and all(v.strip() for v in vals),key
        assert all(l in ('ar','fa') or not AR.search(v) for l,v in zip(LANGS,vals)),key
        add(PREFIX+key,dict(zip(LANGS,vals)))
    def a(key):return r[PREFIX+key]
    def derived(key,fn):add(PREFIX+key,{l:fn(l) for l in LANGS})
    derived('title',lambda l:r['au.common.atlas-link'][l].split(' · ',1)[1])
    # Original lens labels are retained as Arabic source, with the established graph translations.
    raw=(ROOT/'living-graph34-locales.js').read_text()
    keys=re.search(r"const keys='([^']+)'",raw)[1].split()
    graph={l:dict(zip(keys,re.search(r"^"+l+r":'([^\n]+)'",raw,re.M)[1].split('|'))) for l in LANGS}
    for key,ar in [('universe','الكون'),('motherboard','اللوحة الأم'),('neural','الشبكة العصبية'),('sky','السماء')]:
        derived(key,lambda l:ar if l=='ar' else graph[l][key])
    derived('placeholder',lambda l:'AU01 · '+r['au.au01.location'][l].split(' · ')[0]+' · Derinkuyu')
    # Source labels retain canonical names as aliases on the link.
    # Values are not inferred measurements. Preserve the original depths and units.
    def value(l,n,unit,approx=False,up=False):
        u={'ar':{'m':'م','km':'كم'},'fa':{'m':'متر','km':'کیلومتر'},'zh':{'m':'米','km':'公里'},'he':{'m':'מ׳','km':'ק״מ'},'hi':{'m':'मी','km':'किमी'},'uk':{'m':'м','km':'км'}}.get(l,{}).get(unit,unit)
        v=n+('' if l=='zh' else ' ')+u
        if approx:v=v+' '+a('approx')[l] if l in ('ar','fa','he','hi') else a('approx')[l]+('' if l=='zh' else ' ')+v
        return (a('up-to')[l]+('' if l=='zh' else ' ') if up else '')+v
    specs=[('0','m',False,False,'surface'),('7','m',True,False,'mithraeum'),('85','m',True,False,'derinkuyu'),('12','km',True,False,'deep-drilling'),('5–70','km',True,False,'crust'),('2900','km',True,True,'mantle'),('2900–5150','km',True,False,'outer'),('5150–6371','km',True,False,'inner')]
    for i,(n,u,approx,up,name) in enumerate(specs):
        derived('value-'+str(i),lambda l:value(l,n,u,approx,up))
        if i==5:r[PREFIX+'value-5']['ar']='حتى 2900 كم تقريباً'
        derived('layer-'+str(i),lambda l:a('value-'+str(i))[l]+' · '+(r['au.au04.title'][l] if name=='derinkuyu' else a(name)[l]))
        if i==5:r[PREFIX+'layer-5']['ar']='حتى نحو 2900 كم · الوشاح'
    return r
def pair(k,r):
    return ''.join(f'<span class="hsl-{l}" lang="{l}" dir="{"rtl" if l=="ar" else "ltr"}" data-lux-content-key="{k}" translate="no">{html.escape(r[k][l])}</span>' for l in ('ar','en'))
def bind(s,r):
    def p(k):return pair(k,r)
    def a(k):return p(PREFIX+k)
    def rep(old,new,count=1):
        nonlocal s
        assert s.count(old)==count,(old,s.count(old),count)
        s=s.replace(old,new)
    def opt(m):
        start,raw=m.groups();k=by_ar[html.unescape(raw)]
        return start+f' data-lux-ui-key="{k}" data-lux-bi-ignore translate="no">'+raw+'</option>'
    # Verify exact original card fields; Göbekli Tepe's distinct atlas wording has its own source rows.
    def card(m):
        c=m[0];code=re.search(r'data-code="([^"]+)',c)[1].lower()
        orig=re.search(r'<p class="au-en"[^>]*>([^<]+)</p>',c)
        c=c.replace(orig[0],'')
        c=c.replace('<article class="au-card"',f'<article class="au-card" data-au-search-alias="{html.escape(html.unescape(orig[1]),quote=True)}"')
        for tag,cls,key in [('h3','','title'),('p','au-place','location'),('p','au-summary','lead'),('p','au-depth','depth')]:
            t=f'<{tag}'+(f' class="{cls}"' if cls else '')+'>'
            mm=re.search(re.escape(t)+r'([^<]+)</'+tag+'>',c)
            k='au.'+code+'.'+key
            if code=='as01' and key!='title':k=PREFIX+'as01-'+{'location':'place','lead':'lead','depth':'depth'}[key]
            assert html.unescape(mm[1])==r[k]['ar'],(code,key,mm[1],r[k]['ar'])
            c=c.replace(mm[0],t+p(k)+f'</{tag}>')
        return c
    s,n=re.subn(r'<article class="au-card".*?</article>',card,s,flags=re.S);assert n==21
    rep('<p class="re-original" lang="en" dir="ltr" translate="no">The World Beneath Our Feet</p>','')
    # A source-keyed option remains plain text and retains its exact value.
    by_ar={v['ar']:k for k,v in r.items() if k.startswith(PREFIX) or k.startswith('au.common.') or k=='eti.12.reset'}
    s,n=re.subn(r'(<option value="[^"]*")>([^<]+)</option>',opt,s);assert n==12,n
    rep('placeholder="AU01 · مالطا · Derinkuyu"','placeholder="AU01 · مالطا · Derinkuyu" data-lux-ui-key="au-atlas.placeholder" data-lux-ui-attribute="placeholder" data-lux-bi-ignore translate="no"')
    # Place accessible names in audited paired leaves rather than static Arabic attributes.
    for attr,key,id in [('نوع الطبقة','layer-type','au-type-label'),('رسم تخطيطي مكبر للطبقات الأثرية قرب السطح','illustration','au-illustration-label')]:
        rep(f'aria-label="{attr}">',f'aria-labelledby="{id}"><span id="{id}" class="au-sr-only">'+a(key)+'</span>')
    # The detail panel is populated from the separate source store. Its changing
    # children must never be counted as persistent source leaves.
    rep('<h3>الأرض التي تحتفظ بالذاكرة</h3><p>اختر طبقة أو ملفاً لاستكشافه.</p>','')
    # Dynamic readout and result counts use a fixed number node, not re-translated user input.
    rep('<span class="au-depth-readout" id="au-depth-value">0 م · السطح</span>','<span class="au-depth-readout" id="au-depth-value" data-lux-bi-ignore>0 م · السطح</span>')
    rep('>21 ملفاً</p>','>'+a('dossiers')+': <b data-au-total dir="ltr">21</b></p>')
    # Localized content for every state is maintained in a non-visible source store.
    bodykeys=['surface-body','mithraeum-body','derinkuyu-body','drill-body','crust-body','mantle-body','outer-body','inner-body']
    sources=['detail-label','memory','arch-body','myth-detail','myth-body','surface-band','buried','rockcut','underground','context']+['layer-'+str(i) for i in range(8)]+bodykeys
    rep('</section>\n<section class="card"><h2>امتدادات الأطلس','<div hidden aria-hidden="true" data-au-copy-store>'+''.join(f'<div data-au-copy="{k}">'+a(k)+'</div>' for k in sources)+'</div></section>\n<section class="card"><h2>امتدادات الأطلس')
    # Localize all remaining unbound text leaves, leaving identifiers and SI units unchanged.
    main=re.search(r'<main\b.*?</main>',s,re.S)[0]
    # Source links preserve the exact English bibliographic labels in title attributes.
    for original,k in [('USGS · Inside the Earth','usgs'),('NASA · Earth facts','nasa')]:
        old='lang="en" dir="ltr" translate="no">'+original+'</a>'
        main=main.replace(old,'data-au-source-title="'+original+'" data-lux-canonical-source-label="en">'+a(k)+'</a>')
    by_ar.update({r['au.pg02.source1']['ar']:'au.pg02.source1',r['au.pg02.source2']['ar']:'au.pg02.source2'})
    # Source atoms for the geology scale were composed above.
    # Split the markup at tags, tracking already-bound spans and plain controls; no nested keyed leaves.
    parts=re.split(r'(<[^>]+>)',main)
    stack=[]
    for i,v in enumerate(parts):
        if v.startswith('<'):
            if v.startswith('</'):
                if stack:stack.pop()
            elif re.match(r'<[a-z]',v) and not re.match(r'<(?:input|img|br|hr|meta|link)\b',v):
                stack.append(v)
            continue
        raw=html.unescape(v.strip())
        if not raw or any('data-lux-content-key' in x or '<option' in x or 'id="au-depth-value"' in x for x in stack):continue
        if raw in by_ar:
            parts[i]=v.replace(v.strip(),p(by_ar[raw]),1)
        elif re.search(r'[\u0621-\u064A]',raw):
            raise AssertionError(('unbound',raw,stack[-2:]))
    new=''.join(parts)
    s=s.replace(re.search(r'<main\b.*?</main>',s,re.S)[0],new)
    total=new.count('data-lux-content-key=');ui=new.count('data-lux-ui-key=')
    rep('<main class="dossier re-dossier au-dossier">',f'<main class="dossier re-dossier au-dossier au-local-edition" translate="no" data-lux-local-editorial="paired" data-lux-editorial-count="{total}" data-lux-editorial-alt-count="0" data-lux-editorial-ui-count="{ui}" data-lux-meta-key="au-atlas.intro">')
    rep('</head>','<link rel="stylesheet" href="au-local-edition.css?v=1"></head>')
    rep('underground-atlas-v1.js?v=20261217au00','underground-atlas-v1.js?v=20270101au22')
    rep('living-graph34-entry.js?v=34','living-graph34-entry.js?v=35')
    rep('<script src="luxdot-language-polish.js?v=41815">','<script defer src="luxdot-locale-integrity.js?v=19"></script><script src="luxdot-language-polish.js?v=41816">')
    return s
def check(s,r):
    patt=r'<span class="hsl-ar"[^>]*data-lux-content-key="([^"]+)"[^>]*>([^<>]+)</span><span class="hsl-en"[^>]*data-lux-content-key="([^"]+)"[^>]*>([^<>]+)</span>'
    pairs=list(re.finditer(patt,s))
    for m in pairs:
        k,ar,k2,en=m.groups();assert k==k2 and html.unescape(ar)==r[k]['ar'] and html.unescape(en)==r[k]['en'],(k,ar,en)
    assert len(pairs)*2==s.count('data-lux-content-key=') and f'data-lux-editorial-count="{len(pairs)*2}"' in s
    assert s.count('data-lux-ui-key=')==13 and 'data-lux-editorial-ui-count="13"' in s
    assert s.count('data-au-copy=')==26
    cards=re.findall(r'<article class="au-card".*?</article>',s,re.S)
    assert len(cards)==21
    for c in cards:
        code=re.search(r'data-code="([^"]+)',c)[1].lower()
        assert 'data-lux-content-key="au.'+code+'.title"' in c and c.count('data-lux-content-key=')==14
    return len(pairs)
def main():
    d=json.loads(PACK.read_text());r=rows(d)
    s=PAGE.read_text()
    if '--bind' in sys.argv and 'au-local-edition' not in s:s=bind(s,r);PAGE.write_text(s)
    n=check(s,r)
    target={k:v for k,v in d['strings'].items() if not k.startswith(PREFIX)}
    target.update({k:record(v) for k,v in r.items() if k.startswith(PREFIX)})
    if '--check' in sys.argv:assert target==d['strings'],'stale AU00 locale pack'
    else:d['strings']=target;PACK.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
    print(f'AU00: 21 cards, {n} paired instances, 13 controls, 26 dynamic state entries, {sum(k.startswith(PREFIX) for k in r)} new rows × 18 languages')
if __name__=='__main__':main()
