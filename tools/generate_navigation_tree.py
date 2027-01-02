"""Generate the navigable LuxDot tree from the real catalog and route files.

The primary hierarchy is editorial; alternative paths come from actual catalog
entries, research-cluster memberships, and project links. No private routes,
unreleased cards, remote URLs, or arbitrary backlinks are advertised.
"""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, urljoin, parse_qsl, urlencode, unquote
from collections import defaultdict
import hashlib, json, re, sys

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'data/navigation-tree.json'
EXCLUDE = {'index.html','player-shell.html','stone-review.html','witness-vault.html',
           'ruqayya-green-journey/index.html','PAGE_TEMPLATE_MULTILINGUAL.html',
           'philosophy-galaxy.html','harm-dashboard.html','knowledge-architecture-audit.html','lx-nine-preview.html'}
AR = re.compile(r'[\u0600-\u06ff]')
LAT = re.compile(r'[A-Za-z]')
def read_json(p): return json.loads((ROOT / p).read_text(encoding='utf-8'))
def clean(s): return re.sub(r'\s+', ' ', s or '').strip()
def title_labels(title, fallback):
    parts=[clean(x) for x in re.split(r'\s+[·|]\s+',title) if clean(x) and clean(x).lower() not in ('luxdot','نقطة نور')]
    parts=[x for x in parts if not re.fullmatch(r'[A-Z]{1,6}[- ]?\d{1,5}',x)]
    if not parts: parts=[fallback]
    ar=next((x for x in parts if AR.search(x)), '')
    en=next((x for x in parts if LAT.search(x) and not AR.search(x)), '')
    if not ar and not en: en=parts[0]
    return [ar, en, '']
def names(a):
    if isinstance(a,str): return title_labels(a,a)
    return (list(a)+['','',''])[:3]
class Page(HTMLParser):
    def __init__(self,path):
        super().__init__(convert_charrefs=True)
        self.title='';self.in_title=False;self.h1='';self.in_h1=False;self.h1_labels=None;self.noindex=False;self.ids=set()
        self.links=[];self.in_main=0;self.in_header=0;self.in_footer=0;self.active=None
        self.feed(path.read_text(encoding='utf-8'))
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='title': self.in_title=True
        if tag=='h1' and not self.h1:
            self.in_h1=True
            try:self.h1_labels=json.loads(a.get('data-lx2-label','null'))
            except ValueError:pass
        if tag=='meta' and a.get('name','').lower()=='robots' and 'noindex' in a.get('content','').lower(): self.noindex=True
        if a.get('id'): self.ids.add(a['id'])
        if tag=='main': self.in_main+=1
        if tag in ('header','nav'): self.in_header+=1
        if tag=='footer': self.in_footer+=1
        if tag=='a' and a.get('href') and self.in_main and not self.in_header and not self.in_footer:
            self.active=[a['href'],'']
    def handle_endtag(self,tag):
        if tag=='title':self.in_title=False
        if tag=='h1':self.in_h1=False
        if tag=='main':self.in_main=max(0,self.in_main-1)
        if tag in ('header','nav'):self.in_header=max(0,self.in_header-1)
        if tag=='footer':self.in_footer=max(0,self.in_footer-1)
        if tag=='a' and self.active:
            self.links.append(self.active);self.active=None
    def handle_data(self,data):
        if self.in_title:self.title+=data
        if self.in_h1:self.h1+=data
        if self.active:self.active[1]+=data

pages={}
for p in sorted(ROOT.rglob('*.html')):
    k=p.relative_to(ROOT).as_posix()
    if any(x.startswith('.') for x in p.relative_to(ROOT).parts) or k in EXCLUDE:continue
    q=Page(p)
    if not q.noindex: pages[k]=q
