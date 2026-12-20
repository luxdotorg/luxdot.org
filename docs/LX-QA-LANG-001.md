# LX-QA-LANG-001 — Arabic typography and language remediation

Arabic remains the source language. Use the same Noto Kufi Arabic typography in all Arabic UI surfaces; explicit source scripts, quotations and code remain distinguishable. Font assets are the original unmodified Noto Kufi Arabic v2.102 Regular/Bold TTF files distributed by Debian fonts-noto-core under the SIL Open Font License 1.1. CSS uses the local family alias LuxDot Kufi. No external Arabic WebFont is required by the foundation. The preview revealed that platform-v43.css used a highly specific legacy font selector; a dedicated cascade layer and the source selector were corrected to resolve that conflict.

## Phase 1 — shared foundation
- Use the existing language-core registry for navigation, labels, language direction and visible choices. All 18 codes retain their existing core/beta classifications. Shared shell bridge recovers the language core on pages without a direct import after parsing; older pages without the bridge are intentionally not migrated en masse in this phase.
- Arabic is the editorial master; English remains the bilingual companion. Preserve explicit locale panels and original text. A request to change language is carried through internal links, including clean URLs.
- Re-index all current HTML files. `native` retains historical declarations for compatibility; `source` and `signals` record observable HTML evidence, not translation quality. Every record is marked unverified until editorial review. The previous index's native flags may be incomplete or stale. No new translation is asserted merely because the document has a language attribute. Translation fallback may still use Google's external service and may fail, and individual applications may have separate locale logic.
- Resolve extensionless and directory URLs in the content-language index without ambiguous basename lookup. Protect only explicitly marked original-script spans or exact fixed names, rather than entire paragraphs containing names.

## Phase 2 — next work
1. Review native declarations and all primary navigation hubs, especially the dynamic Projects & Systems, Nabd, media, calendar, library, spectrum and radio; translate every key into the requested locales, including delayed dynamic content.
2. Migrate remaining stand-alone pages and apps with independent language logic. Preserve no-contact and submission/privacy functionality in any reporting tools; never issue real submissions in QA.
3. Human editorial review across languages, prioritizing Arabic master, English and Dutch, then other supported locales. Distinguish translated, partial, missing, auto, and reviewed in publication metadata. Do not equate machine translation with human review.
4. Extend CI from static registry tests to rendered page/locale/font coverage. No translation completeness claim until reviewed.

## Rebuild
Run `python3 tools/generate_i18n_inventory.py` from repository root before committing new or changed HTML. It will preserve historical native declarations, refresh observed signals, and mark new records unverified. Run `node tools/test_language_foundation.js` and `python3 tools/check_shell_contract.py`.
