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
| `--rule` | `#bdbbb1` | Hairlines and leaders only, never text. |
| `--pencil` | `#2340c4` | Margin notes, the model line in charts, human steps, focus ring. 6.9:1 on paper. |

## Type

- **Besley** (variable, Clarendon revival): display, plate titles, roman numerals,
  run-in heads, margin notes (italic). Name at 760 weight; plate titles 720.
- **Libre Franklin** (variable): text and interface.
- **IBM Plex Mono** 400/500: numbers that are data (chart ticks, the standings board,
  years in the index, shell commands). Not used for labels.

Scale (rem at 16px): 0.8125, 0.9375, 1.0625 (body), 1.3125, 1.6875, 2.5; plate titles
`clamp(2.25rem, 4.6vw, 4rem)`; the name `clamp(4rem, 14.5vw, 13.5rem)`.
Essay text 1.125rem / 1.62, max 36em. Oldstyle figures in running text, lining tabular
figures in tables.

Rules of thumb: no all-caps labels, no tracking-out, no gradient text, no single-word
accents in headings. Labels are sentence case and as short as they can be.

## Layout

12-column grid, 24px gutter, max width 1320px, side margin `clamp(20px, 4vw, 48px)`.
Every plate uses the same skeleton: plate numeral in columns 1–3, title and result in
4–12, the artifact in 4–12, then marginalia (1–3), essay (4–9) and sources (10–12).
Below 900px everything stacks into one column; below 600px the charts switch to a
narrow drawing with larger type.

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

- **Index filter**: toggle buttons with `aria-pressed`; result count announced politely.
- **Plate turning**: ← and → turn plates when a plate is on screen (not while the chart
  has focus). The folio at the bottom right shows the current plate and offers the same
  two buttons; it hides on phones.
- **Chart scrubber**: pointer or ← → (Shift for 6 hours, Home/End) reads every series'
  value at that hour into a live region under the chart.