nav=read_json('data/luxdot-2-navigation.json')
cluster_data=read_json('data/luxdot-2-clusters.json')
people=read_json('data/luxdot-2-people.json')
manifest=read_json('research-manifest.json')
nodes={};canonical={}; children=defaultdict(list)
ACADEMY_LESSONS={
 'observation':['الملاحظة والمعلومة','Observation & information','Waarneming en informatie'],
 'signals':['الإشارات والرموز','Signals & symbols','Signalen en symbolen'],
 'listening':['الإصغاء والفهم','Listening & understanding','Luisteren en begrijpen'],
 'learning':['تعلّم كيف تتعلم','Learning to learn','Leren leren'],
 'safety':['السلامة وطلب المساعدة','Safety & seeking help','Veiligheid en hulp vragen'],
 'traffic':['الطريق والسلامة','Road & safety','Verkeer en veiligheid'],
 'animals':['الطبيعة والحيوانات','Nature & animals','Natuur en dieren'],
 'media-literacy':['التحقق من الأخبار والصور','Checking news & images','Nieuws en beelden controleren'],
 'privacy':['الكرامة والخصوصية الرقمية','Dignity & digital privacy','Waardigheid en digitale privacy'],
 'environment':['البيئة والمسؤولية','Environment & responsibility','Milieu en verantwoordelijkheid'],
 'memory':['الذاكرة والإنسانية','Memory & humanity','Geheugen en menselijkheid'],
 'cooperation':['التعاون','Cooperation','Samenwerking'],
 'knowledge-search':['البحث في شبكة المعرفة','Search the knowledge network','Zoeken in het kennisnetwerk'],
 'knowledge-evidence':['من الادعاء إلى الدليل','From claim to evidence','Van bewering naar bewijs'],
 'knowledge-time':['قراءة الخط الزمني','Read the timeline','De tijdlijn lezen'],
 'knowledge-map':['قراءة خريطة المعرفة','Read the knowledge map','De kenniskaart lezen'],
 'knowledge-relations':['فهم العلاقات المعرفية','Read knowledge relationships','Kennisrelaties lezen'],
 'knowledge-dossier':['إعداد مسودة بحث','Prepare a research draft','Een onderzoeksconcept maken'],
}
def urlkey(raw,base='home.html'):
    if not raw:return None
    u=urlsplit(urljoin('/'+base,raw))
    if u.scheme or u.netloc:return None
    path=unquote(u.path).lstrip('/')
    if path=='philosophy-galaxy.html':path='philosophy-atlas.html'
    if path not in pages:
        if path.rstrip('/')+'.html' in pages:path=path.rstrip('/')+'.html'
        else:return None
    params=[(k,v) for k,v in parse_qsl(u.query) if k in ('person','category')]
    query=urlencode(sorted(params))
    frag=unquote(u.fragment)
    if frag not in pages[path].ids and not (path=='academy.html' and frag in ACADEMY_LESSONS):frag=''
    return path+('?' + query if query else '')+('#'+frag if frag else '')
def primary_title(key):
    route=key.split('?')[0].split('#')[0]
    p=pages[route]
    if p.h1_labels and len(p.h1_labels)==3:return p.h1_labels
    labels=title_labels(manifest.get(route,{}).get('title') or p.title, route.rsplit('/',1)[-1].removesuffix('.html').replace('-',' '))
    # These dynamic page families expose titles in their own local data rather
    # than in the generic HTML <title>. Read only the published title fields.
    if labels[1] in ('Jewish Research','LuxDot Memory') and '#' not in key:
        raw=(ROOT/route).read_text(encoding='utf-8')
        match=re.search(r'(?:window\.JR_PAGE|const DATA)\s*=\s*(?=\{)',raw)
        if match:
            try:
                record=json.JSONDecoder().raw_decode(raw[match.end():])[0]
                translations=record.get('data',record)
                exact=[clean(translations.get(l,{}).get('title','')) for l in ('ar','en','nl')]
                if any(exact):return exact
            except (ValueError,TypeError,AttributeError):pass
    h=title_labels(clean(p.h1),'') if clean(p.h1) else ['','','']
    if not labels[0] and h[0]:labels[0]=h[0]
    if not labels[1] and h[1]:labels[1]=h[1]
    if '#' in key:
        fragment=key.split('#',1)[1]
        for href,caption in p.links:
            if urlkey(href,route)==key and clean(caption):
                caption=clean(caption)
                if len(caption)<=110:return title_labels(caption,fragment.replace('-',' '))
        return ['',fragment.replace('-',' ').replace('_',' ').capitalize(),'']
    return labels
def group(parent,slug,label):
    id='g:'+slug
    if id not in nodes: add_node(id,parent,None,label,False)
    return id
