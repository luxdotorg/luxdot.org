"""LX-UI-UNIFIED-001: public pages must use the shared navigation shell."""
from pathlib import Path
from html.parser import HTMLParser

ROOT = Path('.')
NATIVE = set('academy common-ground cos environment-sustainability human-systems-field-lab human-systems-lab human-systems-observatory human-systems-simulation kids-galaxy living-book luxicon nabd pet-galaxy radio-studio report-verify ruth-606 salihin-petra-de-wit salihin-yahya-al-kodmani sls-spectrum sls-system support universal-saviour media-center'.split())
EXCEPTIONS = {'index.html','player-shell.html','philosophy-galaxy.html','stone-review.html','witness-vault.html','chaam-werbeek-our-lady-of-the-snows.html'}
class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.tags = []
        self.feed(path.read_text(encoding='utf-8'))
    def handle_starttag(self, tag, attrs):
        self.tags.append((tag,dict(attrs)))
    def scripts(self, name):
        return [v for tag,v in self.tags if tag=='script' and v.get('src','').split('?')[0].endswith('/'+name) or tag=='script' and v.get('src','').split('?')[0]==name]

pages = list(ROOT.rglob('*.html'))
for path in pages:
    if '.git' in path.parts: continue
    page = Page(path)
    shell = page.scripts('site-shell.js')
    if path.parent == ROOT and path.name in EXCEPTIONS:
        assert not shell, (path, 'purpose-built exception unexpectedly has the shared shell')
        continue
    assert len(shell) == 1, (path, 'must have exactly one shared shell')
    if path.stem not in NATIVE or path.parent != ROOT: continue
    assert len(page.scripts('luxdot-native-shell.js')) == 1, path
    assert any('data-lux-shell-native' in attrs for tag,attrs in page.tags if tag=='body'), path
    assert any('luxdot-native-shell.css' in attrs.get('href','') for tag,attrs in page.tags if tag=='link'), path
    if path.stem not in {'media-center','ruth-606'}:
        assert any('data-lux-legacy-header' in attrs and 'hidden' in attrs for tag,attrs in page.tags if tag=='header'), path
    for tag, attrs in page.tags:
        if tag=='select' and (attrs.get('id') in {'lang','pg-language','mc-lang'} or 'data-lang-select' in attrs):
            assert 'data-lux-native-language' in attrs, (path,attrs)
vault=(ROOT/'witness-vault.html').read_text(encoding='utf-8')
assert "connect-src 'none'" in vault and "frame-ancestors 'none'" in (ROOT/'_headers').read_text(encoding='utf-8')
assert 'luxdot-native-shell.js' not in vault
print(f'Unified shell: {len(pages)} HTML pages audited, {len(NATIVE)} adapted modules, {len(EXCEPTIONS)} purposeful exceptions.')
