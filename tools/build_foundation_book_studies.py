"""Generate the ten existing foundational reading routes from one authored dataset."""
import html, json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
books=json.loads((root/"data/foundation-book-studies.json").read_text())
def e(s): return html.escape(str(s),quote=True)
ar={"library":"المكتبة","foundation":"الكتب الأحد عشر","study":"دراسة موسّعة","author":"المؤلف والسياق","summary":"ملخص الكتاب","ideas":"الأفكار الأساسية","critical":"قراءة نقدية","practice":"تمرين لوكسدوت","related":"تقاطع معرفي في لوكسدوت","sources":"المصادر والطبعات","gutenberg":"النص الكامل في المصدر","publisher":"صفحة الناشر والوصول المشروع","edition":"مرجع الطبعة والوصول","sourceButton":"الانتقال إلى المصدر","note":"هذه دراسة تحريرية أصلية وليست النص الكامل. الروابط الخارجية تتبع شروط مصادرها.","relatedNote":"روابط موضوعية للمقارنة، لا إثبات لعلاقة تاريخية أو صحة الادعاءات.","cover":"مصدر الغلاف","prev":"الكتاب السابق","next":"الكتاب التالي","index":"العودة إلى الرف","editionHeading":"الطبعة والوصول"}
def bilingual(pair):
 return f'<span data-bs-lang="ar" lang="ar">{e(pair[0])}</span><span data-bs-lang="en" lang="en" hidden>{e(pair[1])}</span>'
def ui(key,tag="span"):
 return f'<{tag} data-bs-ui="{key}">{e(ar[key])}</{tag}>'
def local(url,label,key=None,cls="bs-btn"):
 inner=ui(key) if key else bilingual(label)
 return f'<a class="{cls}" data-bs-local href="/{e(url)}">{inner}</a>'
def ext(url,label=None,key=None,cls="bs-btn"):
 inner=ui(key) if key else bilingual(label)
 return f'<a class="{cls}" href="{e(url)}" target="_blank" rel="noopener noreferrer">{inner} ↗</a>'
def section(key,content,extra=""):
 return f'<section class="bs-section {extra}" id="{key}">{ui(key,"h2")}{content}</section>'
def paragraph(pair): return f'<p>{bilingual(pair)}</p>'
def render(b,i):
 slug=b["slug"]
 navkeys=["author","summary","ideas","critical","practice","related","sources"]
 nav="".join(f'<a href="#{k}">{ui(k)}</a>' for k in navkeys)
 ideas="".join(f'<article class="bs-concept"><h3>{bilingual([a,c])}</h3>{paragraph([z,d])}</article>' for a,z,c,d in b["ideas"])
 refs="".join(f'<li>{ext(url,[a,c],cls="bs-source")}</li>' for a,c,url in b["sources"])
 related="".join(local(p,[a,c]) for p,a,c in b["links"])
 srcurl=b['sources'][0][2]
 pr=local(books[i-1]["slug"]+"-reader.html",None,"prev") if i>0 else ""
 nx=local(books[i+1]["slug"]+"-reader.html",None,"next") if i+1<len(books) else ""
 return f'''<!doctype html>
<html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(b["title"][0])} · LuxDot</title>
<meta name="description" content="{e(b['summary'][0][0])}">
<script src="/luxdot-shell-bridge.js?v=20261221env2"></script>
<script src="/language-core.js?v=41837"></script>
<link rel="stylesheet" href="/styles.css?v=430">
<link rel="stylesheet" href="/luxdot-global-language.css?v=4399">
<link rel="stylesheet" href="/luxdot-typography-v41416.css?v=41416">
<link rel="stylesheet" href="/luxdot-ibm-plex-v41817.css?v=41817">
<link rel="stylesheet" href="/luxdot-radio.css?v=41819b">
<link rel="stylesheet" href="/luxdot-foundation-study.css?v=20261221study1">
</head><body data-lux-i18n-complete="global-content-core" class="lx-foundation-study">
<header class="top"><div class="wrap topin"><a class="logo" data-lux-brand href="/home.html">LuxDot</a><nav class="nav"><a href="/library.html?lang=ar">المكتبة</a></nav></div></header>
<main class="bs-main" lang="ar" dir="rtl">
<nav class="bs-breadcrumb" aria-label="Library"><a data-bs-local href="/library.html">{ui("library")}</a><span> / </span><a data-bs-local href="/library.html#human-foundation-shelf">{ui("foundation")}</a><span> / </span><span>{bilingual(b["title"])}</span></nav>
<section class="bs-hero">
<figure class="bs-cover"><img src="{e(b['cover'])}" alt="{e(b['title'][0])} — cover" referrerpolicy="no-referrer"><div class="bs-cover-fallback" hidden>{bilingual(b['title'])}</div><figcaption>{bilingual(b['coverLabel'])} · {ext(b['coverSource'],key='cover',cls='bs-cover-credit')}</figcaption></figure>
<div><div class="bs-eyebrow">{ui("study")} · LUXDOT</div><h1>{bilingual(b['title'])}</h1><p class="bs-original" dir="auto">{e(b['original'])}</p>
<div class="bs-meta"><strong>{bilingual(b['author'])}</strong><span>·</span><span>{bilingual(b['date'])}</span></div>
<div class="bs-access">{ui(b['access'])}</div>
<p class="bs-notice">{bilingual(b['edition'])}</p>
<div class="bs-actions">{ext(srcurl,key="sourceButton")}<a class="bs-btn" href="#summary">{ui("summary")}</a></div>
</div></section>
<p class="bs-notice" data-bs-ui="noteEnglish" hidden></p>
<nav class="bs-index" aria-label="Study sections">{nav}</nav>
{section("author",paragraph(b['bio']))}
{section("summary","".join(paragraph(p) for p in b['summary']))}
{section("ideas",f'<div class="bs-concepts">{ideas}</div>')}
{section("critical",paragraph(b['critical']),"bs-critical")}
{section("practice",paragraph(b['practice']),"bs-practice")}
{section("related",f'<p class="bs-notice">{ui("relatedNote")}</p><div class="bs-actions">{related}</div>')}
{section("sources",paragraph(b['edition'])+f'<ul class="bs-source-list">{refs}</ul><p class="bs-notice">{ui("note")}</p>')}
<nav class="bs-navigation">{pr}{local("library.html#human-foundation-shelf",None,"index")}{nx}</nav>
</main><footer class="wrap foot" data-lux-brand>LuxDot</footer>
<script src="/site-shell.js?v=20261220lx9"></script>
<script defer src="/luxdot-radio.js?v=41819b"></script>
<script defer src="/luxdot-foundation-study.js?v=20261221study1"></script>
</body></html>'''
for i,b in enumerate(books):
 (root/(b["slug"]+"-reader.html")).write_text(render(b,i),encoding="utf-8")