def add_node(id,parent,key,label,is_canonical):
    assert id not in nodes and (parent is None or parent in nodes),(id,parent)
    node={'id':id,'parent':parent,'href':('/'+key) if key else None,'labels':names(label)}
    if is_canonical:node['canonical']=True
    nodes[id]=node
    if parent:children[parent].append(id)
    return id
def link(raw,parent,label=None,base='home.html',alias=True):
    key=urlkey(raw,base)
    if not key:return None
    if key in canonical:
        current=canonical[key]
        if parent is None or nodes[current]['parent']==parent or not alias:return current
        # A separate branch reference is a leaf, not a second copy of the subtree.
        if current==parent:return current
        rid='a:'+hashlib.sha1((parent+'|'+key).encode()).hexdigest()[:16]
        if rid not in nodes:add_node(rid,parent,key,label or nodes[current]['labels'],False)
        return rid
    id='p:'+key
    add_node(id,parent,key,label or primary_title(key),True)
    canonical[key]=id
    return id
def existing(raw):return canonical.get(urlkey(raw) or '')
def attach(raw,parent,label=None,base='home.html',alias=True):return link(raw,parent,label,base,alias)
HOME=link('home.html',None,['الرئيسية','Home','Home'])
# These are the actual first-level home cards plus the shared header library.
top=[('projects.html',['المشاريع والأنظمة','Projects & Systems','Projecten en systemen']),
 ('galaxies.html',['المجرات','Galaxies','Melkwegen']),('labs-observatories.html',['المخابر والمراصد','Labs & Observatories','Labs en observatoria']),
 ('about-luxdot.html',['من نحن','About LuxDot','Over LuxDot']),('audiovisual.html',['حواس المعرفة','Senses of knowledge','Zintuigen van kennis']),
 ('library.html',['المكتبة','Library','Bibliotheek']),('faith.html',['الإيمان والحكمة','Faith & wisdom','Geloof en wijsheid']),
 ('traditions-religions.html',['التقاليد والأديان','Traditions & religions','Tradities en religies']),
 ('nusantara.html',['الأرخبيل الإندونيسي','Indonesian archipelago','Indonesische archipel']),
 ('humanity.html',['الإنسان والمعنى','Humanity & meaning','Mens en betekenis']),
 ('research.html',['الأبحاث الحيّة','Living research','Levend onderzoek']),('memory.html',['الذاكرة','Memory','Geheugen']),
 ('values.html',['شجرة القيم الحيّة','Living values','Levende waarden']),('luxdot-hypotheses.html',['فرضيات لوكسدوت','LuxDot Hypotheses','LuxDot-hypothesen'])]
for route,title in top:link(route,HOME,title)
def catalog(key,route):
    parent=existing(route)
    for i,g in enumerate(nav[key]):
        where=group(parent,f'{key}-{i}',g['name']) if any(g['name']) else parent
        for item in g['items']:link(item['url'],where,item['name'],base=route)
# Canonical catalog nodes first; alternate entry points remain explicit.
catalog('galaxies','galaxies.html')
# Pet Galaxy is also a first-level home card.
link('pet-galaxy.html',HOME,['مجرة الحيوانات الأليفة','Pet Galaxy','Huisdierenmelkweg'])
catalog('labs','labs-observatories.html')
catalog('about','about-luxdot.html')
catalog('traditions','traditions-religions.html')
catalog('science','science-galaxy.html')
catalog('linguistics','linguistics-galaxy.html')
catalog('knowledge','knowledge-laws-galaxy.html')
# Explicit sections that already link to their children in the site.
def under(parent,paths):
    parentid=existing(parent)
    if not parentid:return
    for p in paths:
        if isinstance(p,tuple):link(p[0],parentid,p[1],base=parent)
        else:link(p,parentid,base=parent)
under('research.html',[('kaizen-observatory.html',['مرصد التحسين المستمر','Kaizen Improvement Observatory','Kaizen-verbeterobservatorium'])])
under('kaizen-observatory.html',[
 ('kaizen-observatory.html#metrics',['المؤشرات','Indicators','Indicatoren']),
 ('kaizen-observatory.html#backlog',['أولويات التحسين','Improvement priorities','Verbeterprioriteiten']),
 ('kaizen-observatory.html#cycle',['دورة العمل','Work cycle','Werkcyclus'])])
