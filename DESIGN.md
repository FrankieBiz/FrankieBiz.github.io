# Design system: the catalogue

The site is a printed catalogue of work. Each project is a numbered plate shown with a
real artifact from its repository. Printed matter (charts, tables, diagrams) sits on the
paper; photographs (screenshots) are mounted on a slightly darker mat. The author's
own notes in the margin are set in blue, like an editor's pencil. That blue is the only
accent and is used for nothing decorative.

Source of truth for values: `src/styles.css` `:root`. Change both together.

## Palette

| Token | Hex | Use |
| --- | --- | --- |
| `--paper` | `#eeede7` | Page background. A cool, slightly grey paper rather than cream. |
| `--paper-2` | `#e2e0d6` | Mats behind screenshots, row hover. |
| `--ink` | `#1a1b18` | Text, rules, chart baselines. 14.8:1 on paper. |
| `--ink-2` | `#4e4f49` | Secondary text, captions, ticks. 7.0:1 on paper, 6.2:1 on the mat. |
| `--rule` | `#bdbbb1` | Hairlines and leaders on paper. On solid ink, also used for the filename and removed code in the patch inspector. |
| `--pencil` | `#2340c4` | Margin notes, the model line in charts, human steps, focus ring. 6.9:1 on paper. |

## Type

- **Besley** (variable, Clarendon revival): display, plate titles, roman numerals,
  run-in heads, margin notes (italic). Name at 760 weight; plate titles 720.
- **Libre Franklin** (variable): text and interface.
- **IBM Plex Mono** 400/500: numbers that are data (chart ticks, the standings board,
  years in the index, shell commands). Not used for labels.

Scale (rem at 16px): 0.8125, 0.9375, 1.0625 (body), 1.3125, 1.6875, 2.5; plate titles
`clamp(2.25rem, 4.6vw, 4rem)`; the name `clamp(2.75rem, 7.6vw, 7rem)`, growing to 14vw below 600px (capped at 4rem).
Essay text 1.125rem / 1.62, max 36em. Oldstyle figures in running text, lining tabular
figures in tables.

Rules of thumb: no all-caps labels, no tracking-out, no gradient text, no single-word
accents in headings. Labels are sentence case and as short as they can be.

## Layout

12-column grid, 24px gutter, max width 1320px, side margin `clamp(20px, 4vw, 48px)`.
The first screen pairs the name (columns 1–7) with one sentence (8–12). Below it,
a ruled index selects a preview. On narrow screens the selectors run above the preview.
ChessBot opens on the full board and switches to a detail of the move analysis.
The other previews share its footprint where space allows, with room to grow on phones.

- **FaultLine** pairs a torn paper receipt with an ink patch inspector. The coupon
  changes the receipt. Selecting a patch reprices it and checks both coupon cases.
  Use pencil for the primary action and changed code. Label the local example
  separately from the assertion count in the recorded repair.
- **Isonade** uses the pencil line for the optimistic simulation. A range input and
  crosshair select the same sample. The source has sample positions without individual
  timestamps, so intermediate times are marked approximate within the three-day
  window. Only the final results share a comparison axis,
  with ink losses left of zero and pencil gains right. Selected rows explain the
  settings without changing the path or time.

Use existing type, spacing and focus tokens. Keep controls at least 44px tall.
Changes are instant, including under reduced motion. No autoplay or forced scrolling.

Three full case studies follow with the plate
numeral in columns 1–3, title, plain-language descriptor and result in 4–12, artifacts
(wide screenshots and the Isonade chart span the full width; diffs, tables and small
screenshots sit in 4–12 or 4–8), then marginalia (1–3), project-specific sections (4–9)
and evidence (10–12). The remaining seven projects are expandable entries in a single
list; the shelf of smaller work comes after them. Below 900px everything stacks; below
600px the charts switch to a narrow drawing with larger type and the phone screenshots
show one large screen with a link to the second.

## Spacing and radii

Spacing: 4, 8, 12, 16, 24, 32, 48, 64, 96 px (`--s-1` to `--s-9`).
Radii: `--r-none` 0 (rules, figures, tables), `--r-ctl` 2px (buttons, focus ring),
`--r-device` 18px (phone screenshots only).

## Motion

| Token | Value | Use |
| --- | --- | --- |
| `--dur-fast` | 120ms | Button border on hover. |
| `--dur-med` | 200ms | Folio (plate-turning control) appearing and leaving. |
| `--dur-slow` | 300ms | The one orchestrated moment: a paper wipe that uncovers the Isonade chart once. |
| `--ease-out` | `cubic-bezier(0.2, 0.7, 0.2, 1)` | Entrances. |
| `--ease-in` | `cubic-bezier(0.5, 0, 0.75, 0)` | Exits. |
| `--ease-in-out` | `cubic-bezier(0.45, 0, 0.25, 1)` | In-place changes. |

Only `transform` and `opacity` animate. Filtering the index is instant (it is a frequent
action). Hover effects are gated to `(hover: hover)`.

Reduced motion: the chart wipe is skipped, smooth scrolling is off, the folio fades in
1ms with no movement, and press-down transforms are removed. Everything stays visible
and functional.

## Interaction patterns

- **Entry filter**: text toggles with `aria-pressed` and an underline for the active one;
  result count announced politely. Hidden without JavaScript, since it would be inert.
- **Plate turning**: ← and → turn plates only while a plate covers the reading line (not
  while the chart or a dialog has focus, and never from About or Contact). A sticky index follows the three case studies and marks the
  current one. For shorter entries the folio is
  a quiet label in the left margin column, shown only at 1100px and wider so it can't
  cover an artifact.
- **Enlarge**: every screenshot is a link to its full-size file; with JavaScript it opens
  in a modal `<dialog>` (opacity fade, none under reduced motion) and Escape returns focus.
- **Entries**: native `<details>`; linking to an entry's id opens it.
- **Chart scrubber**: pointer or ← → (Shift for 6 hours, Home/End) reads every series'
  value at that hour into a live region under the chart.
