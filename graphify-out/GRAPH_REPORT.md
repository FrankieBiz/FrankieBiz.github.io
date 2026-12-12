# Graph Report - anti-slop-bootstrap  (2026-12-12)

## Corpus Check
- Corpus is ~20,223 words - fits in a single context window. You may not need a graph.

## Summary
- 254 nodes · 430 edges · 12 communities
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 48 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Content, artifacts and QA scripts
- Page renderer
- Package dependencies
- Client enhancements (main.ts)
- Charts and render helpers
- Deploy workflow jobs
- Identity, design system and page shell
- TypeScript config
- Deploy workflow triggers
- Content types and site config
- npm scripts
- UI slop gate

## God Nodes (most connected - your core abstractions)
1. `esc()` - 22 edges
2. `compilerOptions` - 15 edges
3. `scripts` - 10 edges
4. `artifactHtml()` - 9 edges
5. `renderBody()` - 9 edges
6. `isonadeSvg()` - 8 edges
7. `ext()` - 8 edges
8. `caseStudy()` - 8 edges
9. `entry()` - 8 edges
10. `roman()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `FaultLine Inspector screenshot (1600w)` --semantically_similar_to--> `Every claim checkable at a pinned commit`  [INFERRED] [semantically similar]
  public/artifacts/faultline-inspector-1600.webp → PRODUCT.md
- `Hardset weekly volume screen (660w)` --semantically_similar_to--> `Every claim checkable at a pinned commit`  [INFERRED] [semantically similar]
  public/artifacts/hardset-volume-660.webp → PRODUCT.md
- `Favicon: B monogram, pencil underline` --shares_data_with--> `Palette: paper, ink, rule, pencil`  [INFERRED]
  public/favicon.svg → DESIGN.md
- `Social card: name and plates I-III` --conceptually_related_to--> `Pencil blue accent #2340c4`  [INFERRED]
  public/og.png → DESIGN.md
- `Social card: name and plates I-III` --conceptually_related_to--> `Type: Besley, Libre Franklin, IBM Plex Mono`  [INFERRED]
  public/og.png → DESIGN.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Progressive enhancement in main.ts** — src_main, design_entry_filter, design_plate_turning, design_enlarge_dialog, design_chart_scrubber [INFERRED 0.95]
- **Refresh scripts write committed evidence** — readme_refresh_scripts, scripts_extract_data, scripts_artifacts, scripts_og [INFERRED 0.95]
- **Not-AI-looking identity contract** — product_portfolio_goal, product_principles, product_anti_goals, design_catalogue_design_system [INFERRED 0.85]

## Communities (12 total, 0 thin omitted)

### Community 0 - "Content, artifacts and QA scripts"
Cohesion: 0.06
Nodes (27): Spacing scale and radii tokens, playwright@^1.64.1, Product principles, Beyond Limits Care Foundation site screenshot (1280w), Beyond Limits Care Foundation site screenshot (640w), ChessBot game review screenshot (1440w), ChessBot game review screenshot (720w), FaultLine Inspector screenshot (1600w) (+19 more)

### Community 1 - "Page renderer"
Cohesion: 0.20
Nodes (29): powerBoard(), col(), aboutSection(), artifactHtml(), caseStudy(), cell(), diffLine(), entry() (+21 more)

### Community 2 - "Package dependencies"
Cohesion: 0.10
Nodes (27): dependencies, @fontsource/ibm-plex-mono@^5.3.0, @fontsource-variable/besley@^5.3.0, @fontsource-variable/libre-franklin@^5.3.0, description, devDependencies, @axe-core/playwright@^4.14.1, sharp@^0.35.6 (+19 more)

### Community 3 - "Client enhancements (main.ts)"
Cohesion: 0.11
Nodes (17): Isonade chart scrubber, Enlarge screenshot dialog, Motion tokens (fast/med/slow, eases), Plate turning and folio, Plate, entry, shelf, marginalia, folio, ChartData, initChart(), geom() (+9 more)

### Community 4 - "Charts and render helpers"
Cohesion: 0.17
Nodes (14): f(), feeChart(), feeSvg(), ISONADE_LAYOUTS, isonadeChart(), isonadeSvg(), kalshiFeeCents(), Layout (+6 more)

### Community 5 - "Deploy workflow jobs"
Cohesion: 0.11
Nodes (19): runs-on, steps, environment, if, needs, runs-on, steps, name (+11 more)

### Community 6 - "Identity, design system and page shell"
Cohesion: 0.12
Nodes (14): Entry filter (aria-pressed toggles), 12-column catalogue grid, Palette: paper, ink, rule, pencil, Type: Besley, Libre Franklin, IBM Plex Mono, js class flag for progressive enhancement, HTML shell with prerender slot, Open Graph and Twitter card meta, Anti-goals (+6 more)

### Community 7 - "TypeScript config"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, isolatedModules, lib, module, moduleResolution, noEmit, noUncheckedIndexedAccess (+8 more)

### Community 8 - "Deploy workflow triggers"
Cohesion: 0.12
Nodes (15): concurrency, cancel-in-progress, group, name, on, pull_request, push, workflow_dispatch (+7 more)

### Community 9 - "Content types and site config"
Cohesion: 0.15
Nodes (12): Open publishing decisions, Before-publishing checklist, site, Artifact, Evidence, Group, GroupId, ImageSpec (+4 more)

### Community 10 - "npm scripts"
Cohesion: 0.20
Nodes (10): scripts, artifacts, build, data, dev, og, preview, qa (+2 more)

### Community 11 - "UI slop gate"
Cohesion: 0.83
Nodes (3): emit(), search(), ui-slop-gate.sh script

## Knowledge Gaps
- **7 isolated node(s):** `12-column catalogue grid`, `Internship recruiters (quant, ML, iOS, tooling)`, `Product principles`, `Plate, entry, shelf, marginalia, folio`, `QA pass: screenshots, axe, keyboard, no-JS` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 90 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `Package dependencies` to `Content, artifacts and QA scripts`, `Content types and site config`, `Charts and render helpers`?**
  _High betweenness centrality (0.110) - this node is a cross-community bridge._
- **What connects `12-column catalogue grid`, `Internship recruiters (quant, ML, iOS, tooling)`, `Product principles` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Content, artifacts and QA scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.06431372549019608 - nodes in this community are weakly interconnected._
- **Why does `HTML shell with prerender slot` connect `Identity, design system and page shell` to `Client enhancements (main.ts)`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Should `Package dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Why does `scripts` connect `npm scripts` to `Package dependencies`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `Client enhancements (main.ts)` be split into smaller, more focused modules?**
  _Cohesion score 0.10507246376811594 - nodes in this community are weakly interconnected._