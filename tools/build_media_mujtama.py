#!/usr/bin/env python3
"""Generate curated Mujtama cards from verified publisher records; preserve other HTML."""
from pathlib import Path
import json, html, re
ROOT=Path(__file__).resolve().parents[1]
D=json.loads((ROOT/'data/media-mujtama.json').read_text())
def e(s): return html.escape(str(s),quote=True)
def l(ar,en,nl,tag='span',extra=''): return f'<{tag} data-lmd-en="{e(en)}" data-lmd-nl="{e(nl)}" {extra}>{e(ar)}</{tag}>'
def link(url,ar,en,nl,external=False,cls=''):
    attrs=f'href="{e(url)}" class="{cls}" '+('target="_blank" rel="noopener noreferrer"' if external else 'data-lmd-route')
    return l(ar,en,nl,'a',attrs)
def episode(x):
    vid=x['id']; t=x['title']; cats=' '.join(x['topics']); yt=x['youtube'];
    return f'''<article class="tv-episode" data-tv-cat="{cats}" data-source="mujtama" translate="no">
<button type="button" class="tv-episode-play" data-tv-video="{vid}" data-tv-start="0" data-tv-title="{e(t['ar'])}" data-tv-title-en="{e(t['en'])}" data-tv-title-nl="{e(t['nl'])}" data-tv-source="mujtama" data-tv-url="{e(yt)}" data-tv-keywords="{e(x['publisherTitle'])} باسم الجمل مجتمع Mujtama Bassem Al-Jamal" data-tv-related="{e(x['related'])}"><img class="tv-episode-thumb" loading="lazy" decoding="async" src="https://i.ytimg.com/vi/{vid}/hqdefault.jpg" alt=""><span class="tv-episode-info">{l(t['ar'],t['en'],t['nl'],'strong')}<span class="lmd-meta"><small>{l('مجتمع · حوار بالعربية','Mujtama · Arabic interview','Mujtama · Arabisch interview')}</small><time datetime="{x['date']}" dir="ltr">{x['date']}</time></span></span></button>
{link(yt,'YouTube ↗','YouTube ↗','YouTube ↗',True)} {link(x['publisher'],'صفحة الحلقة ↗','Publisher episode ↗','Aflevering uitgever ↗',True,'lmd-source')} {link(x['related'],'تقاطع معرفي ↗','Related LuxDot topic ↗','Verwant LuxDot-onderwerp ↗',False,'lmd-related')}
</article>'''
def source_card():
    s=D['source'];return f'''<article class="tv-source lmd-new-source" id="mujtama-source" data-tv-cat="history philosophy faith society language science art mystery" data-source="mujtama" translate="no">
{l('مجتمع مع د. باسم الجمل','Mujtama with Dr Bassem Al-Jamal','Mujtama met dr. Bassem Al-Jamal','h4')}
{l('حوارات طويلة في الفلسفة والأديان واللغة والتاريخ والعلوم والموسيقى. 14 حلقة منتقاة، والبرنامج الأصلي يضم 113 حلقة عند مراجعة 21 ديسمبر 2026.','Long-form conversations on philosophy, religion, language, history, science and music. 14 selected episodes; the publisher listed 113 on 21 December 2026.','Lange gesprekken over filosofie, religie, taal, geschiedenis, wetenschap en muziek. 14 geselecteerde afleveringen; de uitgever vermeldde 113 op 21 december 2026.','p')}
{l('حوارات وآراء · ليست مراجعة علمية أو اعتمادًا لجميع الادعاءات','Interviews and viewpoints · not a scientific review or endorsement of all claims','Interviews en standpunten · geen wetenschappelijke toetsing of instemming met alle claims','small')}
<div class="tv-actions"><button type="button" class="tv-watch" data-tv-list="{s['uploadPlaylist']}" data-tv-title="مجتمع · أرشيف القناة" data-tv-title-en="Mujtama · channel uploads" data-tv-title-nl="Mujtama · kanaalarchief" data-tv-source="mujtama" data-tv-url="{s['channel']}" data-lmd-en="▶ Channel uploads" data-lmd-nl="▶ Kanaalarchief">▶ تشغيل أرشيف القناة</button>{link(s['program'],'كل حلقات باسم الجمل ↗','All Bassem Al-Jamal episodes ↗','Alle Bassem Al-Jamal-afleveringen ↗',True)}{link(s['channel'],'القناة الموثّقة ↗','Verified channel ↗','Geverifieerd kanaal ↗',True)}{link(s['podcast'],'البودكاست الصوتي ↗','Audio podcast ↗','Audiopodcast ↗',True)}</div></article>'''
def replace_block(s,key,content):
    start,end=f'<!-- {key}:start -->',f'<!-- {key}:end -->'; block=start+'\n'+content+'\n'+end
    if start in s: return re.sub(re.escape(start)+'.*?'+re.escape(end),lambda _:block,s,flags=re.S)
    raise ValueError(f'missing marker {key}')
if __name__=='__main__':
    p=ROOT/'tv.html';s=p.read_text();s=replace_block(s,'mujtama-episodes','\n'.join(episode(x) for x in reversed(D['episodes'])));s=replace_block(s,'mujtama-source',source_card());p.write_text(s)
