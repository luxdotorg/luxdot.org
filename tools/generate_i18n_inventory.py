#!/usr/bin/env python3
"""Refresh the evidence inventory; preserve editorial native claims, never invent reviews."""
import json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'data/i18n-coverage.json'
LANGS='ar|en|nl|de|fr|es|tr|uk|pl|he|fa|hi|id|zh|pt|sw|ku|jv'
prior=json.loads(OUT.read_text(encoding='utf-8')) if OUT.exists() else {}
result={}
for file in sorted(ROOT.rglob('*.html')):
    if any(x in ('.git','node_modules','artifacts') for x in file.relative_to(ROOT).parts):
        continue
    path=file.relative_to(ROOT).as_posix()
    s=file.read_text(encoding='utf-8')
    tag=re.search(r'<html\b[^>]*>',s,re.I)
    declared=re.search(r'\blang\s*=\s*["\']([^"\']+)',tag[0],re.I) if tag else None
    links=re.findall(r'<script\b[^>]*\bsrc\s*=\s*["\']([^"\']+)["\']',s,re.I)
    def script(name):
        return any(re.search(r'(?:^|/)'+re.escape(name)+r'(?:\?|$)',x) for x in links)
    old=prior.get(path,{})
    result[path]={'native':old.get('native',[]),'source':declared[1] if declared else None,'signals':{
        'panels':sorted(set(re.findall(r'\bdata-locale\s*=\s*["\']([a-z]+)["\']',s,re.I))),
        'attributes':sorted(set(re.findall(r'\bdata-('+LANGS+r')\s*=',s,re.I))),
        'core':script('language-core.js'),'auto':script('content-language-core.js'),
        'bridge':script('luxdot-shell-bridge.js'),
        'redirect':bool(re.search(r'<meta[^>]+http-equiv\s*=\s*["\']?refresh',s,re.I))},
        'review':old.get('review','unverified'),
        'nativeEvidence':old.get('nativeEvidence','legacy-index' if path in prior else 'not-registered')}
OUT.write_text('{\n'+',\n'.join('  '+json.dumps(k,ensure_ascii=False)+':'+json.dumps(v,ensure_ascii=False,separators=(',',':')) for k,v in result.items())+'\n}\n',encoding='utf-8')
print(f'Indexed {len(result)} HTML files; {sum(not x["signals"]["auto"] for x in result.values())} without direct content core')
