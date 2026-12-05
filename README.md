# Frankie Bisignano: a catalogue of work

Version 2 of the portfolio. A static, one-page catalogue: an index of numbered plates
you can filter by area, then one plate per project, each shown with a real artifact
from its repository (a screenshot, a chart drawn from the repository's data, or a table
from its documents). The design system is in [DESIGN.md](DESIGN.md).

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
- `src/main.ts`: progressive enhancement only: the index filter, keyboard plate turning,
  and the Isonade chart's scrubber and one-time reveal.
- `src/data/*.json`: chart data with provenance (repository, commit, path), written by
  `npm run data` from the public repositories via `gh`.
- `public/artifacts/`: screenshots fetched from the public repositories by
  `npm run artifacts`, as responsive WebP.
- `public/og.png` and the placeholder `public/resume.pdf`: `npm run og`.

The three refresh scripts need an authenticated `gh`; their output is committed so the
build never touches the network.

## Before publishing

- Replace `public/resume.pdf`; the current file is a placeholder.
- Confirm the email address in `src/content/site.ts` is the one to publish.
- Read the "What I learned", About and How I work copy: it was drafted from the
  repositories and should sound like you.

## Deploy

`.github/workflows/deploy.yml` builds and publishes `dist/` to GitHub Pages on pushes
to `main`. The build uses a relative base, so it works at a root domain or a project
sub-path.
