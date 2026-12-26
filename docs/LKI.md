# LuxDot Knowledge Index (LKI) — v1.0

LKI identifies existing knowledge records in `luxdot-sls-spectrum.js` (`LKI_DATA`). It is a display/index identifier, not a review status or assertion of truth. No existing URL or SLS color/status is changed.

* Format: two uppercase ASCII letters + two decimal digits. The first is a Spectrum domain; the second is a subcategory within that domain. `00` is reserved for an explicitly designated parent collection; use `01–99` for records. R is a cross-domain investigation namespace rather than an extra Spectrum domain. Q and W remain unallocated; X is unallocated except for the already-published Christianity Atlas code XC00, retained for compatibility.
* The 22 domain letters map directly to the existing Spectrum dictionary. LKI_DATA contains the Arabic, English and Dutch labels of each subcategory. The SLS catalog retains its existing domain and status tags, which need not match cross-domain R classification.
* The explicit path-to-code assignments are the registry, not a computed sort order. Never regenerate or renumber existing assignments, reuse retired IDs or silently allocate a reserved number. The canonical page path remains the original stable internal identity; known redirect paths and matching profiles share one code via the aliases map. Additional equivalent pages may be identified during editorial review. If recategorized, retain the original alias/code and permanent path, and document the migration.
* Some reserved codes are held for planned additions; their unpublished content is intentionally absent. Do not expose internal drafts merely because an identifier is reserved.
* To add a page: add its SLS catalog record, select a documented prefix, choose an unused nonreserved serial, add its explicit assignment and (if applicable) update its research manifest LKI field. If it is a redirect or duplicate entity, use a canonical alias instead.
* Check with `node tools/check-lki.js` and `node --check luxdot-sls-spectrum.js`. An LKI search supports exact codes and prefix searches in the SLS index, global search and research graph. Reports use the research code alongside—not instead of—the snapshot fingerprint.

## RE00 activated — 2026-12-17

The reserved parent `RE00` now identifies the independent living cluster, with 14 child dossiers. Explicitly activate `RE02`, `RE03`, `RM01`, `RM02`, `PH02`, `PH03`, `RP01`–`RP04`, `RC01`; allocate previously unassigned `DF08` to Ningyo folklore. Retain `RE01` and `PH01` without renumbering. This is a source-reviewed initial publication, not evidence that extraordinary claims are true. The graph manifest `cluster` field is an organizational relationship, not an assertion of physical or causal connection.


## GI00 activated — 2026-12-17

Activate GI00 and 20 child dossiers: GI01–GI14 and GI16–GI21. GI15 and GI22 remain reserved until the entities can be positively identified. GI14 is documented map folklore, not a verified geographic site; no coordinates. GI05 is a chinampa and uses a clearly labeled Xochimilco area reference; all other 18 geographic markers are approximate island or atoll reference positions. The graph cluster is organizational; in the universe view these Earth-related dossiers are allocated symbolically around Earth, not exact astronomical positions. Land geometry: Natural Earth 1:110m (public domain).

## AU00 activated — 2026-12-17

AU00 is an organizational parent for 21 child dossiers (16 archaeological/methodological, two geophysical, three historical/religious claims). Activate the positively identified draft codes AU01, AU02, AS01 and AS02; allocate unused codes for other subjects. AU03, AS03 and other reserved IDs remain reserved. AU05 and AM01 retain their prior assignments and are cross-linked, not duplicated. PG02/PG03 belong to general science; RE04 is a rejected physical claim, while DF09/DF10 document traditions rather than physical sites. The atlas depth control is discrete and non-linear; no unsupported numeric depths or coordinates are assigned.

## SS00 activated — 2026-12-18

SS (Society / Human Systems) identifies the organizational parent SS00 and the family and child protection dossier SS01. The other eight members retain the domain-first convention: YE02 (Education & upbringing), JG03 (Justice & legal systems), MG01 (Physical & mental health), EG01 (Economy & resource distribution), DC02 (Religions & religious institutions), VM05 (Media & public awareness), IG01 (Politics & governance), TG01 (AI & humanity’s future). SLS tags retain cross-domain connections. Links are comparative questions, not established causal relationships. Initial source review, no field outcome data or ranking. Native page content is Arabic and English; other interface languages fall back to English.

## SS02 activated — 2026-12-18

The Human Systems Comparative Observatory is a linked reference dossier within SS00, not an overall country ranking. Ten indicators across all nine system dossiers, six purposively selected countries, 58 source-checked values and two explicitly unverified cells. Reference years 2023 (or the most recent available for schooling, as noted) and 2025 editions. The published CSV and JSON preserve original units, sources and notes. No automatic live data feed; changes require a dated source review. No renumbering.

### SS03 — Human Systems Solutions & Simulation

SS03 expands SS00 without renumbering existing research. Nine illustrative operational scenarios use editable synthetic assumptions, a baseline and two alternatives. SS02 and the nine dossiers are linked context, not calibration. Native Arabic and English; no empirical outcome or policy recommendation.

### SS04 — Human Systems Field Lab

SS04 expands SS00 with draft, not authorized or launched protocols for the nine systems. Proposed first local pilot in Chaam: fictional public notice comprehension, adults only. No recruitment or data collection. Research enrichment keeps existing IDs stable, with a reading brief and a separate expanded dossier.

## SP01 Praxis atlas — 2026-12-18
Preserve the existing SP01 index. Add the SM (Methods & practices) prefix under Society and allocate SM01–SM31 as permanent canonical pages. SM01 Kaizen, SM02 5S, SM03 Feng Shui are source-reviewed expanded dossiers. SM04 PDCA, SM05 Kanban and SM06–SM31 retain explicitly unverified foundational atlas excerpts until individual expansion. No previous LKI assignment changes.

## FM09 Living Values — 2026-12-18
Keep FM09 as the existing parent. FV (Philosophy / Human values) assigns FV01–FV24 to the existing 24 values in original atlas order. The first conceptual reviews use source-informed definitions, reference context, observable behavior, boundaries and application examples; they are not complete cross-cultural histories or rankings of people. Links to SM practice dossiers suggest methodological connections, not causal findings. All original assignments remain unchanged.

## BG01 — Environment & Sustainability (2026-12-21)

Allocate previously unused BG01 to `environment-sustainability.html` (LX-ENV-001). Domains: nature, science, economics and society; ongoing pilot design, no verified field results. No existing codes, aliases or reserved IDs changed.

## DT20 — 2026-12-26

Register Ruth (DT20) as a sacred-text dossier linked to NA00 and NG02 (the separate numerical study). Preserve XC00, the already-published Christianity Atlas code, by adding its previously missing catalog and registry entries. No existing code is reassigned.
