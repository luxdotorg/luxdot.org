# LX-NAV-TREE-001 — branching navigation

The shared LuxDot header mounts a compact current-location trail and an expandable/searchable site tree. Canonical routes come from the LuxDot catalog, knowledge galaxies, research clusters and actual local pages; alternate catalog paths remain separate branch references. The chosen alternate entry can be retained when continuing into a deeper branch. Direct URL access uses the canonical path.

The generated `data/navigation-tree.json` includes the public page routes and known deep links, including real in-page anchors and supported catalog filters. Internal groups expand but are not fake page links. The interface uses the shared site locale; source titles are retained where a translation is unavailable. Unknown routes fall back to the real page title instead of inventing a classification. Noindex/private vault, preview/admin and utility entries excluded from the generated directory remain outside its discoverable tree.

A transient same-tab sessionStorage hint preserves the selected branch; there is no analytics or network storage of visitor history. The vault is unchanged. The tree is hidden in print.

Regenerate the index after modifying atlas/catalog structure: `python tools/generate_navigation_tree.py`. The shared shell contract checks freshness and runs the route, branch, anchor, alias and privacy tests.

Validated in the local browser: support, field lab via a project branch, Dutch locale, nested prophet page via the player frame, tree opening, search, selected node, and navigation to a result.
