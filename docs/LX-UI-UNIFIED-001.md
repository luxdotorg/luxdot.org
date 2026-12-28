# LX-UI-UNIFIED-001 · Unified page shell

Audit scope: 749 HTML pages. 22 public standalone modules now load the same existing LuxDot navigation shell; media-center retains its content hero but hides its redundant site-language selector. Five research/faith pages use the shared shell without their legacy header: Buddhist, Gita, Erasmus, Saviour Atlas, Chaam–Breda.

The adapted modules are Academy, Common Ground, COS, Environment & Sustainability, Human Systems Field Lab, Human Systems Lab, Human Systems Observatory, Human Systems Simulation, Kids Galaxy, Living Book, Luxicon, Nabd, Pet Galaxy, Radio Studio, Report Verify, Ruth 606, Salihin Petra de Wit, Salihin Yahya Al-Kodmani, SLS Spectrum, SLS System, Support, Universal Saviour and Media Center.

The global selector follows the 18-language site registry; native content continues to use its existing translations and a visible fallback disclosure when the chosen site language has no native content pack. Local language controls remain available to application code but are not duplicated in the interface. Contextual navigation and original-text selectors remain. No translation coverage, bank details, financial records or research claims are added or changed. RTL, local Kufi typography, responsive header measurement and print styling are retained.

Intentional exceptions: entry/age gate (index), radio iframe container (player-shell), Philosophy redirect, internal stone review, and the isolated Witness Vault. The vault retains its own local security and CSP; no shared external scripts are injected into it.

Regression guard: tools/test_unified_shell.py runs as part of the shared shell contract in CI.