under('research.html',[('institutional-memory.html',['الذاكرة المؤسسية','Institutional memory','Institutioneel geheugen'])])
under('institutional-memory.html',[
 ('institutional-memory.html#versions',['تاريخ الإصدارات','Release history','Uitgavegeschiedenis']),
 ('institutional-memory.html#records',['سجل تطوّر الأبحاث','Research history','Onderzoeksgeschiedenis']),
 ('institutional-memory.html#workflow',['دورة المراجعة','Review cycle','Toetsingscyclus'])])
under('research.html',[('knowledge-workbench.html',['منصة أدوات المعرفة','Knowledge Workbench','Kenniswerkplaats'])])
under('knowledge-workbench.html',[
 ('knowledge-workbench.html#compare',['مقارن السجلات','Record comparison','Dossiers vergelijken']),
 ('knowledge-workbench.html#reading',['مسار البحث والقراءة','Research and reading trail','Onderzoeks- en leesroute']),
 ('knowledge-workbench.html#tools',['دليل الأدوات','Tool directory','Gereedschapsgids'])])
under('research.html',[('knowledge-graph.html',['شبكة العلاقات المعرفية','Knowledge Connections','Kennisverbindingen'])])
under('knowledge-graph.html',[('knowledge-graph.html#explore',['استكشف الشبكة','Explore the network','Verken het netwerk']),('knowledge-graph.html#paths',['مسار بين بحثين','Path between dossiers','Pad tussen dossiers']),('knowledge-graph.html#enrichment',['توسعة الشبكة ومراجعة المصادر','Network enrichment and source review','Netwerkverrijking en broncontrole']),('knowledge-graph.html#questions',['مسارات بحثية مقترحة','Proposed research routes','Voorgestelde onderzoeksroutes'])])
under('research.html',[('knowledge-explorer.html',['مستكشف المعرفة','Knowledge explorer','Kennisverkenner']),('research-quality.html',['سجل جودة الأبحاث','Research quality register','Register onderzoekskwaliteit'])])
under('research-quality.html',[('research-quality.html#review-closure',['متابعة دورة المراجعة','Research review follow-up','Vervolg onderzoekscontrole']),('research-quality.html#text-method-review',['مراجعات النصوص والمناهج','Text and method reviews','Tekst- en methodecontroles']),('research-quality.html#local-archive-review',['مراجعات التاريخ المحلي','Local history reviews','Lokale geschiedeniscontroles']),('research-quality.html#memory-source-review',['مصادر الذاكرة الإنسانية','Human memory sources','Bronnen menselijke herinnering']),('research-quality.html#primary-source-review',['النصوص والوثائق والمراجع','Texts, records and specialist references','Teksten, archiefstukken en vakbronnen']),('research-quality.html#evidence-comparison',['ميزان الأدلة والفرضيات','Evidence comparison','Bewijsvergelijking']),('research-quality.html#source-foundation',['استكمال المراجع البحثية','Research source foundation','Bronbasis voor onderzoek'])])
under('research.html',[('knowledge-timeline.html',['الأطلس الزمني','Knowledge timeline','Kennis-tijdatlas']),('world-knowledge-atlas.html',['الأطلس الجغرافي العالمي','World knowledge atlas','Wereldkennisatlas'])])
under('academy.html', [('academy.html#'+slug, labels) for slug,labels in ACADEMY_LESSONS.items()])
under('legal-affairs.html',[('legal-affairs.html#registration', ['التأسيس والتسجيل', 'Establishment & registration', 'Oprichting en registratie']),
    ('legal-affairs.html#governance', ['الهيكلية والحوكمة', 'Structure & governance', 'Structuur en bestuur']),
    ('legal-affairs.html#statutes', ['النظام الأساسي والنظام الداخلي', 'Articles & internal regulations', 'Statuten en huishoudelijk reglement']),
    ('legal-affairs.html#rights', ['الملكية الفكرية والتراخيص', 'Intellectual property & licensing', 'Intellectuele eigendom en licenties']),
    ('legal-affairs.html#compliance', ['التراخيص والامتثال', 'Permits & compliance', 'Vergunningen en naleving']),
    ('legal-affairs.html#finance', ['التمويل والشفافية', 'Funding & transparency', 'Financiering en transparantie']),
    ('legal-affairs.html#documents', ['سجل الوثائق والإجراءات', 'Document & action register', 'Documenten- en actieregister'])])
