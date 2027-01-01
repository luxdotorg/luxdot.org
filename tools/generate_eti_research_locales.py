#!/usr/bin/env python3
"""Source-pinned 18-language editorial editions for the ETI foundational dossiers."""
from collections import Counter
import hashlib, html, json, re, sys
from pathlib import Path
from html.parser import HTMLParser
ROOT=Path(__file__).resolve().parents[1]
DIR=ROOT/'data/eti-locales'
PACK=ROOT/'data/content-locales/index.json'
LANGS='ar en nl de fr es tr uk pl he fa hi id zh pt sw ku jv'.split()
AR=re.compile(r'[\u0621-\u064A\u0671-\u06D3]')
PAGES=[f'{n:02}' for n in range(1,13)]
def load():
    rows={}
    for file in ('common','dossiers','topics'):
        for line in (DIR/(file+'.tsv')).read_text().splitlines():
            key,*vals=line.split('|')
            if file=='common':key='common.'+key
            assert key not in rows and len(vals)==18 and all(v.strip() for v in vals),key
            assert all(l in ('ar','fa') or not AR.search(v) for l,v in zip(LANGS,vals)),key
            rows[key]=dict(zip(LANGS,vals))
    for n in PAGES:
        rows[n+'.reference']={l:rows[n+'.title'][l]+' · '+rows['common.reference'][l] for l in LANGS}
        # Metadata is the exact body text; keep the same source hash.
        rows[n+'.meta']=rows[n+'.body'].copy()
    return rows
def entries(rows):
    return {'eti.'+k:{'source':'ar','source_sha256':hashlib.sha256(v['ar'].encode()).hexdigest(),'translations':v} for k,v in rows.items()}
def pair(k,rows):
    return ''.join(f'<span class="hsl-{l}" lang="{l}" dir="{"rtl" if l=="ar" else "ltr"}" data-lux-content-key="eti.{k}" translate="no">{html.escape(rows[k][l])}</span>' for l in ('ar','en'))
