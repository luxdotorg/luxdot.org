"""Generate curated public SEO surfaces. Do not equate public search with permission to advertise sensitive records."""
from pathlib import Path
from html.parser import HTMLParser
import re,sys,json,html
from xml.sax.saxutils import escape
ROOT=Path(__file__).resolve().parents[1]
ORIGIN='https://luxdot.org'
# Institution, public systems, academic topic/atlas overview pages only. Expanding this list needs editorial review.
pages={
'index.html':'LuxDot — نقطة نور | A point of light: one humanity, many traditions, a shared search for truth.',
'home.html':'لوكسدوت — نقطة نور: مشاريع المعرفة والأبحاث الحية والمكتبة والمجرات. Explore LuxDot’s public knowledge platform.',
'about-luxdot.html':'من نحن — رسالة لوكسدوت ومنهجها المعرفي ومبادئها التأسيسية. About LuxDot and its mission.',
'projects.html':'مشاريع لوكسدوت وأنظمتها المعرفية والتطبيقية. LuxDot projects and systems.',
'galaxies.html':'مجرات المعرفة في لوكسدوت: العلوم والفلسفة والتاريخ والفنون. Explore the knowledge galaxies.',
'labs-observatories.html':'مخابر لوكسدوت ومراصدها ومعايير البحث والتحقق. Research labs and observatories.',
'research.html':'الأبحاث الحية في لوكسدوت: عناقيد معرفية ومصادر وفرضيات وأسئلة مفتوحة. Living research.',
'knowledge-explorer.html':'مستكشف المعرفة في لوكسدوت: ابحث باللغات الثلاث ومعرّفات LKI وطيف SLS. Search and explore recorded knowledge connections.',
'kaizen-observatory.html':'مرصد التحسين المستمر وفق الكايزن: مؤشرات الجودة واللغة والمصادر وأولويات التحسين. Kaizen improvement observatory.',
'institutional-memory.html':'الذاكرة المؤسسية وسجل الإصدارات وتطور الأبحاث. Institutional memory, source version history and review cycle.',
'knowledge-workbench.html':'أدوات المعرفة: قارن السجلات ونظم مسار القراءة محلياً. Compare research records and organise a local study trail.',
'knowledge-timeline.html':'أطلس زمني للمعرفة البشرية بمحطات ومصادر مرجعية. Explore a sourced chronological atlas.',
'world-knowledge-atlas.html':'الأطلس الجغرافي العالمي: مواقع المعرفة والبحوث والمصادر. Explore geography and knowledge.',
'research-quality.html':'سجل جودة الأبحاث: الروابط المدرجة وفحص الادعاءات وحدود الاستنتاج. Research quality and scoped claim reviews.',
'library.html':'مكتبة لوكسدوت: كتب ونصوص ومصادر للتعلم والبحث. Explore the knowledge library.',
'faith.html':'الإيمان والحكمة: دراسة الأديان والنصوص والتقاليد. Explore faith and wisdom.',
'traditions-religions.html':'أطلس التقاليد والأديان، معرفة مقارنة تحترم اختلاف المعتقدات. Traditions and religions.',
'humanity.html':'الإنسان والمعنى: مقاربات للقيم والفكر والثقافة. Humanity and meaning.',
'media.html':'مرصد لوكسدوت ومصادر المعرفة الإعلامية. LuxDot media observatory.',
'media-center.html':'المركز الإعلامي للوكسدوت: مواد التعريف والعروض بثلاث لغات. Media center and partnership materials.',
'audiovisual.html':'حواس المعرفة في لوكسدوت: مصادر مرئية وصوتية. Audiovisual knowledge resources.',
'radio.html':'إذاعة نقطة نور من شام. LuxDot Radio.',
'praxis.html':'المناهج والممارسات والمعرفة التطبيقية. Methods and practices.',
'kids-galaxy.html':'مجرة الأطفال: استكشاف الحياة والطبيعة والتعلم المبسط. Kids Galaxy.',
'pet-galaxy.html':'مجرة الحيوانات الأليفة: معرفة الحيوان والرعاية المسؤولة. Pets Galaxy.',
'cos.html':'نظام التشغيل الإدراكي COS: أدوات التفكير والتنظيم المعرفي. Cognitive Operating System.',
'luxicon.html':'لوكسكون: معجم المفاهيم واللغة. LuxIcon conceptual vocabulary.',
'sls-spectrum.html':'طيف لوكسدوت المعرفي SLS: مجالات المعرفة ورموزها ومعرّفاتها. Knowledge Spectrum.',
'sls-system.html':'نظام الإشارات والرموز في لوكسدوت. Signal Language System.',
'academy.html':'أكاديمية لوكسدوت: مسارات التعلم الذاتي والبحث والتحقق والأطالس. LuxDot Academy: learning, research literacy and knowledge atlases.',
'living-book.html':'الكتاب الحي للوكسدوت: الرسائل والمبادئ التأسيسية. The Living Book.',
'common-ground.html':'المشتركات الإنسانية والحوار المعرفي. Common Ground.',
'human-systems-lab.html':'مختبر الأنظمة الإنسانية: نماذج ومقاربات بحثية. Human Systems Lab.',
'human-systems-observatory.html':'مرصد الأنظمة الإنسانية ومؤشرات البحث المسجلة. Human Systems Observatory.',
'human-systems-simulation.html':'محاكاة الأنظمة الإنسانية: نماذج توضيحية قابلة للفحص. Human Systems Simulation.',
'environment-sustainability.html':'البيئة والاستدامة: المعرفة البيئية وممارسات الاستدامة. Environment and Sustainability.',
'legal-affairs.html':'الشؤون القانونية والتأسيس: سجل حالة الإجراءات والحوكمة والتراخيص. Legal affairs and establishment register.',
'participate.html':'الشراكات والمشاركة المجتمعية في لوكسدوت: فرص التعاون المؤسسي والمساهمة المعرفية الطوعية. Partnerships and participation.',
'support.html':'دعم تشغيل لوكسدوت اختيارياً والشفافية المالية. Voluntary operational support and transparency.',
'science-galaxy.html':'مجرة العلوم: استكشاف العلوم الطبيعية ومناهجها. Science Galaxy.',
'philosophy-atlas.html':'أطلس الفلسفة العالمية والمدارس والمفاهيم والفلاسفة. World Philosophy Atlas.',
'philosophy-galaxy.html':'مجرة الفلسفة والمعرفة الفلسفية المقارنة. Philosophy Galaxy.',
'music-galaxy.html':'مجرة الموسيقا والصوت والآلات والمدارس الموسيقية. Music and Sound Galaxy.',
'knowledge-laws-galaxy.html':'مجرة المعرفة والقرار: المنطق ومناهج اتخاذ القرار. Knowledge and Decision Galaxy.',
'history-galaxy.html':'مجرة التاريخ: الحضارات والأحداث وتطور المجتمعات. History Galaxy.',
'numerical-atlas.html':'أطلس الأعداد في لوكسدوت: الرياضيات والتراث والفرضيات المقارنة. Numerical Atlas.',
'num-19.html':'بحث العدد 19: النصوص والرياضيات والفرضيات مع حدود الأدلة. Number 19 research.',
'num-606.html':'بحث الرقم 606 وراعوث والجيماتريا: النص والتفسير وحدود الاستنتاج. Number 606 and Ruth.',
'gothic-architecture.html':'القوطية: السمات المعمارية والضوء والحجر وكنيسة بريدا. Gothic architecture.',
'parapsychology.html':'الباراسايكولوجي: موضوعات البحث وفحص الادعاءات الاستثنائية. Parapsychology and evidence.',
'values.html':'شجرة القيم الحية: قيم ومفاهيم وممارسات. Living values.',
'luxdot-hypotheses.html':'فرضيات لوكسدوت: أسئلة مفتوحة ومقارنة الأدلة والبدائل. Open research hypotheses.'
}
# Alias paths and technical/form routes intentionally excluded from public index.
noindex=['player-shell.html','witness-vault.html','stone-review.html','lx-nine-preview.html','PAGE_TEMPLATE_MULTILINGUAL.html']
class Meta(HTMLParser):
 def __init__(self,s): super().__init__(convert_charrefs=True);self.noindex=False;self.redirect=False;self.feed(s)
 def handle_starttag(self,t,attrs):
  a=dict(attrs)
  if t=='meta':
   if a.get('name','').lower()=='robots' and 'noindex' in a.get('content','').lower():self.noindex=True
   if a.get('http-equiv','').lower()=='refresh':self.redirect=True
