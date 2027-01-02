#!/usr/bin/env python3
"""Bind and audit the central ETI catalogue using its dossier translations."""
import hashlib, html, json, re, sys
from collections import Counter
from pathlib import Path
from generate_eti_research_locales import ROOT, DIR, PACK, LANGS, AR, load, pair
PAGE=ROOT/'extraterrestrial-intelligence-atlas.html'
def rows():
    existing=load()
    result={'eti.'+k:v for k,v in existing.items()}
    for line in (DIR/'atlas.tsv').read_text().splitlines():
        key,*vals=line.split('|')
        assert len(vals)==18 and all(v.strip() for v in vals),key
        assert all(l in ('ar','fa') or not AR.search(v) for l,v in zip(LANGS,vals)),key
        k='eti-atlas.'+key
        assert k not in result,k
        result[k]=dict(zip(LANGS,vals))
    for n in range(1,13):
        k=f'{n:02}'
        result['eti-atlas.lead-'+k]={l:result['eti-atlas.lead-prefix'][l]+('' if l=='zh' else ' ')+result['eti.'+k+'.title'][l] for l in LANGS}
    return result
def leaves(k,r):
    return ''.join(f'<span class="hsl-{l}" lang="{l}" dir="{"rtl" if l=="ar" else "ltr"}" data-lux-content-key="{k}" translate="no">{html.escape(r[k][l])}</span>' for l in ('ar','en'))
def bind(s,r):
    def p(k):return leaves(k,r)
    def a(k):return p('eti-atlas.'+k)
    def c(k):return p('eti.common.'+k)
    def rep(old,new,count=1):
        nonlocal s
        assert s.count(old)==count,(old,s.count(old),count)
        s=s.replace(old,new)
    rep('<title>عنقود الذكاء خارج الأرض · Extraterrestrial Intelligence Atlas · LuxDot</title>','<title>الذكاء خارج الأرض · LuxDot</title>')
    rep('<h1>الذكاء خارج الأرض<span lang="en" dir="ltr">Extraterrestrial Intelligence Atlas</span></h1>','<h1>'+a('title')+'</h1>')
    for key in ('intro','note'):
        vals=r['eti-atlas.'+key]
        pattern=r'<span lang="ar" dir="rtl">([^<]+)</span><span lang="en" dir="ltr">([^<]+)</span>'
        matches=[m[0] for m in re.finditer(pattern,s) if html.unescape(m[1])==vals['ar'] and html.unescape(m[2])==vals['en']]
        assert len(matches)==1,key
        rep(matches[0],a(key))
    for ar,en,key,count in [('الأبحاث الحيّة','Live research','research',1),('الفلسفة','Philosophy','philosophy',1),('الفضاء','ETI','space',1),('المرصد','Observatory','observatory',2),('بحث تأسيسي مفتوح','Foundational research','status',1),('منهج البحث','Research method','method',1)]:
        rep(ar+' · '+en,c(key),count)
    rep('aria-label="Research navigation"','aria-labelledby="eti-nav-label"')
    rep('<nav class="lx-crumb" aria-labelledby="eti-nav-label">','<nav class="lx-crumb" aria-labelledby="eti-nav-label"><span id="eti-nav-label" class="eti-sr-only">'+c('navigation')+'</span>')
    rep('>افتح الشبكة الحيّة</a>','>'+a('graph')+'</a>')
    rep('الفهرس <small lang="en" dir="ltr">Research catalogue</small>',a('catalogue'))
    rep('مراجع التحقق <small lang="en" dir="ltr">Primary references</small>',a('references'))
    rep('<label>بحث / Search<input type="search" data-lx-search placeholder="ابحث بالاسم أو الرمز / Search by name or ID"></label>','<label>'+a('search')+'<input type="search" data-lx-search data-lux-ui-key="eti-atlas.placeholder" data-lux-ui-attribute="placeholder" data-lux-bi-ignore translate="no" placeholder="ابحث بالاسم أو الرمز"></label>')
    rep('<label>نوع السجل / Record type<select data-lx-filter>','<label>'+a('type')+'<select data-lx-filter>')
    for key,old in [('all','الكل / All'),('track','المسارات / Tracks'),('lead','موضوعات للتحقق / Research leads')]:
        rep(f'<option value="{key}">{old}</option>',f'<option value="{key}" data-lux-ui-key="eti-atlas.{key}" data-lux-bi-ignore translate="no">{html.escape(r["eti-atlas."+key]["ar"])}</option>')
    rep('<p data-lx-count aria-live="polite"></p>','<p data-lx-count aria-live="polite"><b data-lx-total dir="ltr">106 / 106</b> <span data-lx-records>'+a('records')+'</span><span data-lx-empty hidden>'+a('empty')+'</span></p>')
    pattern=r'(<article class="lx-card" data-filter="(track|lead)"><span class="lx-code" dir="ltr">ETI-(\d{2})(?:-(\d{2}))?</span>)<h3>([^<]+)<span lang="en" dir="ltr">([^<]+)</span></h3><p class="lx-pair"><span lang="ar" dir="rtl">([^<]+)</span><span lang="en" dir="ltr">([^<]+)</span></p>'
    def card(m):
        start,kind,n,num,ar,en,desc,descen=m.groups()
        k='eti.'+n+('.r'+str(int(num)) if num else '.title')
        if (n,num) not in {('02','01'),('02','02'),('02','03'),('02','04'),('04','02'),('04','03'),('04','04'),('06','05'),('08','01'),('08','02')}:
            assert html.unescape(ar)==r[k]['ar'],(k,ar)
        assert html.unescape(en)==r[k]['en'] or (n,num)==('09','05'),(k,en)
        d='eti-atlas.lead-'+n if num else 'eti.'+n+'.question'
        assert html.unescape(desc)==r[d]['ar'] and html.unescape(descen)==r[d]['en'],(d,desc,descen)
        return start+'<h3>'+p(k)+'</h3><p class="lx-pair">'+p(d)+'</p>'
    s,num=re.subn(pattern,card,s);assert num==106,num
    rep('التوسع في البحث <span lang="en">Read research</span>',a('read'),106)
    for k in ('nasa','aaro','seti','exoplanets'):
        old=r['eti-atlas.'+k]['en']
        pattern=r'(<a class="lx-source"[^>]+)>'+re.escape(html.escape(old,quote=False))+r'</a>'
        s,num=re.subn(pattern,lambda m:m[1]+' data-lux-canonical-source-label="en">'+a(k)+'</a>',s)
        assert num==1,(k,num)
    rep('نظرية المعرفة · Epistemology',a('epistemology'))
    rep('مختبر دريك · Drake lab',a('drake'))
    rep('اعترض · صحّح / Corrections',c('corrections'))
    # Count explicitly bound leaf instances and controls; the latter are verified separately.
    main=re.search(r'<main\b.*?</main>',s,re.S)[0]
    rep('<main class="lx-atlas" translate="no">',f'<main class="lx-atlas eti-local-edition eti-atlas-edition" translate="no" data-lux-local-editorial="paired" data-lux-editorial-count="{main.count("data-lux-content-key=")}" data-lux-editorial-alt-count="0" data-lux-editorial-ui-count="4" data-lux-meta-key="eti-atlas.meta">')
    rep('</head>','<link rel="stylesheet" href="eti-local-edition.css?v=2"></head>')
    rep('luxdot-atlases.js?v=20261218phi1','luxdot-atlases.js?v=20270101eti21')
    rep('living-graph34-entry.js?v=34','living-graph34-entry.js?v=35')
    rep('<script src="luxdot-language-polish.js?v=41815">','<script defer src="luxdot-locale-integrity.js?v=18"></script><script src="luxdot-language-polish.js?v=41815">')
    return s
