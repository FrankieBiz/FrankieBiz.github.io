# Frankie Bisignano: a catalogue of work

Version 2 of the portfolio. A static, one-page catalogue: the three strongest projects
on the first screen and as full case studies, then six concise, expandable entries
you can filter by area, then a shelf of smaller work. Each project shows a real artifact
from its repository and links its evidence at a pinned commit (private evidence is
labelled as checked locally). The design system is in [DESIGN.md](DESIGN.md).

The previous WebGL "launch to orbit" site is in Git history (commit `4e04343` and
earlier on `main`).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # content and rendering tests (vitest)
npm run build      # typecheck + static build into dist/
npm run preview    # serve dist/
npm run qa         # build first; screenshots at 390/768/1440, plate views,
                   # reduced motion, no-JS, keyboard checks and axe → qa-shots/
```

Requires Node 22.12+. `npm run qa` uses Playwright's Chromium
(`npx playwright install chromium` if it isn't installed).

## How it's put together

- `src/content/projects.ts`: the plates, the shelf of smaller work, and the groups.
  Every figure in the copy comes from the repository listed in that plate's `sources`.
  Private repositories set `isPrivate: true` and get no link; a test enforces this.
- `src/content/site.ts`: name, introduction, about, how I work, contact links.
- `src/render/`: turns the content into HTML. `vite.config.ts` runs it at build time
  (and on each dev request), so the page is complete without JavaScript.
- `src/main.ts`: progressive enhancement only: the entry filter, opening linked entries,
  keyboard plate turning, click-to-enlarge,
  and the first-screen previews (switching, the FaultLine checkout and the ChessBot move detail).
- `src/data/*.json`: chart data with provenance (repository, commit, path), written by
  `npm run data` from the public repositories via `gh`.
- `public/artifacts/`: screenshots fetched from the public repositories by
  `npm run artifacts`, as responsive WebP.
- `public/og.png`: `npm run og`.

The three refresh scripts need an authenticated `gh`; their output is committed so the
build never touches the network.

## Before publishing

- Résumé links are switched off. Add the real PDF as `public/resume.pdf`, then set
  `links.resume` to `'resume.pdf'` in `src/content/site.ts` (one line).
- Confirm the email address in `src/content/site.ts` is the one to publish.
- Read the project write-ups, About and Working habits: drafted from the repositories,
  they should sound like you.
- The foundation's own site lists founders' contact details; review it before sending
  recruiters there.

## Deploy

`.github/workflows/deploy.yml` builds and publishes `dist/` to GitHub Pages on pushes
to `main`. The build uses a relative base, so it works at a root domain or a project
sub-path.
