from pathlib import Path

shell = Path('player-shell.html').read_text(encoding='utf-8')
required = [
    "history.replaceState({luxdotShell:true,page:current},'',publicUrl(current))",
    "history.pushState({luxdotShell:true,page:current},'',publicUrl(current))",
    "e.origin!==location.origin",
    "u.searchParams.delete('luxembed')",
    "frame.src=embedded(current)",
]
missing = [needle for needle in required if needle not in shell]
if missing:
    raise SystemExit('Shell navigation contract missing: ' + ', '.join(missing))
if "page='+encodeURIComponent" in shell:
    raise SystemExit('Shell must not expose nested player-shell URLs after startup.')
print('Shell navigation contract passed.')

# Shared language foundation regression tests run under existing Static QA.
import subprocess
subprocess.run(['node', 'tools/test_language_foundation.js'], check=True)


subprocess.run(['node', 'tools/test_language_round2.js'], check=True)

subprocess.run(['node', 'tools/test_kids_atlas.js'], check=True)

subprocess.run(['node', 'tools/test_pet_galaxy.js'], check=True)

subprocess.run(['node', 'tools/test_pet_home_card.js'], check=True)

subprocess.run(["python", "tools/test_unified_shell.py"], check=True)

subprocess.run(["python", "tools/generate_navigation_tree.py", "--check"], check=True)
subprocess.run(["node", "tools/test_navigation_tree.cjs"], check=True)
