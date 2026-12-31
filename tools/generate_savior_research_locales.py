#!/usr/bin/env python3
"""Build a source-bound, editorial locale bundle; never silently accept changed source prose."""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LANGS = 'ar en nl de fr es tr uk pl he fa hi id zh pt sw ku jv'.split()
DOSSIERS = ('bahai', 'buddhism', 'christianity', 'judaism', 'islam-sunni', 'islam-twelver', 'hinduism', 'sikhism', 'jainism', 'zoroastrianism')
GRID_FIELD_COUNTS = {'hinduism': 10, 'sikhism': 8, 'zoroastrianism': 8}
DIR = ROOT / 'data/savior-locales'
OUT = ROOT / 'savior-research-locales.js'
EXTRA_SELECTORS = {
    'christianity': [
        'section.grid:nth-of-type(2) article:nth-of-type(1) > .kicker',
        'section.grid:nth-of-type(2) article:nth-of-type(1) > h2',
        'section.grid:nth-of-type(2) article:nth-of-type(1) > p:first-of-type',
        'section.grid:nth-of-type(2) article:nth-of-type(2) > .kicker',
        'section.grid:nth-of-type(2) article:nth-of-type(2) > h2',
        'section.grid:nth-of-type(2) article:nth-of-type(2) > p:first-of-type',
        'section.grid:nth-of-type(2) article:nth-of-type(1) a',
        'section.grid:nth-of-type(2) article:nth-of-type(2) a:nth-of-type(1)',
        'section.grid:nth-of-type(2) article:nth-of-type(2) a:nth-of-type(2)',
        'section.sources > a:nth-of-type(1)',
        'section.sources > a:nth-of-type(2)'
    ],
    'islam-sunni': ['section.sources:nth-of-type(3) > h2', 'section.sources:nth-of-type(3) > a:first-of-type']
}

def plain(source):
    return html.unescape(re.sub(r'<[^>]+>', '', source)).strip()

def archive_content(page, name, common_note):
    # The canonical research grid is followed by dossier-specific notes and bibliographic links.
    archive = page.split('<details id="lx17-legacy-notes"', 1)[1].split('</main>', 1)[0].split('</div></details>', 1)[0]
    sections = re.findall(r'<section[^>]*>.*?</section>', archive, re.S)
    first = sections[0]
    values = [plain(v) for v in re.findall(r'<(?:p|li)>(.*?)</(?:p|li)>', first, re.S)]
    assert len(values)==GRID_FIELD_COUNTS.get(name,9), name
    note = [plain(v) for sec in sections if 'class="card sources"' in sec for v in re.findall(r'<p>(.*?)</p>', sec, re.S)]
    assert note == [common_note], (name,note)
    if name=='christianity':
        assert len(sections)==3
        extra=[]
        for article in re.findall(r'<article[^>]*>.*?</article>',sections[1],re.S):
            extra.extend([plain(re.search(r'<div class="kicker">(.*?)</div>',article,re.S).group(1)),plain(re.search(r'<h2>(.*?)</h2>',article,re.S).group(1)),plain(re.search(r'<p>(.*?)</p>',article,re.S).group(1))])
        links=[plain(v) for sec in sections[1:] for v in re.findall(r'<a\b[^>]*>(.*?)</a>',sec,re.S)]
        assert len(extra)==6 and len(links)==6
        values+=extra+links[:5]
    elif name=='islam-sunni':
        assert len(sections)==3
        values += [plain(re.search(r'<h2>(.*?)</h2>',sections[2],re.S).group(1)),plain(re.search(r'<a\b[^>]*>(.*?)</a>',sections[2],re.S).group(1))]
    else:
        assert len(sections)==2, name
    return values


def rows(name):
    result = {}
    for line in (DIR / (name + '.tsv')).read_text().splitlines():
        lang, *values = line.split('\t')
        assert lang not in result and all(v.strip() for v in values), (name, lang)
        result[lang] = values
    return result

def source(page, lang):
    hero = page.split('id="lx17-atlas-hero"', 1)[1].split('</section>', 1)[0]
    h = [html.unescape(s) for s in re.findall(r'<span data-lx17-lang="'+lang+r'"[^>]*>([^<]+)</span>', hero)]
    review = page.split('data-lx16-lang="'+lang+'"', 1)[1].split('</div>\n', 1)[0]
    p = [html.unescape(t) for t in re.findall(r'<p>([^<]+)</p>', review)]
    assert len(h) == 4 and len(p) == 3, (lang, h, p)
    assert html.unescape(re.search(r'<h3>([^<]+)</h3>', review).group(1)) == h[2], 'Hero and claim question diverged'
    assert 'data-disposition="historical-context"' in review, 'Disposition changed: editorial re-review required'
    return [h[1], h[2], *p]

def compile_data():
    common = rows('common')
    assert set(common) == set(LANGS) and all(len(r) == 9 for r in common.values())
    shared = json.loads((ROOT/'data/locale-corrections.json').read_text())['shared']
    common_keys = [
        'أطلس المخلّصين · دراسة مقارنة', 'مراجعة ادعاء محدد · 29 ديسمبر 2026',
        'هذا فحص مقارن محدود؛ لا يثبت الفرضية ولا يرفع درجة الثقة آلياً.',
        'مراجعة المصادر: 29 ديسمبر 2026 ·', 'ماذا يقول التقليد فعلاً؟',
        'شروط/سمات يجب احترامها', 'أدلة مضادة وموانع الإسقاط', 'المصادر الحالية',
        'هذه روابط إضافية؛ تُعرض المراجع المراجعة وحدودها في القسم أعلاه. لا يمنح الفحص الجزئي درجة ثقة عامة.'
    ]
    labels = {l: common[l] + [shared[k]['translations'][l] for k in common_keys] for l in LANGS}
    records = {}
    for name in DOSSIERS:
        file = 'research/savior/'+name+'.html'
        page = (ROOT/file).read_text()
        ar = source(page,'ar') + archive_content(page,name,common_keys[-1])
        # Pin the canonical source separately: a new source revision must explicitly renew the translations.
        pin = DIR/(name+'.source.json')
        assert json.loads(pin.read_text()) == ar, f'Source changed: re-review all translations for {file}'
        work = rows(name)
        if name == 'christianity':
            extra = rows('christianity-extra')
            assert set(extra)==set(work) and all(len(v)==11 for v in extra.values())
            work = {l: work[l] + extra[l] for l in work}
        assert set(work) == set(LANGS)-{'ar'}
        localized = {'ar':ar}
        for l in LANGS[1:]:
            translated = source(page,l)+work[l] if l in ('en','nl') else work[l]
            assert len(translated)==len(ar) and all(translated), (file,l)
            localized[l] = translated
        records[file] = {'source':ar,'locales':localized,'extraSelectors': EXTRA_SELECTORS.get(name,[])}
    return {'version':1,'languages':LANGS,'labels':labels,'records':records}

if __name__ == '__main__':
    import sys
    desired = '/* Generated by tools/generate_savior_research_locales.py; edit source-bound TSVs, not this file. */\nwindow.LuxDotSaviorLocales = ' + json.dumps(compile_data(),ensure_ascii=False,separators=(',',':')) + ';\n'
    if '--check' in sys.argv:
        assert OUT.read_text() == desired, 'Regenerate savior-research-locales.js'
        print('Savior editorial locale pack: source bindings and 18 languages verified')
    else:
        OUT.write_text(desired)