under('about-luxdot.html',[('participate.html',['الشراكات والمشاركة','Partnerships & participation','Samenwerking & deelname']),('support.html',['ادعم نقطة نور','Support LuxDot','Steun LuxDot']),'open-knowledge-covenant.html','corrections.html'])
under('participate.html',[
 ('participate.html#partnerships',['التعاون المؤسسي','Institutional collaboration','Institutionele samenwerking']),
 ('participate.html#contributions',['المساهمة المجتمعية والمعرفية','Community & knowledge contributions','Maatschappelijke en kennisbijdragen']),
 ('participate.html#process',['كيف يبدأ التعاون؟','Collaboration process','Samenwerkingsproces']),
 ('participate.html#contact',['جهز رسالة اهتمام بالتعاون','Prepare an expression of interest','Stel een interessebericht op']),
 ('participate.html#transparency',['الشفافية المؤسسية','Institutional transparency','Institutionele transparantie'])])
under('media.html',['media-center.html','media-observatory.html'])
under('radio.html',['radio-studio.html'])
under('sls-spectrum.html',['sls-system.html'])
under('audiovisual.html',['visual-library.html','audio-library.html','music-galaxy.html','tv.html','radio.html'])
under('library.html',['visual-library.html','audio-library.html','human-library.html','living-book.html','quran.html','tanakh.html','new-testament.html','gita.html','buddhist.html'])
under('faith.html',['common-ground.html','christianity-atlas.html','prophetic-traditions-atlas.html','prophets-stories.html','quran.html','tanakh.html','new-testament.html'])
under('prophetic-traditions-atlas.html',['prophets-stories.html','prophets-genealogy-timeline.html'])
under('humanity.html',['prophets-stories.html','pioneers-transformers-atlas.html','civilization-transformers-atlas.html'])
under('pioneers-transformers-atlas.html',['civilization-transformers-atlas.html'])
under('savior-atlas.html',['universal-saviour.html','savior-deepening.html','messianic-names-numbers-atlas.html','number-letter-lab.html'])
under('human-systems-lab.html',sorted(k for k in pages if re.fullmatch(r'hsl-[^/]+\.html',k)))
under('praxis.html',sorted(k for k in pages if k.startswith('praxis-')))
under('values.html',sorted(k for k in pages if k.startswith('value-')))
under('philosophy-atlas.html',sorted(k for k in pages if re.fullmatch(r'phi-\d+\.html',k)))
under('extraterrestrial-intelligence-atlas.html',sorted(k for k in pages if re.fullmatch(r'eti-\d+\.html',k)))
under('prophets-stories.html',sorted(k for k in pages if k.startswith('prophets/')))
under('savior-atlas.html',sorted(k for k in pages if k.startswith('research/savior/')))
# Real music catalog filter locations, not artificial URLs.
music=[('instruments',['الآلات الموسيقية','Instruments','Instrumenten']),('musicians',['الموسيقيون','Musicians','Musici']),('schools',['المدارس الموسيقية','Schools','Scholen']),('genres',['الأنواع الموسيقية','Genres','Genres'])]
under('music-galaxy.html',[('music-catalogue.html',['فهرس الموسيقى','Music catalogue','Muziekcatalogus'])])
under('music-catalogue.html',[(f'music-catalogue.html?category={k}',t) for k,t in music])
# Person-record query routes and verified individual profile files.
DOMAIN_EN={
'الفلسفة والمنهج والمدارس الفلسفية':('Philosophy & schools','Filosofie en scholen'),
'الأدب والشعر والسرد':('Literature & poetry','Literatuur en poëzie'),
'الرياضيات والمنطق':('Mathematics & logic','Wiskunde en logica'),
'الطب والتشريح والأعصاب':('Medicine & neuroscience','Geneeskunde en neurowetenschap'),
'الفنون البصرية والتصميم':('Visual arts & design','Beeldende kunst en design'),
'الفلك والكون':('Astronomy & cosmos','Astronomie en kosmos'),
'الفيزياء والطاقة':('Physics & energy','Natuurkunde en energie'),
'الموسيقى والتأليف والأداء':('Music & performance','Muziek en uitvoering'),
'الأحياء والتطور والبيئة':('Biology & ecology','Biologie en ecologie'),
'الحوسبة والمعلومات والذكاء الاصطناعي':('Computing & AI','Informatica en AI'),
'الهندسة والاختراع':('Engineering & invention','Techniek en uitvinding'),
'الفلسفة والمنهج والعلوم الإنسانية':('Philosophy & humanities','Filosofie en geesteswetenschappen'),
'الكيمياء والمواد':('Chemistry & materials','Scheikunde en materialen'),
'العمارة والعمران':('Architecture & cities','Architectuur en steden'),
'الاجتماع والاقتصاد والنفس':('Society, economy & psychology','Samenleving, economie en psychologie'),
'اللغة واللسانيات والكتابة':('Language & writing','Taal en schrift')}
for kind,records in people.items():
    parent=existing('philosophy-atlas.html' if kind=='philosophy' else 'civilization-transformers-atlas.html')
    for item in records:
        if kind=='philosophy': label=item.get('group') or ['الفلاسفة','Philosophers','Filosofen']
        else:
            domain=(item.get('domains') or ['التخصصات الأخرى'])[0]
            label=[domain,*DOMAIN_EN.get(domain,('',''))]
        slug=hashlib.sha1((kind+'|'+label[0]).encode()).hexdigest()[:10]
        branch=group(parent,kind+'-'+slug,label)
        target=item.get('profile') or 'person-record.html?'+urlencode({'person':item['en']})
        link(target,branch,[item['ar'],item['en'],item['en']])
