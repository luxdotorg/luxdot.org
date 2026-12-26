# LX-QA-LANG-002 — Translation isolation (2026-12-20)
## Confirmed live defect
On /home?lang=he the selected site locale was Hebrew, but the Google widget retained French from a prior session. The actual document language and hero were French, selected Hebrew labels were mixed with Arabic and English. The widget did not expose Hebrew or Javanese under their modern codes.
## Remediation
- All 18 registry languages have local draft homepage dictionaries and quick-link labels. Validate each key, not merely language presence.
- English companion text is opt-in per locale; default single language.
- Google legacy aliases iw/jw and zh-CN, explicit cookie reset and exact widget option verification. A successful widget selection is not evidence that every string is translated.
- Shared shell fallback loader, footer/search presentation, Persian RTL, project card and Pulse locale preservation.
- External machine translation disabled for privacy-sensitive routes; maintain local translations there.
- Untranslated content and automatically translated content are not editorially verified. All 732 inventoried HTML paths require a route-by-locale rendered review, and names, original quotations and source documents may intentionally remain original.
