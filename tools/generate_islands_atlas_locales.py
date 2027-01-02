#!/usr/bin/env python3
"""Bind and validate GI00's 20 source-pinned entries and interactive atlas controls."""
import hashlib, html, json, re, sys
from generate_underground_research_locales import ROOT, PACK, LANGS, AR
DIR=ROOT/'data/island-locales'
PAGE=ROOT/'mysterious-islands-atlas.html'
SCRIPT=ROOT/'islands-atlas-v1.js'
PREFIX='gi-atlas.'
SHARED=['au.common.research','au.common.atlas-link','au.common.lab-link','au-atlas.universe','au-atlas.motherboard','au-atlas.neural','au-atlas.sky','au-atlas.read','au-atlas.dossiers','au-atlas.all-regions','au-atlas.europe','au-atlas.frontier']
COPY=['choose','hover','reset-selection','open-file','detail-map','map-label','map-tools','zoom-in','zoom-out','atlantic-label','indian','pacific']
def record(v):return {'source':'ar','source_sha256':hashlib.sha256(v['ar'].encode()).hexdigest(),'translations':v}
def catalogue():
    return json.loads(re.search(r'const data=(\[.*?\]);',SCRIPT.read_text(),re.S)[1])
def rows(doc):
    r={k:v['translations'] for k,v in doc['strings'].items() if not k.startswith(PREFIX)}
    for f in ('atlas.tsv','cards.tsv'):
        for line in (DIR/f).read_text().splitlines():
            key,*vals=line.split('|'); k=PREFIX+key
            assert k not in r and len(vals)==18 and all(v.strip() for v in vals),key
            assert all(l in ('ar','fa') or not AR.search(v) for l,v in zip(LANGS,vals)),key
            r[k]=dict(zip(LANGS,vals))
    r[PREFIX+'crumb']={l:'GI00 · '+r[PREFIX+'title'][l] for l in LANGS}
    r[PREFIX+'placeholder']={l:'GI01 · '+r[PREFIX+'gi01.title'][l]+'…' for l in LANGS}
    r[PREFIX+'placeholder']['ar']='GI01، سقطرى، Socotra…'
    # The source data is the immutable editorial/geometry baseline, not a second language authority.
    data=catalogue()
    assert len(data)==20 and len([d for d in data if d['lat'] is not None])==19
    assert {d['code'] for d in data if d['lat'] is None}=={'GI14'}
    assert not {'GI15','GI22'}&{d['code'] for d in data}
    for d in data:
        k=PREFIX+d['code'].lower()+'.'
        for f,v in [('title',d['ar']),('location',d['location']),('summary',d['summary'])]:
            assert r[k+f]['ar']==v,(k,f)
        assert r[k+'title']['en']==d['en'],k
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
    def card(m):
        c=m[0];code=re.search(r'data-gi-code="([^"]+)',c)[1].lower(); k=PREFIX+code+'.'
        d=next(x for x in catalogue() if x['code'].lower()==code)
        h=re.search(r'(<h3><a href="[^"]+">)([^<]+)(</a></h3>)',c);assert html.unescape(h[2])==d['ar']
        c=c.replace(h[0],h[1]+p(k+'title')+h[3])
        orig=re.search(r'<div lang="en" translate="no" dir="ltr" class="gi-en">([^<]+)</div>',c)
        assert html.unescape(orig[1])==d['en'];c=c.replace(orig[0],'')
        c=c.replace('<article class="re-file gi-card"',f'<article class="re-file gi-card" data-gi-search-alias="{html.escape(d["en"],quote=True)}"')
        for field,pattern in [('location',r'(<p class="gi-location">)([^<]+)(</p>)'),('summary',r'(<p>)([^<]+)(</p>)')]:
            mm=re.search(pattern,c);assert html.unescape(mm[2])==d[field];c=c.replace(mm[0],mm[1]+p(k+field)+mm[3])
        return c
    s,n=re.subn(r'<article class="re-file gi-card".*?</article>',card,s,flags=re.S);assert n==20
    rep('<p class="re-original" lang="en" dir="ltr" translate="no">Mystery Islands Atlas</p>','')
    rep('<div id="gi-selected" class="gi-selected" aria-live="polite"><div><strong>اختر نقطة لعرض الملف</strong><p>لا تُفتح الأبحاث تلقائياً عند المرور فوق النقاط.</p></div></div>','<div id="gi-selected" class="gi-selected" aria-live="polite" data-lux-bi-ignore></div>')
    rep('>20 ملفاً</output>','>'+p('au-atlas.dossiers')+': <b data-gi-total dir="ltr">20</b></output>')
    rep('placeholder="GI01، سقطرى، Socotra…"','placeholder="GI01، سقطرى، Socotra…" data-lux-ui-key="gi-atlas.placeholder" data-lux-ui-attribute="placeholder" data-lux-bi-ignore translate="no"')
    rep('<span class="re-code" translate="no">GI15</span> و<span class="re-code" translate="no">GI22</span> ينتظران تثبيت هوية المكان؛ لا إحداثيات أو معلومات منشورة قبل التحقق.',a('reserved-note'))
    by_ar={r[k]['ar']:k for k in SHARED}
    by_ar.update({v['ar']:k for k,v in r.items() if k.startswith(PREFIX) and not re.match(r'gi-atlas.gi\d+\.',k)})
    def opt(m):
        start,raw=m.groups();k=by_ar[html.unescape(raw)]
        return start+f' data-lux-ui-key="{k}" data-lux-bi-ignore translate="no">'+raw+'</option>'
    s,n=re.subn(r'(<option value="[^"]*")>([^<]+)</option>',opt,s);assert n==13,n
    # Keep Natural Earth's exact source label in the evidence index.
    rep('rel="noopener noreferrer">Made with Natural Earth · 1:110m</a>','rel="noopener noreferrer" data-lux-canonical-source-label="en">'+a('attribution')+'</a>')
    # SVG labels live in SVG and are populated by JS (no HTML spans inside SVG).
    for old,k in [('PACIFIC','pacific'),('ATLANTIC','atlantic-label'),('INDIAN','indian')]:
        s,n=re.subn(r'(<text x="[^"]+" y="[^"]+")>'+old+r'</text>',lambda m:m[1]+f' data-gi-ocean="{k}">'+old+'</text>',s);assert n==(2 if old=='PACIFIC' else 1)
    main=re.search(r'<main\b.*?</main>',s,re.S)[0]
    # Translate remaining original prose. Keep exact machine IDs, SVG geometry and controls.
    parts=re.split(r'(<[^>]+>)',main);stack=[]
    for i,v in enumerate(parts):
        if v.startswith('<'):
            if v.startswith('</'):
                name=re.match(r'</([^ >]+)',v)[1]
                for n in range(len(stack)-1,-1,-1):
                    if stack[n][0]==name:del stack[n:];break
            elif re.match(r'<[a-z]',v) and not v.endswith('/>'):
                name=re.match(r'<([^ >]+)',v)[1]
                if name not in {'input','img','br','hr','meta','link'}:stack.append((name,v))
            continue
        raw=html.unescape(v.strip())
        if not raw or any(n in ('svg','option','script') or 'data-lux-content-key' in tag for n,tag in stack):continue
        if raw in by_ar:
            parts[i]=v.replace(v.strip(),p(by_ar[raw]),1)
        elif AR.search(raw):raise AssertionError(('unbound',raw,stack[-2:]))
    new=''.join(parts)
    # Dynamic labels are keyed persistent leaves in a hidden source store.
    new=new.replace('</main>','<div hidden aria-hidden="true" data-gi-copy-store>'+''.join(f'<div data-gi-copy="{k}">'+a(k)+'</div>' for k in COPY)+'</div></main>')
    s=s.replace(main,new)
    total=new.count('data-lux-content-key=');ui=new.count('data-lux-ui-key=')
    rep('<main class="dossier re-dossier gi-dossier">',f'<main class="dossier re-dossier gi-dossier gi-local-edition" translate="no" data-lux-local-editorial="paired" data-lux-editorial-count="{total}" data-lux-editorial-alt-count="0" data-lux-editorial-ui-count="{ui}" data-lux-meta-key="gi-atlas.intro">')
    rep('</head>','<link rel="stylesheet" href="gi-local-edition.css?v=1"></head>')
    rep('islands-atlas-v1.js?v=20261217gi00','islands-atlas-v1.js?v=20270101gi23')
    rep('living-graph34-entry.js?v=34','living-graph34-entry.js?v=35')
    rep('<script src="luxdot-language-polish.js?v=41815">','<script defer src="luxdot-locale-integrity.js?v=20"></script><script src="luxdot-language-polish.js?v=41816">')
    return s
