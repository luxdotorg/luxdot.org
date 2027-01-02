#!/usr/bin/env python3
"""GI detailed dossier localization: source-pinned, paired, preserving references."""
import hashlib
import html
import json
import re
import sys
from pathlib import Path
from generate_islands_atlas_locales import ROOT, PACK, LANGS, AR, pair, record, catalogue

DIR=ROOT/'data/island-locales'
PREFIX='gi-dossier.'
NAMES={'gi02':'rapa-nui','gi03':'hashima','gi04':'sable','gi05':'island-of-dolls','gi06':'java','gi14':'hy-brasil','gi11':'bla-jungfrun','gi12':'hormuz','gi13':'isle-of-wight','gi21':'euboea','gi17':'mannar','gi18':'pitcairn','gi19':'mangareva','gi20':'borneo','gi07':'bikini-atoll','gi08':'tarawa','gi09':'iwo-to','gi10':'okinawa','gi16':'daksa'}
SHARED={
 'atlas-show':'اعرض على أطلس LuxDot',
 'detail-map':'الخريطة التفصيلية · OpenStreetMap',
 'limits-heading':'الرواية والتفسير وحدود الدليل',
 'source-note':'القراءة المرجعية الحالية ليست مراجعة أكاديمية نهائية. تُراجع الروابط والاستنتاجات عند ظهور أدلة جديدة.',
 'threads':'خيوط البحث المتقاطعة',
 'thread-note':'ارتباطات موضوعية للمقارنة، لا ادعاء اتصال مباشر.',
 'lab-link':'RC01 · منهج التحقق',
}
COMMON=('au.common.research','au.common.documented-heading','au.common.plan-heading','au.common.sources','au.au02.source1',
 'gi-atlas.crumb','gi-atlas.reference','gi-atlas.edition','gi-atlas.nature','gi-atlas.heritage','gi-atlas.memory','gi-atlas.folklore')
LINKS=re.compile(r'\b(?:href|src)="[^"]+"')
PATT=re.compile(r'<span class="hsl-ar"[^>]*data-lux-content-key="([^"]+)"[^>]*>([^<>]+)</span><span class="hsl-en"[^>]*data-lux-content-key="([^"]+)"[^>]*>([^<>]+)</span>')
META=re.compile(r'<meta name="description" content="([^"]*)">')
def read_rows(doc):
    rows={k:v['translations'] for k,v in doc['strings'].items() if not k.startswith(PREFIX)}
    for line in (DIR/'dossiers.tsv').read_text().splitlines():
        key,*v=line.split('|')
        k=PREFIX+key
        assert k not in rows and len(v)==18 and all(x.strip() for x in v),key
        assert all(l in ('ar','fa') or not AR.search(x) for l,x in zip(LANGS,v)),key
        rows[k]=dict(zip(LANGS,v))
    corrections=json.loads((ROOT/'data/locale-corrections.json').read_text())['shared']
    for k,ar in SHARED.items():
        row=corrections[ar]['translations'];assert row['ar']==ar and set(row)==set(LANGS)
        rows[PREFIX+k]=row
    for d in catalogue():
        code=d['code'];row=rows['gi-atlas.'+code.lower()+'.title']
        rows[PREFIX+code.lower()+'.link']={l:code+' · '+v for l,v in row.items()}
    return rows
def scoped(rows,code):
    keys=list(COMMON)+[k for k in rows if k.startswith(PREFIX) and (not re.match(r'gi-dossier.gi\d+\.',k) or k.endswith('.link') or k.startswith(PREFIX+code+'.'))]
    keys += ['gi-atlas.'+code+'.'+f for f in ('title','summary','location')]
    return {rows[k]['ar']:k for k in keys}
def bind(s,code,rows):
    main=re.search(r'<main\b.*?</main>',s,re.S)[0]
    # The unlocalized English subtitle repeats the canonical title; use its source-pinned pair instead.
    m=re.search(r'<p class="re-original"[^>]*>([^<]+)</p>',main)
    assert m and html.unescape(m[1])==rows['gi-atlas.'+code+'.title']['en']
    b=main.replace(m[0],'')
    by_ar=scoped(rows,code)
    parts=re.split(r'(<[^>]+>)',b)
    for i,raw in enumerate(parts):
        if raw.startswith('<'):continue
        v=html.unescape(raw.strip())
        if AR.search(v):
            assert v in by_ar,(code,v)
            parts[i]=raw.replace(raw.strip(),pair(by_ar[v],rows),1)
    b=''.join(parts)
    b=re.sub(r'(<a href="https://www.openstreetmap.org/[^"]+"[^>]*)(>)(?=<span class="hsl-ar")',r'\1 data-lux-canonical-source-label="ar"\2',b)
    total=b.count('data-lux-content-key=')
    b=b.replace('<main class="dossier re-dossier gi-dossier">',f'<main class="dossier re-dossier gi-dossier gi-local-edition" translate="no" data-lux-local-editorial="paired" data-lux-editorial-count="{total}" data-lux-editorial-alt-count="0" data-lux-meta-key="gi-atlas.{code}.summary">')
    out=s.replace(main,b)
    out=out.replace('</head>','<link rel="stylesheet" href="gi-local-edition.css?v=1"></head>')
    # Explicit loader precedes general deferred content loader.
    out=out.replace('<script defer src="content-language-core.js?v=lx28">','<script defer src="luxdot-locale-integrity.js?v=24"></script><script defer src="content-language-core.js?v=lx28">')
    assert all(x in LINKS.findall(out) for x in LINKS.findall(s)),code
    assert re.findall(r'<a\b[^>]*href="([^"]+)"',out)==re.findall(r'<a\b[^>]*href="([^"]+)"',s)
    return out