def bind(original,n,rows):
    # Transform the original paired edition instead of reconstructing content or links.
    text=original
    def rep(old,new,count=1):
        nonlocal text
        assert text.count(old)==count,(n,old,text.count(old),count)
        text=text.replace(old,new)
    def both(k):return pair(k,rows)
    def mixed(k,old=None,count=1):rep(old or rows[k]['ar']+' · '+rows[k]['en'],both(k),count)
    for k in ('research','philosophy','space','observatory','status','related','method'):
        mixed('common.'+k, 'الفضاء · ETI' if k=='space' else None)
    mixed('common.corrections','اعترض · صحّح / Corrections')
    rep('aria-label="Research navigation"', 'aria-labelledby="eti-nav-label"')
    rep('<nav class="lx-crumb" aria-labelledby="eti-nav-label">','<nav class="lx-crumb" aria-labelledby="eti-nav-label"><span id="eti-nav-label" class="eti-sr-only">'+both('common.navigation')+'</span>')
    # Align two short English source leaves with the fuller authored Arabic.
    if n=='09' and '<small lang="en">Giza</small>' in text:
        rep('<small lang="en">Giza</small>','<small lang="en">Giza pyramids</small>')
    if n=='12' and 'The probability of intelligent life remains unknown.' not in text:
        rep('The Drake equation structures uncertainties; it is not a census of civilizations.',
            'The Drake equation structures uncertainties; it is not a census of civilizations. The probability of intelligent life remains unknown.')
    title=rows[n+'.title']
    rep(f'<h1>{html.escape(title["ar"])}<span lang="en" dir="ltr">{html.escape(title["en"])}</span></h1>',f'<h1>{both(n+".title")}</h1>')
    for k in (n+'.question',n+'.body','common.note')+((n+'.roswell',) if n=='03' else ((n+'.caution',) if n=='12' else ())):
        r=rows[k]
        # Accept the source's exact HTML entity spelling, not a modified sentence.
        matches=[m.group(0) for m in re.finditer(r'<span lang="ar" dir="rtl">([^<]+)</span><span lang="en" dir="ltr">([^<]+)</span>',text)
                 if html.unescape(m[1])==r['ar'] and html.unescape(m[2])==r['en']]
        assert len(matches)==1,(n,k,matches)
        rep(matches[0],both(k))
    for k in ('common.understanding','common.leads','common.sources')+((n+'.example',) if n=='03' else ((n+'.archives',) if n=='04' else ((n+'.lab',) if n=='12' else ()))):
        r=rows[k]
        rep(f'{html.escape(r["ar"],quote=False)} <small lang="en" dir="ltr">{html.escape(r["en"],quote=False)}</small>',both(k))
    records=re.findall(r'<article class="lx-entry" id="(r\d+)"><h3>([^<]+)<small lang="en">([^<]+)</small></h3>',text)
    assert len(records)==sum(k.startswith(n+'.r') and k[len(n)+2:].isdigit() for k in rows),(n,records)
    for r,a,e in records:
        k=n+'.'+r
        assert html.unescape(e).strip()==rows[k]['en'],(k,e)
        if AR.search(a):
            # One terminology correction: the source English names Dyson swarms,
            # not a solid Dyson sphere. Pin the corrected Arabic label explicitly.
            expected='كرة دايسون' if k=='06.r5' else rows[k]['ar']
            assert html.unescape(a).strip()==expected,(k,a)
        rep(f'<h3>{a}<small lang="en">{e}</small></h3>',f'<h3>{both(k)}</h3>')
    mixed('common.hypothesis' if n=='07' else 'common.verification',count=len(records))
    if n=='12':
        # Keep the existing calculator and its exact control parameters. Bind its
        # labels, dynamic result caption, reset button and caution as editorial leaves.
        old_labels={'result':'Model result','rate':'Star formation per year','planets':'Stars with planets',
                   'suitable':'Suitable planets per system','life':'Life develops',
                   'intelligence':'Intelligence develops','technology':'Detectable technology',
                   'lifetime':'Detectable lifetime in years','reset':'Reset'}
        for key,source in old_labels.items():
            k='12.'+key
            rep(rows[k]['ar']+' / '+source,both(k))
    # Preserve the exact canonical bibliographic title collected by the evidence register.
    labels={rows[n+'.reference']['en']:n+'.reference',rows['common.nasa-study']['en']:'common.nasa-study'}
    if n in ('03','04'):labels[rows['common.aaro-report']['en']]='common.aaro-report'
    if n=='04':labels.update({'CIA Reading Room':'04.r3','FBI Vault':'04.r4'})
    for label,k in labels.items():
        pattern=r'(<a class="lx-source"[^>]+)>'+re.escape(html.escape(label,quote=False))+r'</a>'
        text,num=re.subn(pattern,lambda m:m[1]+' data-lux-canonical-source-label="en">'+both(k)+'</a>',text)
        assert num==1,(n,label,num)
    # Fixed institution name and standard catalogue identifiers are not prose.
    if n=='04':
        pattern=r'(<a class="lx-source" href="https://www.cnes-geipan.fr/"[^>]+)>CNES GEIPAN</a>'
        text,num=re.subn(pattern,r'\1 lang="en" dir="ltr" translate="no" data-lux-original data-lux-source-ref="https://www.cnes-geipan.fr/">CNES GEIPAN</a>',text);assert num==1
    main=re.search(r'<main\b.*?</main>',text,re.S).group(0)
    count=main.count('data-lux-content-key=')
    rep('<main class="lx-atlas" translate="no">',f'<main class="lx-atlas eti-local-edition" translate="no" data-lux-local-editorial="paired" data-lux-editorial-count="{count}" data-lux-editorial-alt-count="0" data-lux-meta-key="eti.{n}.meta">')
    rep('<title>'+html.escape(title['ar'])+' · '+html.escape(title['en'])+' · LuxDot</title>','<title>'+html.escape(title['ar'])+' · LuxDot</title>')
    rep('</head>','<link rel="stylesheet" href="eti-local-edition.css?v=1"></head>')
    version=17
    rep('<script src="luxdot-language-polish.js?v=41815">',f'<script defer src="luxdot-locale-integrity.js?v={version}"></script><script src="luxdot-language-polish.js?v=41815">')
    return text
