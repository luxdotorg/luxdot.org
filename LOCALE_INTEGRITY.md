# LuxDot content localization contract — maintenance
The selected language is the primary language. In bilingual mode English is the
second language, not an excuse to leave unlabelled Arabic fragments. Proper
names may retain established spellings. Quoted original-language material must
be explicitly labelled and carry a source reference.

## New content
The canonical set is ar en nl de fr es tr uk pl he fa hi id zh pt sw ku jv.
For new public editorial HTML, author plain-text leaves with
`data-lux-content-key="stable.key"`. Register that key in
`data/content-locales/index.json` with `source`, `source_sha256` (SHA-256 of
the source string as UTF-8), and all 18 nonempty `translations`. The page
shows the selected local translation; bilingual mode uses its exact English
equivalent. A source change requires a new hash and a translation review.
Never use a copied fallback as a claimed translation.

For the authored research JSON datasets listed in `tools/locale_integrity.py`,
new or changed editorial fields must be complete language-keyed objects.
Add new data renderers to the contract before introducing additional
editorial datasets. The checker cannot certify translation meaning, unregistered
JavaScript content generators, or external media. Their author must supply and
verify complete locale packs before release. Operational forms and private
inputs are kept separate from public editorial translation.

## Legacy repair and audit
`python tools/locale_integrity.py --audit` generates the static per-page
inventory. Counts are candidates, not a certificate of rendered language.
`python tools/locale_integrity.py --check-audit --base <base-commit>` validates
the inventory and new HTML/editorial JSON against the locale contract.
`python tools/test_locale_integrity.py` and
`node tools/test_profile_topics.cjs` check regression cases.

The first migration contains legacy partial translations in the profile-topic
table and page-scoped corrections. Add missing locale values incrementally;
new profile topics and new correction entries after this baseline must contain
all 18 languages. Remaining language gaps are not marked complete. For English
residue, exact and unambiguous local dictionary pairs are applied before the
existing public translation service, and residual Arabic is classified partial.
Sensitive pages do not send content to that service. Never deploy a new content
translation pack solely on the strength of the automated inventory.

## Shared audited phrases and calendar

The optional `shared` section of `data/locale-corrections.json` holds complete
18-language translation rows plus an exact source-page allowlist. The gate
rechecks every allowlisted location and rejects sensitive or unverified scope.
Page-scoped corrections override a shared phrase. Never use a shared row for
original quotations or add a wildcard scope.

The world calendar has its own local interface and event editorial data in
all 18 supported languages: 127 records, 108 distinct English source titles,
and 23 distinct notes. Record dates and references remain unchanged. Exact
English and Arabic source strings bind title translations to the records.
The automated calendar check requires all 18 languages for every current or
new title and note and rejects stale source bindings. If a translation is
missing at runtime, its original or English fallback is explicitly labelled
with its real language; notes are never silently removed. Month and weekday
labels use Gregorian dates in the selected locale; the mobile default is list
view. Calendar UI and bilingual rendering use local packs.

## Runtime reliability

The URL-selected locale takes precedence over obsolete stored preferences.
Local dictionary, inventory and status-label requests run concurrently.
Each dictionary request is deduplicated and invalid/missing local files use
5-, 15- and then 60-second cooldowns. Automatic recovery stops after three
failed attempts per resource; later interactions may retry after cooldown.
Successful local resources remain available if another file fails. Incomplete
indexes are never treated as complete. Async results are discarded if the
page, selected language or sensitive-page status changes while loading.
The regression test simulates missing/malformed resources, concurrent requests,
recovery and stale navigation, without contacting external translation services.
This reduces initial delay and retry pressure without hiding the original text
or making a partial translation appear fully reviewed.

The shared Pulse drawer also uses 18 complete local packs with root-relative
links preserving the chosen language even from nested research pages. It
labels unavailable or timed-out aggregate metrics without retaining stale
counts as current, renders server-provided change details as plain text, and
restores keyboard focus when closed. The live metrics themselves depend on the
existing server endpoint; no synthetic analytics are generated.
