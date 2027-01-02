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

subprocess.run(['node', 'tools/test_pulse_shell.cjs'], check=True)

subprocess.run(['node', 'tools/test_kids_atlas.js'], check=True)

subprocess.run(['node', 'tools/test_pet_galaxy.js'], check=True)

subprocess.run(['node', 'tools/test_pet_home_card.js'], check=True)

subprocess.run(["python", "tools/test_unified_shell.py"], check=True)

subprocess.run(["python", "tools/generate_navigation_tree.py", "--check"], check=True)
subprocess.run(["node", "tools/test_navigation_tree.cjs"], check=True)

subprocess.run(["python", "tools/generate_knowledge_index.py", "--check"], check=True)
subprocess.run(["node", "tools/test_knowledge_index.cjs"], check=True)

subprocess.run(["python", "tools/generate_research_quality.py", "--check"], check=True)
subprocess.run(["node", "tools/test_research_quality.cjs"], check=True)
subprocess.run(["python", "tools/generate_socotra_locales.py", "--check"], check=True)
subprocess.run(["node", "tools/test_bilingual_navigation.cjs"], check=True)
subprocess.run(["node", "tools/test_research_quality_dashboard_locales.cjs"], check=True)
subprocess.run(["python", "tools/generate_research_quality_inline_locales.py", "--check"], check=True)
subprocess.run(["python", "tools/generate_research_triage_locales.py", "--check"], check=True)
subprocess.run(["node", "tools/test_research_triage_locales.cjs"], check=True)
subprocess.run(["python", "tools/generate_research_review_locales.py", "--check"], check=True)
subprocess.run(["node", "tools/test_research_review_locales.cjs"], check=True)
subprocess.run(["node", "tools/test_research_quality_inline_locales.cjs"], check=True)

subprocess.run(["python", "tools/generate_public_seo.py", "--check"], check=True)
subprocess.run(["node", "tools/test_performance.cjs"], check=True)

subprocess.run(["node", "tools/test_knowledge_atlas.cjs"], check=True)

subprocess.run(["node", "tools/test_academy_v2.cjs"], check=True)
subprocess.run(["node", "tools/test_academy_knowledge.cjs"], check=True)

subprocess.run(["node", "tools/test_participate.cjs"], check=True)

subprocess.run(["python", "tools/generate_workbench_index.py", "--check"], check=True)
subprocess.run(["node", "tools/test_workbench.cjs"], check=True)
subprocess.run(["python", "tools/generate_semantic_network.py", "--check"], check=True)
subprocess.run(["node", "tools/test_semantic_network.cjs"], check=True)

subprocess.run(["node", "tools/test_institutional_memory.cjs"], check=True)

subprocess.run(["python", "tools/generate_kaizen_observatory.py", "--check"], check=True)
subprocess.run(["node", "tools/test_kaizen_observatory.cjs"], check=True)

subprocess.run(["node", "tools/test_text_method20.cjs"], check=True)
subprocess.run(["node", "tools/test_review_triage21.cjs"], check=True)
subprocess.run(["node", "tools/test_accessibility22.cjs"], check=True)
subprocess.run(["python", "tools/test_reading_quality23.py"], check=True)
subprocess.run(["node", "tools/test_locale_expansion24.cjs"], check=True)

subprocess.run(["node", "tools/test_harm_locale25.cjs"], check=True)

subprocess.run(["node", "tools/test_locale_admin_review26.cjs"], check=True)

subprocess.run(["node", "tools/test_harm_public27.cjs"], check=True)

subprocess.run(["node", "tools/test_social_links.cjs"], check=True)

subprocess.run(["node", "tools/test_locale_continuity28.cjs"], check=True)

subprocess.run(["node", "tools/test_research_locale29.cjs"], check=True)
subprocess.run(["python", "tools/generate_savior_research_locales.py", "--check"], check=True)
subprocess.run(["python", "tools/generate_underground_research_locales.py", "--check"], check=True)
subprocess.run(["python", "tools/generate_underground_atlas_locales.py", "--check"], check=True)
subprocess.run(["python", "tools/generate_islands_atlas_locales.py", "--check"], check=True)
subprocess.run(["python", "tools/generate_island_research_locales.py", "--check"], check=True)
subprocess.run(["python", "tools/generate_eti_research_locales.py", "--check"], check=True)
subprocess.run(["python", "tools/generate_eti_atlas_locales.py", "--check"], check=True)

subprocess.run(["node", "tools/test_research_filter30.cjs"], check=True)
subprocess.run(["node", "tools/test_research_reading31.cjs"], check=True)

subprocess.run(["node", "tools/test_living_graph33.cjs"], check=True)

subprocess.run(["node", "tools/test_living_graph34.cjs"], check=True)

subprocess.run(["node", "tools/test_living_graph35.cjs"], check=True)

subprocess.run(["node", "tools/test_living_graph36.cjs"], check=True)

subprocess.run(["python", "tools/generate_review_lifecycle.py", "--check"], check=True)
subprocess.run(["python", "tools/test_review_lifecycle37.py"], check=True)
subprocess.run(["node", "tools/test_review_lifecycle37.cjs"], check=True)

subprocess.run(["node", "tools/test_comparison38.cjs"], check=True)

subprocess.run(["node", "tools/test_argument39.cjs"], check=True)

subprocess.run(["node", "tools/test_gap40.cjs"], check=True)

subprocess.run(["node", "tools/test_enrichment41.cjs"], check=True)
subprocess.run(["node", "tools/test_local_atlas42.cjs"], check=True)
subprocess.run(["node", "tools/test_shaam_atlas_visual.cjs"], check=True)

subprocess.run(["node", "tools/test_radio_rafi.cjs"], check=True)
subprocess.run(["node", "tools/test_radio_continuity.cjs"], check=True)
subprocess.run(["node", "tools/test_heritage43.cjs"], check=True)
subprocess.run(["node", "tools/test_heritage_field44.cjs"], check=True)
subprocess.run(["node", "tools/test_heritage_field45.cjs"], check=True)