class Audit(HTMLParser):
    void=set('area base br col embed hr img input link meta param source track wbr'.split())
    def __init__(self,n,rows):super().__init__(convert_charrefs=True);self.stack=[];self.n=n;self.rows=rows;self.seen=Counter()
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if tag not in self.void:self.stack.append((tag,attrs))
    def handle_endtag(self,tag):
        if self.stack and self.stack[-1][0]==tag:self.stack.pop()
    def handle_data(self,d):
        v=d.strip()
        if not v or not any(t=='main' for t,_ in self.stack):return
        keyed=[a for _,a in self.stack if a.get('data-lux-content-key')]
        if keyed:
            a=keyed[-1];k=a['data-lux-content-key'].removeprefix('eti.')
            assert k in self.rows and v==self.rows[k][a['lang']],(k,v)
            self.seen[k,a['lang']]+=1
        else:
            if self.n=='12' and any('data-drake' in a for _,a in self.stack):
                # The formula and numerical outputs are locale-neutral model values.
                if v in {'N = R* × fₚ × nₑ × fₗ × fᵢ × f꜀ × L','·'}:return
                if any(t=='output' or 'data-drake-output' in a for t,a in self.stack):
                    assert re.fullmatch(r'\d+(?:\.\d+)?',v),v
                    return
            assert v in {'LUXDOT · ETI-'+self.n,'LX-ETI','LX-PHI','LX-MO','SLS · LKI','2026-12-18 · ZX'+self.n,'CNES GEIPAN'},(self.n,v)
def check(text,n,rows):
    a=Audit(n,rows);a.feed(text)
    pairs=re.findall(r'<span class="hsl-ar"[^>]*data-lux-content-key="([^"]+)"[^>]*>[^<>]+</span><span class="hsl-en"[^>]*data-lux-content-key="([^"]+)"[^>]*>[^<>]+</span>',text)
    assert pairs and all(a==b for a,b in pairs),(n,pairs)
    assert sum(a.seen.values())==len(pairs)*2 and f'data-lux-editorial-count="{len(pairs)*2}"' in text
    shared={k for k in rows if k.startswith('common.') and k not in ('common.reference','common.aaro-report','common.hypothesis','common.verification')}
    shared.add('common.hypothesis' if n=='07' else 'common.verification')
    if n in ('03','04'):shared.add('common.aaro-report')
    assert {k for k,l in a.seen}=={k for k in rows if k.startswith(n+'.') and not k.endswith('.meta')}|shared,(n,a.seen)
    assert a.seen['common.hypothesis','ar']==(14 if n=='07' else 0), (n,'hypothesis status')
    assert f'data-lux-meta-key="eti.{n}.meta"' in text
    assert re.search(r'<meta name="description" content="'+re.escape(html.escape(rows[n+'.body']['ar'],quote=True))+r'">',text)
    assert 'luxdot-locale-integrity.js?v=17' in text
    return len(pairs)
def main():
    rows=load()
    if '--bind' in sys.argv:
        for n in PAGES:
            f=ROOT/f'eti-{n}.html';raw=f.read_text()
            if 'data-lux-local-editorial="paired"' not in raw:f.write_text(bind(raw,n,rows))
    counts={n:check((ROOT/f'eti-{n}.html').read_text(),n,rows) for n in PAGES}
    doc=json.loads(PACK.read_text())
    expected={k:v for k,v in doc['strings'].items() if not k.startswith('eti.')}
    expected.update(entries(rows))
    if '--check' in sys.argv:assert doc['strings']==expected,'ETI locale pack is stale'
    else:
        doc['strings']=expected;PACK.write_text(json.dumps(doc,ensure_ascii=False,indent=2)+'\n')
    print(f'ETI: {len(rows)} pinned fields × 18 locales; {sum(counts.values())} paired instances across {len(counts)} files: {counts}')
if __name__=='__main__':main()
