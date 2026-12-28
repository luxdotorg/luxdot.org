# LX-FIN-001 — Operating support and public transparency

The support page is a voluntary bank-transfer information page, not a payment checkout or subscription. Donors receive no services, exclusive access, precedence, editorial control or other benefits.

## Accounting and publication

- Preserve all source invoices and bank evidence in private bookkeeping; publish only redacted references and totals. Never place statements, donor names, donor bank details, private addresses or raw payment identifiers in this public repository.
- Keep project expenses and contributions separately tracked from personal expenses, regardless of the temporary receiving-account arrangement. Reconcile against source evidence monthly. No personal spending belongs in the register.
- The embedded `ledger-data` JSON in `support.html` begins unverified. Keep unknown values null and the public figures as dashes, not zeros. Use integer euro cents, never floating-point amounts.
- For each verified expense add `{ "kind": "expense", "category": "domain", "date": "YYYY-MM-DD", "cents": <integer>, "description": {"ar": "...", "en": "...", "nl": "..."}, "publicRef": "a redacted internal reference", "verified": true }`. Categories: domain, mail, software, research, mediaCost, admin. Contributions should be aggregated for the reporting period; use the same schema with kind contribution, an aggregate description and an anonymous internal reference (never donor-level data).
- Once the complete reporting period is reconciled, set `asOf` to the closing date, `openingBalanceCents` to the documented opening support balance, and `reconciled` to true. Totals reflect all entries in the period. If completeness is uncertain, keep reconciled false. Do not equate the support balance to the balance of a personal bank account.
- If an estimate or future budget is published, show it separately; do not enter it into actual expense transactions.
- Change the public receiving-account details only after the new account is confirmed, with the owner's explicit approval and the project publication review process. Do not imply that the current account is a registered foundation or that contributions are tax deductible.
- Print/PDF is a snapshot of the public register, not a tax-deductible donation receipt or an audited financial statement.