def check(s,r):
    patt=r'<span class="hsl-ar"[^>]*data-lux-content-key="([^"]+)"[^>]*>([^<>]+)</span><span class="hsl-en"[^>]*data-lux-content-key="([^"]+)"[^>]*>([^<>]+)</span>'
    pairs=list(re.finditer(patt,s))
    for m in pairs:
        k,ar,k2,en=m.groups();assert k==k2 and html.unescape(ar)==r[k]['ar'] and html.unescape(en)==r[k]['en'],(k,ar,en)
    assert len(pairs)*2==s.count('data-lux-content-key=') and f'data-lux-editorial-count="{len(pairs)*2}"' in s
    assert s.count('data-lux-ui-key=')==14 and 'data-lux-editorial-ui-count="14"' in s
    assert s.count('data-gi-copy=')==len(COPY) and s.count('data-gi-ocean=')==4
    cards=re.findall(r'<article class="re-file gi-card".*?</article>',s,re.S)
    assert len(cards)==20
    data={d['code']:d for d in catalogue()}
    for c in cards:
        code=re.search(r'data-gi-code="([^"]+)',c)[1];d=data[code]
        for field in ('title','location','summary'):assert f'data-lux-content-key="{PREFIX}{code.lower()}.{field}"' in c
        assert c.count('data-lux-content-key=')==12 and c.count(f'href="{d["href"]}"')==2
        assert ('data-gi-locate=' in c)==(d['lat'] is not None)
    pins=re.findall(r'<g class="gi-pin [^>]+data-pin="([^"]+)"',s)
    assert set(pins)=={d['code'] for d in data.values() if d['lat'] is not None} and len(pins)==19
    return len(pairs)
def main():
    d=json.loads(PACK.read_text());r=rows(d)
    s=PAGE.read_text()
    if '--bind' in sys.argv and 'gi-local-edition' not in s:s=bind(s,r);PAGE.write_text(s)
    n=check(s,r)
    target={k:v for k,v in d['strings'].items() if not k.startswith(PREFIX)}
    target.update({k:record(v) for k,v in r.items() if k.startswith(PREFIX)})
    if '--check' in sys.argv:assert target==d['strings'],'stale GI00 locale pack'
    else:d['strings']=target;PACK.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
    print(f'GI00: 20 cards, 19 pins, {n} paired instances, 14 controls, {len(COPY)} dynamic labels, {sum(k.startswith(PREFIX) for k in r)} new rows × 18 languages')
if __name__=='__main__':main()