def check(s,r):
    pair_re=r'<span class="hsl-ar"[^>]*data-lux-content-key="([^"]+)"[^>]*>([^<>]+)</span><span class="hsl-en"[^>]*data-lux-content-key="([^"]+)"[^>]*>([^<>]+)</span>'
    pairs=list(re.finditer(pair_re,s));seen=Counter()
    for m in pairs:
        k,ar,k2,en=m.groups()
        assert k==k2 and html.unescape(ar)==r[k]['ar'] and html.unescape(en)==r[k]['en'],(k,ar,en)
        seen[k]+=1
    assert len(pairs)*2==s.count('data-lux-content-key=') and f'data-lux-editorial-count="{len(pairs)*2}"' in s
    assert s.count('data-lux-ui-key=')==4 and 'data-lux-editorial-ui-count="4"' in s
    assert 'data-lux-meta-key="eti-atlas.meta"' in s
    assert f'content="{html.escape(r["eti-atlas.meta"]["ar"])}"' in s
    assert seen['eti-atlas.read']==106
    cards=re.findall(r'<article class="lx-card" data-filter="(track|lead)">(.*?)</article>',s,re.S)
    assert Counter(k for k,_ in cards)=={'track':12,'lead':94}
    for _,card in cards:
        code=re.search(r'ETI-(\d\d)(?:-(\d\d))?</span>',card)
        n,num=code.groups();k='eti.'+n+('.r'+str(int(num)) if num else '.title')
        assert f'data-lux-content-key="{k}"' in card
        assert f'href="eti-{n}.html'+('#r'+str(int(num)) if num else '')+'"' in card
    assert all(f'data-lux-ui-key="eti-atlas.{k}"' in s for k in ('placeholder','all','track','lead'))
    tree=json.loads((ROOT/'data/navigation-tree.json').read_text())
    for node in tree['nodes']:
        href=node.get('href') or ''
        m=re.fullmatch(r'/eti-(\d{2})\.html(?:#(r\d+))?',href)
        k='eti-atlas.title' if href=='/extraterrestrial-intelligence-atlas.html' else 'eti.'+m[1]+'.'+(m[2] or 'title') if m else None
        if k:assert node['locales']==r[k],(href,k)

    return len(pairs)
def main():
    r=rows()
    doc=json.loads(PACK.read_text())
    target={k:v for k,v in doc['strings'].items() if not k.startswith('eti-atlas.')}
    for k,v in r.items():
        if k.startswith('eti-atlas.'):target[k]={'source':'ar','source_sha256':hashlib.sha256(v['ar'].encode()).hexdigest(),'translations':v}
        else:assert target[k]['translations']==v,k
    s=PAGE.read_text()
    if '--bind' in sys.argv and 'eti-atlas-edition' not in s:s=bind(s,r);PAGE.write_text(s)
    n=check(s,r)
    if '--check' in sys.argv:assert doc['strings']==target,'stale ETI atlas locale pack'
    else:doc['strings']=target;PACK.write_text(json.dumps(doc,ensure_ascii=False,indent=2)+'\n')
    print(f'ETI atlas: 106 cards (12 tracks, 94 leads), {n} paired instances, 4 UI controls, {sum(k.startswith("eti-atlas.") for k in r)} new keyed rows × 18 locales.')
if __name__=='__main__':main()
