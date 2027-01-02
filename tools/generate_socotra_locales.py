#!/usr/bin/env python3
"""Source-pinned 18-language Socotra expanded dossier. Never rewrite citations."""
import html,json,re,sys
from generate_islands_atlas_locales import ROOT,PACK,LANGS,AR,record,pair
D=ROOT/'data/island-locales'
P=ROOT/'island-socotra.html'
PREFIX='gi-socotra.'
ALIASES={'01':'au.as01.graph','02':'gi-atlas.crumb','03':'au.as01.edition','09':'au.as01.gallery-license','17':'au.as01.videos','18':'au.as01.sources','23':'gi-dossier.detail-map','43':'au.as01.hypothesis-limits','61':'au-atlas.islands','64':'gi-dossier.gi12.link','65':'gi-dossier.lab-link'}
SRC=re.compile(r'<span class="hsl-ar" lang="ar" dir="rtl">([^<>]+)</span><span class="hsl-en" lang="en" dir="ltr">([^<>]+)</span>')
BOUND=re.compile(r'<span class="hsl-ar"[^>]*data-lux-content-key="gi-socotra\.([^"]+)"[^>]*>([^<>]+)</span><span class="hsl-en"[^>]*data-lux-content-key="gi-socotra\.([^"]+)"[^>]*>([^<>]+)</span>')
LINKS=re.compile(r'\b(?:href|src)="[^"]+"')
IDS=re.compile(r'\bid="[^"]+"')
META=re.compile(r'<meta name="description" content="([^"]*)"')
def main():
    pinned=json.loads((D/'socotra-source.json').read_text())
    fields={r['id']:r for r in pinned['fields']}
    doc=json.loads(PACK.read_text())
    translations={}
    authored={}
    for f in ('socotra-short.tsv','socotra-prose.tsv'):
        for line in (D/f).read_text().splitlines():
            k,*vals=line.split('|')
            assert k not in authored and k in fields and k not in ALIASES and len(vals)==16 and all(v.strip() for v in vals),k
            if k in {'41','45'}: vals=[v.rstrip()+' ' for v in vals]  # Inline strong labels require a trailing separator.
            authored[k]=dict(zip(LANGS[2:],vals))
    assert set(authored)|set(ALIASES)==set(fields)
    for k,f in fields.items():
        row=doc['strings'][ALIASES[k]]['translations'].copy() if k in ALIASES else authored[k]
        row.update(ar=f['ar'],en=f['en'])
        assert set(row)==set(LANGS) and all(v.strip() for v in row.values())
        assert all(l in ('ar','fa') or not AR.search(v) for l,v in row.items()),k
        translations[PREFIX+k]=row
    s=P.read_text()
    m=re.search(r'<main\b.*?</main>',s,re.S)[0]
    if '--bind' in sys.argv and 'data-lux-local-editorial=' not in m:
        by={(f['ar'],f['en']):k for k,f in fields.items()}
        assert [by[html.unescape(a),html.unescape(e)] for a,e in SRC.findall(m)]==pinned['instances']
        def bind(x):
            k=by[html.unescape(x[1]),html.unescape(x[2])]
            return pair(PREFIX+k,translations)
        b=SRC.sub(bind,m)
        for k in pinned['alt']:
            r=fields[k]
            old='alt="'+html.escape(r['ar']+' / '+r['en'],quote=True)+'"'
            new='alt="'+html.escape(r['ar'],quote=True)+'" data-lux-alt-key="'+PREFIX+k+'"'
            assert b.count(old)==1,k
            b=b.replace(old,new)
        b=b.replace('<main id="hsl-main" class="hsl-shell enrich-shell">',f'<main id="hsl-main" class="hsl-shell enrich-shell gi-local-edition" translate="no" data-lux-local-editorial="paired" data-lux-editorial-count="{len(pinned["instances"])*2}" data-lux-editorial-alt-count="3" data-lux-meta-key="{PREFIX}82">')
        s=s.replace(m,b)
        s=s.replace('</head>','<link rel="stylesheet" href="gi-local-edition.css?v=1"></head>')
        s=s.replace('<script src="site-shell.js?v=lx28">','<script defer src="luxdot-locale-integrity.js?v=25"></script><script src="site-shell.js?v=lx28">')
        P.write_text(s)
        m=b
    matches=BOUND.findall(m)
    assert [k for k,a,k2,e in matches]==pinned['instances']
    for k,a,k2,e in matches:
        assert k==k2 and (html.unescape(a),html.unescape(e))==(fields[k]['ar'],fields[k]['en']),k
    assert len(matches)*2==m.count('data-lux-content-key=')
    assert f'data-lux-editorial-count="{len(matches)*2}"' in m
    assert 'data-lux-editorial-alt-count="3"' in m
    assert 'data-lux-meta-key="gi-socotra.82"' in m
    for k in pinned['alt']:
        assert 'alt="'+html.escape(fields[k]['ar'],quote=True)+'" data-lux-alt-key="'+PREFIX+k+'"' in m,k
    assert html.unescape(META.search(s)[1])==fields['82']['ar']
    assert LINKS.findall(m)==pinned['links'] and IDS.findall(m)==pinned['ids']
    assert not AR.search(re.sub(r'<[^>]+>','',BOUND.sub('',m)))
    expected={k:v for k,v in doc['strings'].items() if not k.startswith(PREFIX)}
    expected.update({k:record(v) for k,v in translations.items()})
    if '--check' in sys.argv:assert doc['strings']==expected,'Run generator'
    else:
        doc['strings']=expected
        PACK.write_text(json.dumps(doc,ensure_ascii=False,indent=2)+'\n')
    print(f'Socotra: {len(fields)} fields × 18 locales; {len(matches)} paired instances, 3 image alt labels, 1 meta description; all source links and IDs pinned.')
if __name__=='__main__':main()
