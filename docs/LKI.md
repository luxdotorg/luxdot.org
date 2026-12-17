# LuxDot Knowledge Index (LKI) — v1.0

LKI identifies existing knowledge records in `luxdot-sls-spectrum.js` (`LKI_DATA`). It is a display/index identifier, not a review status or assertion of truth. No existing URL or SLS color/status is changed.

* Format: two uppercase ASCII letters + two decimal digits. The first is a Spectrum domain; the second is a subcategory within that domain. `00` is reserved for an explicitly designated parent collection; use `01–99` for records. R is a cross-domain investigation namespace rather than an extra Spectrum domain. Q, W and X remain unallocated.
* The 22 domain letters map directly to the existing Spectrum dictionary. LKI_DATA contains the Arabic, English and Dutch labels of each subcategory. The SLS catalog retains its existing domain and status tags, which need not match cross-domain R classification.
* The explicit path-to-code assignments are the registry, not a computed sort order. Never regenerate or renumber existing assignments, reuse retired IDs or silently allocate a reserved number. The canonical page path remains the original stable internal identity; known redirect paths and matching profiles share one code via the aliases map. Additional equivalent pages may be identified during editorial review. If recategorized, retain the original alias/code and permanent path, and document the migration.
* Some reserved codes are held for planned additions; their unpublished content is intentionally absent. Do not expose internal drafts merely because an identifier is reserved.
* To add a page: add its SLS catalog record, select a documented prefix, choose an unused nonreserved serial, add its explicit assignment and (if applicable) update its research manifest LKI field. If it is a redirect or duplicate entity, use a canonical alias instead.
* Check with `node tools/check-lki.js` and `node --check luxdot-sls-spectrum.js`. An LKI search supports exact codes and prefix searches in the SLS index, global search and research graph. Reports use the research code alongside—not instead of—the snapshot fingerprint.

## RE00 activated — 2026-12-17

The reserved parent `RE00` now identifies the independent living cluster, with 14 child dossiers. Explicitly activate `RE02`, `RE03`, `RM01`, `RM02`, `PH02`, `PH03`, `RP01`–`RP04`, `RC01`; allocate previously unassigned `DF08` to Ningyo folklore. Retain `RE01` and `PH01` without renumbering. This is a source-reviewed initial publication, not evidence that extraordinary claims are true. The graph manifest `cluster` field is an organizational relationship, not an assertion of physical or causal connection.
