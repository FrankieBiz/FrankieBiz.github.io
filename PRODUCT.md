# Product

<!-- impeccable:product-schema 1 -->

How this file was made: it was derived from the repository (README, `src/content/`,
tests, PR #1) and from the owner's brief passed to the bootstrap task. No interview with
the owner took place. Anything marked **unconfirmed** is an inference that the owner
should check. Visual decisions live in [DESIGN.md](DESIGN.md), not here.

## Platform

web

## Users

- **Primary: internship recruiters and hiring engineers** in quant research, machine
  learning, iOS and developer tooling (the four areas the site's introduction names).
  They arrive from a résumé, an application or a link, usually with a few minutes to
  spare. They need to tell within the first screen what Frankie builds and whether the
  claims hold up. Whether they mostly read on phones or desktops is **unconfirmed**.
- **Secondary (unconfirmed):** competition judges, teachers or admissions readers who
  follow the same link. They are not named anywhere in the repository.

## Product Purpose

A one-page, static catalogue of Frankie Bisignano's projects from 2025 to 2026, built to
win an internship. It leads with three featured projects (Hardset, FaultLine, ChessBot) as
full case studies, follows with six shorter entries that can be filtered by area, then
a shelf of smaller work, About, and contact.

**Stated goal (owner's brief):** internship recruiters should find the portfolio unique
and tasteful, and it must not look AI-made or templated.

Success means a recruiter reaches out or follows up after reading it. No analytics or
success metric is recorded in the repository (**unconfirmed** how success is measured).

## Positioning

A portfolio where every claim can be checked. Each project shows a real artifact from
its own repository (a recorded diff, a chart drawn from committed data, a benchmark
table, a screenshot), and every number links to a file at a pinned commit. Private work
is labelled as checked against a local copy and is never linked. Limits are shown as
plainly as wins: Hardset's headline result says it hasn't run on a physical iPhone yet,
and the pre-registered trading studies say none of them claims an edge.

## Operating Context

- Recruiters open the link from an application, a résumé or an email, possibly shared
  as a link preview (`public/og.png`, canonical URL `https://frankiebiz.github.io/`).
- The site is hosted on GitHub Pages and deployed by `.github/workflows/deploy.yml` on
  pushes to `main`. Pull requests are built and tested but not deployed.
- The page is generated at build time from `src/content/` and works with JavaScript
  turned off. JavaScript adds preview switching on the first screen, the entry filter,
  arrow-key plate turning and click-to-enlarge.

## Capabilities and Constraints

- Content lives in `src/content/projects.ts` and `src/content/site.ts`. Every figure in
  the copy must come from a file listed in that project's `evidence`.
- Tests enforce product rules: 8 to 12 projects with exactly three featured; private
  repositories are never linked; public evidence is pinned to full commits; every
  project has a plain-language descriptor and its own section headings (no shared
  "problem / built / happened / learned" rubric); every image ships at each width with
  real alt text.
- Terminology: a featured project is a **plate** (numbered with roman numerals); the
  shorter projects are **entries**; small work is the **shelf**; author notes are
  **marginalia**; the plate-turning control is the **folio**.
- Chart data and screenshots are refreshed by scripts that need an authenticated `gh`.
  Their output is committed, so the build never touches the network.
- The previous WebGL "launch to orbit" site is retired and kept only in Git history
  (`4e04343` and earlier).

Open decisions (from the README's "Before publishing" list):
- Résumé links are switched off until a real PDF exists at `public/resume.pdf`.
- The published contact email in `src/content/site.ts` is **unconfirmed** by the owner.
- Project write-ups, About and Working habits were drafted from the repositories and
  still need the owner's read to make sure they sound like Frankie (**unconfirmed** voice).
- The foundation's own site lists founders' contact details; whether to send recruiters
  there is **unconfirmed**.

## Brand Commitments

- Name: Frankie Bisignano. Site title "Frankie Bisignano: projects, 2025–2026".
- Voice: first person, plain and specific. Tests ban buzzwords ("passionate",
  "leverage", "cutting-edge", "seamless"), emoji, review-flagged maxims, and any claim
  of live trading profit. Results carry their caveats (for example, the Wharton AUC is
  stated with "independent temporal validation pending" and with Frankie's part named).
- Beyond Limits Care Foundation is described as co-founded, not founded.
- The editorial "catalogue of work" identity is recorded in DESIGN.md.

## Evidence on Hand

- Screenshots: `public/artifacts/*.webp` (FaultLine inspector, ChessBot review, Hardset
  phone screens, Beyond Limits site).
- Chart data with provenance: `src/data/whsdsc-power.json`.
- Social image: `public/og.png`.
- Absent, do not fabricate: a résumé PDF, testimonials or references, employer or
  internship history, press, awards beyond the Wharton competition entry, and any live
  trading returns.

## Product Principles

1. **Evidence before adjectives.** A claim appears only with the file that backs it.
2. **Show the honest result.** Losses, limits and pending validation are stated next to
   the wins; they are part of the case.
3. **Make the strongest work obvious fast.** The three featured projects sit on the
   first screen at every width.
4. **Read like a person, not a generator.** Each project keeps its own structure and
   words; nothing reads as a template filled in ten times.
5. **Work for everyone, with or without scripts.** The complete page is plain HTML;
   enhancements are optional.

## Anti-goals

- Looking AI-generated or templated: stock portfolio heroes, identical project cards,
  skill bars, buzzword bios, or a shared four-part rubric per project.
- Claims a recruiter cannot check, or links into private repositories.
- Spectacle that hides the work (the reason the WebGL site was replaced).
- Overstating results, including any implication of live trading profit.

## Accessibility & Inclusion

The QA pass (`npm run qa`) requires zero axe violations at 390, 768 and 1440 px with
entries closed and open, a visible keyboard focus ring, working keyboard plate turning,
a reduced-motion pass and a JavaScript-off pass. A formal WCAG conformance target is
**unconfirmed**.