# Keep project entries cross-linked without making a second copy of galaxies.
project_js=(ROOT/'luxdot-projects-v5.js').read_text(encoding='utf-8')
for dest in dict.fromkeys(re.findall(r"['\"]([a-z0-9_/-]+\.html)['\"]",project_js)):
    if dest.lstrip('/') in pages:link(dest,existing('projects.html'))
# Real sections/atlas entry points: only their main-content internal links are
# considered, and already classified pages do not acquire speculative parents.
catalogs=['library.html','visual-library.html','audio-library.html','faith.html','christianity-atlas.html',
 'humanity.html','human-library.html','pioneers-transformers-atlas.html','prophets-stories.html',
 'prophetic-traditions-atlas.html','savior-atlas.html','savior-deepening.html','universal-saviour.html',
 'memory.html','values.html','luxdot-hypotheses.html','history-galaxy.html','biology-animals-galaxy.html',
 'extraterrestrial-intelligence-atlas.html','underground-world-atlas.html','mysterious-islands-atlas.html',
 'letter-number-symbol-galaxy.html','numerical-atlas.html','knowledge-laws-galaxy.html','laws-principles-atlas.html',
 'linguistics-galaxy.html','music-galaxy.html','praxis.html','audiovisual.html','nusantara.html',
 'kids-galaxy.html','pet-galaxy.html','media-observatory.html','media-center.html']
for parent in catalogs:
    id=existing(parent)
    if not id:continue
    for raw,label in pages[parent].links:
        key=urlkey(raw,parent)
        if not key or key==parent or key.split('#')[0]==parent and '#' not in key:continue
        # Avoid promoting cross-references or repeating root navigation.
        if key in canonical:continue
        if '#' in key:
            title=title_labels(clean(label),key.split('#')[-1].replace('-',' ')) if 1<len(clean(label))<=110 else None
            basekey=key.split('#')[0]
            where=canonical.get(basekey,id)
            link(raw,where,title,base=parent)
        else:link(raw,id,base=parent)
# The live research manifest explicitly provides 12 scientific clusters.
research=existing('research.html')
clusters={c['id']:group(research,'research-'+c['id'],c['name']) for c in cluster_data['clusters']}
for r in cluster_data['records']:
    p=r['id'];primary=clusters.get(r['primary'])
    if primary:link(p,primary)
    for c in r.get('secondary',[]):
        if c in clusters:link(p,clusters[c])