def url(p):return ORIGIN+('/' if p=='index.html' else '/'+p)
def write(p,s):
 f=ROOT/p
 if '--check' in sys.argv:
  if not f.exists() or f.read_text(encoding='utf-8')!=s:raise SystemExit('Stale SEO file '+p)
 else:f.write_text(s,encoding='utf-8')
selected=[]
for p,desc in pages.items():
 f=ROOT/p
 if not f.exists():continue
 s=f.read_text(encoding='utf-8');m=Meta(s)
 if m.noindex or m.redirect or re.search(r'<script>\s*location\.replace\(',s):continue
 # Preserve existing page titles; correct generic description and canonical. No translated alternate URLs until static/verified translation coverage.
 s=re.sub(r'<meta\b(?=[^>]*\bname=["\']description["\'])[^>]*>\s*','',s,flags=re.I)
 s=re.sub(r'<link\b(?=[^>]*\brel=["\']canonical["\'])[^>]*>\s*','',s,flags=re.I)
 meta='<meta name="description" content="'+html.escape(desc,quote=True)+'">\n<link rel="canonical" href="'+url(p)+'">\n'
 s=re.sub(r'(<head\b[^>]*>)\s*',lambda m:m.group(1)+'\n'+meta,s,count=1,flags=re.I)
 write(p,s);selected.append(p)
for p in noindex:
 f=ROOT/p
 if not f.exists():continue
 s=f.read_text(encoding='utf-8')
 if not Meta(s).noindex:
  s=re.sub(r'(<head\b[^>]*>)',r'\1\n<meta name="robots" content="noindex,follow">\n',s,count=1,flags=re.I)
 write(p,s)
sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('  <url><loc>'+escape(url(p))+'</loc></url>\n' for p in selected)+'</urlset>\n'
write('sitemap.xml',sitemap);write('robots.txt','User-agent: *\nDisallow:\nSitemap: '+ORIGIN+'/sitemap.xml\n')
print('SEO: '+str(len(selected))+' intentionally selected public pages; '+str(len(noindex))+' technical/form paths excluded with noindex (where present).')
