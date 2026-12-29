#!/usr/bin/env python3
"""Static site health audit for LuxDot.

Checks HTML structure, duplicate IDs, local links/assets, document metadata,
and basic language/accessibility signals without requiring third-party packages.
"""
from __future__ import annotations

import argparse
import json
import re
from collections import Counter
from dataclasses import dataclass, asdict
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
SKIP_DIRS = {'.git', 'node_modules'}
IGNORE_SCHEMES = ('http:', 'https:', 'mailto:', 'tel:', 'data:', 'javascript:')

@dataclass
class Issue:
    severity: str
    path: str
    code: str
    detail: str

# Static accessible-name evidence only; JavaScript-generated names remain a runtime review item.
VOID_TAGS = {'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}
CONTROL_TAGS = {'button','input','select','textarea'}

def meaningful(value):
    return bool(value and any(c.isalnum() for c in value))

class AuditParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids=[]; self.refs=[]; self.lang=None; self.title=[]
        self.meta_description=False; self.body_seen=False; self.head_open=False
        self.elements_before_body=[]; self.images=[]; self.controls=[]
        self.stack=[]; self.by_id={}; self.labels=[]
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag == 'html': self.lang=a.get('lang')
        if tag == 'head': self.head_open=True
        if tag == 'body': self.body_seen=True
        elif not self.body_seen and not self.head_open and tag not in {'html','head'}:
            self.elements_before_body.append(tag)
        node={'tag':tag,'attrs':a,'text':[],'labels':[n for n in self.stack if n['tag']=='label']}
        if 'id' in a:
            self.ids.append(a['id']); self.by_id.setdefault(a['id'],node)
        if tag == 'label': self.labels.append(node)
        if tag in {'a','link'} and a.get('href'): self.refs.append((tag,a['href']))
        if tag in {'script','img','iframe','source','video','audio'} and a.get('src'): self.refs.append((tag,a['src']))
        if tag == 'meta' and a.get('name','').lower() == 'description' and a.get('content','').strip(): self.meta_description=True
        if tag == 'img':
            self.images.append(a)
            if a.get('alt') and a.get('aria-hidden')!='true':
                for n in self.stack:
                    if n['tag'] in {'button','label'} or n['attrs'].get('id'): n['text'].append(a['alt'])
        if tag in CONTROL_TAGS: self.controls.append(node)
        if tag not in VOID_TAGS: self.stack.append(node)
    def handle_startendtag(self,tag,attrs):
        self.handle_starttag(tag,attrs)
        if tag not in VOID_TAGS:self.handle_endtag(tag)
    def handle_endtag(self, tag):
        if tag == 'head': self.head_open=False
        for i in range(len(self.stack)-1,-1,-1):
            if self.stack[i]['tag']==tag:
                del self.stack[i:]; break
    def handle_data(self, data):
        if not data.strip() or any(n['tag'] in {'script','style','template'} for n in self.stack):return
        if any(n['tag']=='title' for n in self.stack):self.title.append(data)
        for i,n in enumerate(self.stack):
            if n['tag'] in {'button','label'} or n['attrs'].get('id'):
                # Selected option text alone is not the label of a select field.
                if n['tag']=='label' and any(x['tag']=='select' for x in self.stack[i+1:]):continue
                if not any(x['attrs'].get('aria-hidden')=='true' for x in self.stack[i+1:]):n['text'].append(data)
    def has_static_name(self,node):
        tag,a=node['tag'],node['attrs']
        if meaningful(a.get('aria-label')) or meaningful(a.get('title')): return True
        refs=[self.by_id.get(k) for k in (a.get('aria-labelledby') or '').split()]
        if any(x and meaningful(' '.join(x['text'])) for x in refs):return True
        labels=node['labels']+[n for n in self.labels if a.get('id') and n['attrs'].get('for')==a['id']]
        if any(meaningful(' '.join(n['text'])) for n in labels):return True
        if tag=='button' and meaningful(' '.join(node['text'])):return True
        if tag=='input':
            kind=a.get('type','text').lower()
            if kind in {'submit','reset'}:return True
            if kind=='button' and meaningful(a.get('value')):return True
            if kind=='image' and meaningful(a.get('alt')):return True
        return False

def iter_html():
    for p in ROOT.rglob('*.html'):
        if not any(part in SKIP_DIRS for part in p.parts):
            yield p

def local_target(source: Path, raw: str):
    raw=raw.strip()
    if not raw or raw.startswith('#') or raw.lower().startswith(IGNORE_SCHEMES): return None
    split=urlsplit(raw)
    if split.netloc: return None
    path=unquote(split.path)
    if not path: return None
    if path.startswith('/'):
        target=ROOT/path.lstrip('/')
    else:
        target=source.parent/path
    return target

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--fail-on', choices=['none','error','warning'], default='error')
    ap.add_argument('--json', action='store_true', help='Emit audit data as JSON for the local improvement generator')
    args=ap.parse_args()
    issues=[]; pages=0; refs=0
    for p in iter_html():
        pages += 1
        rel=p.relative_to(ROOT).as_posix()
        try: text=p.read_text(encoding='utf-8')
        except Exception as e:
            issues.append(Issue('error',rel,'read-failure',str(e))); continue
        parser=AuditParser()
        try: parser.feed(text)
        except Exception as e:
            issues.append(Issue('error',rel,'html-parse',str(e))); continue
        if '<html' not in text.lower(): issues.append(Issue('error',rel,'missing-html','Missing <html> element'))
        if '<head' not in text.lower(): issues.append(Issue('error',rel,'missing-head','Missing <head> element'))
        if '<body' not in text.lower(): issues.append(Issue('error',rel,'missing-body','Missing <body> element'))
        if parser.elements_before_body:
            issues.append(Issue('warning',rel,'content-before-body','Element(s) outside <body>: '+', '.join(parser.elements_before_body[:5])))
        dups=[k for k,v in Counter(parser.ids).items() if v>1]
        if dups: issues.append(Issue('error',rel,'duplicate-id','Duplicate id(s): '+', '.join(dups[:10])))
        title=''.join(parser.title).strip()
        if not title: issues.append(Issue('warning',rel,'missing-title','Missing or empty <title>'))
        if not parser.lang: issues.append(Issue('warning',rel,'missing-lang','Missing html[lang]'))
        if not parser.meta_description: issues.append(Issue('info',rel,'missing-description','No meta description'))
        for attrs in parser.images:
            if 'alt' not in attrs: issues.append(Issue('warning',rel,'img-alt','Image missing alt attribute'))
        for node in parser.controls:
            tag,attrs=node['tag'],node['attrs']
            if tag == 'input' and attrs.get('type','text').lower() == 'hidden': continue
            if not parser.has_static_name(node):
                # An id alone, option text or a placeholder is not proof of an accessible name.
                dynamic=any(k in attrs for k in ('data-t','data-i','data-i18n','data-i-placeholder','data-ph'))
                code='runtime-label-review' if dynamic else 'control-label'
                kind=attrs.get('id') or attrs.get('name') or attrs.get('class') or ''
                issues.append(Issue('info',rel,code,f'{tag} {kind[:70]}: no verified static accessible name'))
        for tag,raw in parser.refs:
            refs += 1
            target=local_target(p,raw)
            if target is None: continue
            try: resolved=target.resolve()
            except Exception: resolved=target
            try: resolved.relative_to(ROOT.resolve())
            except ValueError:
                issues.append(Issue('warning',rel,'path-escape',f'{tag}: {raw}')); continue
            if not target.exists():
                # Pretty/extensionless routes may be handled externally; LuxDot is static, so flag them.
                issues.append(Issue('error',rel,'missing-local-target',f'{tag}: {raw} -> {target.relative_to(ROOT)}'))
    counts=Counter(i.severity for i in issues)
    if args.json:
        print(json.dumps({'method':'static-name-evidence-v2', 'pages':pages, 'references':refs, 'counts':{k:counts[k] for k in ('error','warning','info')}, 'issues':[asdict(i) for i in issues]},ensure_ascii=False))
    else:
        print(f'LuxDot site-health: {pages} HTML pages, {refs} local/external references inspected')
        print(f"Issues: {counts['error']} error(s), {counts['warning']} warning(s), {counts['info']} info")
        for i in issues:
            print(f'{i.severity.upper():7} {i.path} [{i.code}] {i.detail}')
    if args.fail_on == 'none': return 0
    if args.fail_on == 'error' and counts['error']: return 1
    if args.fail_on == 'warning' and (counts['error'] or counts['warning']): return 1
    return 0

if __name__ == '__main__':
    raise SystemExit(main())