# Named institutional/functional roots and clear, previously existing families.
under('memory.html',sorted(k for k in pages if k.endswith('-memory.html'))+['memory-submit.html','timeline.html','everyday-good.html'])
under('everyday-good.html',['salihin-petra-de-wit.html','salihin-yahya-al-kodmani.html'])
under('savior-atlas.html',['guardian-benefactor.html'])
under('about-luxdot.html',[('report-verify.html',['التحقق من بصمة التقرير','Verify a report','Rapport verifiëren']),'development-live.html'])
under('nabd.html',['pulse-methodology.html'])
under('sls-system.html',['symbol-dictionary.html','sls-universal-language.html'])
under('removing-harm-way.html',['harm-map.html'])
under('world-calendar.html',['calendar.html'])
# Find any remaining published routes. The fallback is honest rather than
# falsely inferring a parent from an arbitrary backlink.
other=group(HOME,'other',['صفحات ومراجع إضافية','Additional pages & references','Aanvullende pagina’s en bronnen'])
for p in pages:
    if p not in canonical and p!='person-record.html':link(p,other)
# Remove any empty group (some data may later be deprecated).
for id in list(nodes):
    if id.startswith('g:') and not children[id]:
        children[nodes[id]['parent']].remove(id);del nodes[id]
# Curated Dutch index titles fill missing labels only; they are not claims of full translation.
overrides=json.loads((ROOT/'data/dutch-index-titles.json').read_text(encoding='utf-8'))['titles']
used=set()
for node in nodes.values():
    key=(node.get('href') or '').lstrip('/')
    if key in overrides:
        if node.get('canonical'):used.add(key)
        if not node['labels'][2]:node['labels'][2]=overrides[key]
assert used==set(overrides), sorted(set(overrides)-used)
# ETI atlas routes carry the exact title of the underlying authored record,
# including anchors. Do not use the generic "Read research" link caption.
pack=read_json('data/content-locales/index.json')['strings']
for node in nodes.values():
    key=(node.get('href') or '').lstrip('/')
    if key=='extraterrestrial-intelligence-atlas.html':
        titlekey='eti-atlas.title'
    elif key=='underground-world-atlas.html':
        titlekey='au-atlas.title'
    elif key=='mysterious-islands-atlas.html':
        titlekey='gi-atlas.title'
    elif key=='island-socotra.html':
        titlekey='gi-socotra.04'
    elif key in {'island-rapa-nui.html','island-hashima.html','island-sable.html','island-island-of-dolls.html','island-java.html','island-hy-brasil.html','island-bla-jungfrun.html','island-hormuz.html','island-isle-of-wight.html','island-euboea.html','island-mannar.html','island-pitcairn.html','island-mangareva.html','island-borneo.html','island-bikini-atoll.html','island-tarawa.html','island-iwo-to.html','island-okinawa.html','island-daksa.html'}:
        code={'island-rapa-nui.html':'gi02','island-hashima.html':'gi03','island-sable.html':'gi04','island-island-of-dolls.html':'gi05','island-java.html':'gi06','island-hy-brasil.html':'gi14','island-bla-jungfrun.html':'gi11','island-hormuz.html':'gi12','island-isle-of-wight.html':'gi13','island-euboea.html':'gi21','island-mannar.html':'gi17','island-pitcairn.html':'gi18','island-mangareva.html':'gi19','island-borneo.html':'gi20','island-bikini-atoll.html':'gi07','island-tarawa.html':'gi08','island-iwo-to.html':'gi09','island-okinawa.html':'gi10','island-daksa.html':'gi16'}[key]
        titlekey='gi-atlas.'+code+'.title'
    else:
        match=re.fullmatch(r'eti-(\d{2})\.html(?:#(r\d+))?',key)
        if not match:continue
        titlekey='eti.'+match[1]+'.'+(match[2] or 'title')
    if titlekey in pack:
        row=pack[titlekey]['translations']
        node['labels']=[row[l] for l in ('ar','en','nl')]
        node['locales']=row
data={'version':'LX-NAV-TREE-001','root':HOME,'nodes':list(nodes.values())}
payload=json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n'
if '--check' in sys.argv:
    assert OUT.exists() and OUT.read_text(encoding='utf-8')==payload, 'Run tools/generate_navigation_tree.py to rebuild the tree'
else:OUT.write_text(payload,encoding='utf-8')
print(f'{len(pages)} public HTML routes; {len(canonical)} canonical destinations; {len(nodes)} tree nodes; {len(children.get(other,[]))} additional pages.')