def validate(s,code,rows,baseline):
    main=re.search(r'<main\b.*?</main>',s,re.S)[0]
    assert 'data-lux-local-editorial="paired"' in main
    pairs=list(PATT.finditer(main))
    assert len(pairs)*2==main.count('data-lux-content-key=') and f'data-lux-editorial-count="{len(pairs)*2}"' in main
    assert 'data-lux-editorial-alt-count="0"' in main and 'data-lux-meta-key="gi-atlas.'+code+'.summary"' in main
    assert html.unescape(META.search(s)[1])==rows['gi-atlas.'+code+'.summary']['ar']
    for m in pairs:
        k,ar,k2,en=m.groups()
        assert k==k2 and k in rows and html.unescape(ar)==rows[k]['ar'] and html.unescape(en)==rows[k]['en'],(code,k)
    # No remaining unbound Arabic prose (source titles/IDs and coordinates are preserved).
    rest=PATT.sub('',main)
    assert not AR.search(re.sub(r'<[^>]+>','',rest)),code
    assert {PREFIX+code+'.'+f for f in ('documented','limits','plan')}<={m[1] for m in pairs}
    assert '<p class="re-original"' not in main
    assert re.search(r'luxdot-locale-integrity\.js\?v=2[1234]',s).start()<s.index('content-language-core.js')
    assert re.findall(r'<a\b[^>]*href="([^"]+)"',main)==baseline['links']
    assert [html.unescape(m[2]) for m in pairs]==baseline['arabic'],(code,'source order changed')
    assert re.findall(r'<a\b[^>]*translate="no"[^>]*>([^<>]+)</a>',main)==baseline['citations']
    assert re.findall(r'<span dir="ltr" translate="no">([^<>]+)</span>',main)==baseline['coordinates']
    if code=='gi14':assert not baseline['coordinates'] and not any('openstreetmap' in x for x in baseline['links'])
    return len(pairs)
def main():
    doc=json.loads(PACK.read_text()); rows=read_rows(doc)
    baseline_file=DIR/'dossiers-source.json'
    baseline=json.loads(baseline_file.read_text()) if baseline_file.exists() else {}
    used=set()
    counts={}
    for code,name in NAMES.items():
        p=ROOT/('island-'+name+'.html')
        s=p.read_text()
        if '--bind' in sys.argv and 'data-lux-local-editorial=' not in s:
            origin=re.search(r'<main\b.*?</main>',s,re.S)[0]
            vals=[html.unescape(x.strip()) for x in re.split(r'<[^>]+>',origin) if AR.search(html.unescape(x.strip()))]
            baseline[code]={'arabic':vals,'links':re.findall(r'<a\b[^>]*href="([^"]+)"',origin),'citations':re.findall(r'<a\b[^>]*translate="no"[^>]*>([^<>]+)</a>',origin),'coordinates':re.findall(r'<span dir="ltr" translate="no">([^<>]+)</span>',origin)}
            s=bind(s,code,rows)
            p.write_text(s)
        counts[code]=validate(s,code,rows,baseline[code])
        used.update(m[1] for m in PATT.finditer(s))
    if '--bind' in sys.argv:baseline_file.write_text(json.dumps(baseline,ensure_ascii=False,indent=2)+'\n')
    assert set(baseline)==set(NAMES)
    target={k:v for k,v in doc['strings'].items() if not k.startswith(PREFIX)}
    ordered=[k for k in doc['strings'] if k.startswith(PREFIX) and k in used]+sorted(k for k in used if k.startswith(PREFIX) and k not in doc['strings'])
    target.update({k:record(rows[k]) for k in ordered})
    assert all(PREFIX+line.split('|')[0] in target for line in (DIR/'dossiers.tsv').read_text().splitlines())
    if '--check' in sys.argv:assert doc['strings']==target,'stale GI dossier locale pack'
    else:doc['strings']=target;PACK.write_text(json.dumps(doc,ensure_ascii=False,indent=2)+'\n')
    print(f'GI detailed dossiers: {len(counts)} files, {sum(counts.values())} source-paired instances, {sum(k.startswith(PREFIX) for k in target)} new rows ×18 languages; original sources and coordinates unchanged')
if __name__=='__main__':main()
