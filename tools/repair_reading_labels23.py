#!/usr/bin/env python3
"""Conservative stage 23 source fixes. Keeps existing controls, JS hooks and prose."""
from pathlib import Path
from html import escape
import re
R=Path(__file__).resolve().parents[1]
L={
 'language':('اختيار اللغة','Choose language','Taal kiezen'),
 'fullText':('البحث داخل النص الكامل','Search full text','Doorzoek de volledige tekst'),
 'humanity':('البحث بالاسم أو التصنيف','Search by name or category','Zoek op naam of categorie'),
 'calendar':('البحث في الرزنامة','Search the calendar','Doorzoek de kalender'),
 'research':('البحث في فهرس الأبحاث','Search the research index','Doorzoek de onderzoeksindex'),
 'quran':('البحث عن سورة','Find a surah','Zoek een soera'),
 'hikma':('البحث داخل النص','Search within the text','Zoek in de tekst'),
 'civilization':('البحث بالاسم أو المجال أو الأثر','Search by name, field or impact','Zoek op naam, domein of invloed'),
 'mapSearch':('البحث في خريطة شام وبريدا','Search the Chaam–Breda map','Doorzoek de kaart van Chaam en Breda'),
 'mapCategory':('تصفية الخريطة حسب التصنيف','Filter map by category','Filter kaart op categorie'),
 'mapTown':('تصفية الخريطة حسب البلدة','Filter map by town','Filter kaart op plaats'),
 'belief':('التصفية حسب التقليد','Filter by tradition','Filter op traditie'),
 'mediaType':('التصفية حسب نوع الوسائط','Filter by media type','Filter op mediatype'),
 'stance':('التصفية حسب الحالة','Filter by status','Filter op status'),
 'sort':('ترتيب النتائج','Sort results','Sorteer resultaten'),
 'email':('البريد الإلكتروني','Email address','E-mailadres'),
 'password':('كلمة المرور','Password','Wachtwoord'),
}
controls={
 'buddhist.html':{'srSearch':'fullText'},'gita.html':{'srSearch':'fullText'},'humanity.html':{'htSearch':'humanity'},'calendar.html':{'q':'calendar'},'research.html':{'rg-search':'research'},'quran.html':{'sfilter':'quran'},'hikma-reader.html':{'hikmaSearch':'hikma'},'civilization-transformers-atlas.html':{'q':'civilization'},'shaam-breda.html':{'mapSearch':'mapSearch','mapCat':'mapCategory','mapTown':'mapTown'},'media.html':{'beliefFilter':'belief','typeFilter':'mediaType','stanceFilter':'stance','sortFilter':'sort'},'harm-dashboard.html':{'email':'email','password':'password'},
}
descriptions={
 'report-verify.html':'التحقق من بصمة تقرير لوكسدوت ومطابقة بيانات التحقق المتاحة. LuxDot report fingerprint verification.',
 'stone-review.html':'معاينة الهوية الحجرية للوكسدوت: الخراطيش والأيقونات والألوان والخامات.',
 'linguistics-galaxy.html':'مدخل لوكسدوت إلى علم اللسانيات: الأصوات والبنية والمعنى والكتابة وتطور اللغات.',
 'person-record.html':'واجهة ملف الشخصية في لوكسدوت. LuxDot person record interface.',
 'radio-studio.html':'واجهة تشغيل وإعداد إذاعة نقطة نور. LuxDot radio studio interface.',
 'harari-reading.html':'قراءة نقدية في كتابَي العاقل وهومو ديوس، مع التمييز بين عرض الأطروحات وتبنّيها.',
 'philosophy-galaxy.html':'مجرة الفلسفة في لوكسدوت: الفلاسفة والأسئلة والمذاهب والمفاهيم.',
 'lx-nine-preview.html':'معاينة تصميم إصدار LX9 والتعديلات التسعة في لوكسدوت.',
}
# Existing labels are siblings, not wrapping labels. Associate without changing names, validation or submission.
form_fields={'title':'harm-title','risk_level':'harm-risk','description':'harm-description','location_text':'harm-location','reporter_name':'harm-reporter-name','reporter_email':'harm-reporter-email','reporter_phone':'harm-reporter-phone'}
changed=[]; count=0
for p in R.rglob('*.html'):
 if any(x in ('.git','node_modules') for x in p.parts):continue
 rel=p.relative_to(R).as_posix();s=p.read_text();before=s
 m=re.search(r'<html\b[^>]*\blang=["\']([^"\']+)',s,re.I);lang=m.group(1) if m else 'en';li={'ar':0,'nl':2}.get(lang,1)
 # Only mutate static opening tags, not script or raw template bodies.
 def fix_markup(fragment):
  global count
  def fix(m):
   global count
   tag=m.group(0)
   if re.search(r'\b(?:aria-label|aria-labelledby|title)\s*=',tag):return tag
   key=None
   if tag.startswith('<select') and 'data-lang-select' in tag:key='language'
   for field,k in controls.get(rel,{}).items():
    if re.search(r'\bid=["\']'+re.escape(field)+r'["\']',tag) or (field=='rg-search' and re.search(r'\bclass=["\']rg-search["\']',tag)):key=k
   if key is None:return tag
   count+=1
   end=' />' if tag.endswith('/>') else '>'
   return tag[:-len(end)].rstrip()+f' aria-label="{escape(L[key][li],quote=True)}" data-lx-control-label="{key}"'+end if tag.endswith(end) else tag[:-2].rstrip()+f' aria-label="{escape(L[key][li],quote=True)}" data-lx-control-label="{key}"/>'
  return re.sub(r'<(?:select|input|textarea)\b[^>]*>',fix,fragment,flags=re.I)
 parts=re.split(r'(<script\b[^>]*>[\s\S]*?</script\s*>|<style\b[^>]*>[\s\S]*?</style\s*>)',s,flags=re.I)
 s=''.join(v if i%2 else fix_markup(v) for i,v in enumerate(parts))
 if rel=='removing-harm-way.html':
  for name,idv in form_fields.items():
   pat=r'(<label)(>[^<]+</label>\s*)(<(?:input|select|textarea)\b[^>]*\bname="'+name+r'"[^>]*)(>)'
   s,n=re.subn(pat,lambda m:f'{m[1]} for="{idv}"{m[2]}{m[3]} id="{idv}"{m[4]}',s);count+=n
  s,n=re.subn(r'(<label)(>[^<]+</label>\s*)(<input\b[^>]*\btype="file"[^>]*)(>)',lambda m:f'{m[1]} for="harm-photos"{m[2]}{m[3]} id="harm-photos"{m[4]}',s);count+=n
 if rel in descriptions and not re.search(r'<meta\b[^>]*\bname=["\']description["\']',s,re.I):
  s=re.sub(r'</head>',lambda m:'<meta name="description" content="'+escape(descriptions[rel],quote=True)+'">'+m[0],s,count=1,flags=re.I)
 if s!=before:p.write_text(s);changed.append(rel)
print(f'{count} control labels/associations, metadata repairs; {len(changed)} HTML pages changed')
Path('/tmp/lx23-changed.txt').write_text('\n'.join(sorted(changed))+'\n')
