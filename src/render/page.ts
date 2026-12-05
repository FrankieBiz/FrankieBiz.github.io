import { groups, projects, shelf } from '../content/projects.ts'
import { site } from '../content/site.ts'
import type { Artifact, Project } from '../content/types.ts'
import { feeChart, isonadeChart, powerBoard } from './charts.ts'
import { esc, roman, srcset } from './util.ts'

const groupLabel = (id: string) => groups.find((g) => g.id === id)?.label ?? id

/** Short lines for the three works a recruiter should see first. */
const START_HERE: Record<string, string> = {
  faultline: 'Sandbox-verified AI code repair, built for Meta’s Global AI Developer Hackathon.',
  isonade: 'A microsecond market simulator that talked me out of crypto HFT.',
  chessbot: 'Stockfish 19 game review that runs entirely in your browser.',
}

const ext = (href: string, label: string, cls = '') =>
  `<a${cls ? ` class="${cls}"` : ''} href="${esc(href)}" rel="noopener">${esc(label)}</a>`

function contactLinks(cls: string): string {
  return `<ul class="${cls}">
<li><a href="${esc(site.links.resume)}">Résumé <span class="fmt">PDF</span></a></li>
<li><a href="mailto:${esc(site.links.email)}">${esc(site.links.email)}</a></li>
<li>${ext(site.links.github, 'GitHub')}</li>
</ul>`
}

function titlePage(): string {
  const featured = projects.map((p, i) => ({ p, n: i + 1 })).filter(({ p }) => p.featured)
  return `<header class="title-page" id="top">
<div class="wrap">
<nav class="running-head" aria-label="Sections">
<ul class="rh-links"><li><a href="#index">Index</a></li><li><a href="#about">About</a></li><li><a href="#contact">Contact</a></li></ul>
<a class="rh-resume" href="${esc(site.links.resume)}">Résumé <span class="fmt">PDF</span></a>
</nav>
<h1 class="name"><span class="name-first">Frankie</span> <span class="name-last">Bisignano</span></h1>
<div class="title-grid">
<p class="subtitle">${esc(site.subtitle)}</p>
<div class="lede">
${site.lede.map((p) => `<p>${esc(p)}</p>`).join('\n')}
${contactLinks('contact-inline')}
</div>
<nav class="start" aria-labelledby="start-h">
<h2 id="start-h" class="start-h">Start with these three</h2>
<ol>
${featured
  .map(
    ({ p, n }) =>
      `<li><a href="#${p.id}"><span class="start-no">${roman(n)}</span><span class="start-title">${esc(p.title)}</span><span class="start-line">${esc(START_HERE[p.id] ?? p.result)}</span></a></li>`,
  )
  .join('\n')}
</ol>
</nav>
</div>
</div>
</header>`
}

function indexSection(): string {
  const counts = new Map<string, number>()
  for (const p of projects) counts.set(p.group, (counts.get(p.group) ?? 0) + 1)
  const filters = [
    `<button type="button" class="filter" data-filter="all" aria-pressed="true">All <span class="count">${projects.length}</span></button>`,
    ...groups
      .filter((g) => counts.has(g.id))
      .map(
        (g) =>
          `<button type="button" class="filter" data-filter="${g.id}" aria-pressed="false">${esc(g.label)} <span class="count">${counts.get(g.id)}</span></button>`,
      ),
  ].join('')

  const rows = projects
    .map(
      (p, i) => `<tr data-group="${p.group}">
<td class="ix-no">${roman(i + 1)}</td>
<th scope="row" class="ix-title"><a href="#${p.id}">${esc(p.title)}</a></th>
<td class="ix-result">${esc(p.result)}</td>
<td class="ix-year">${esc(p.year)}</td>
<td class="ix-stack">${esc(p.stack.slice(0, 3).join(', '))}</td>
</tr>`,
    )
    .join('\n')

  const shelfItems = shelf
    .map(
      (s) =>
        `<li><span class="shelf-title">${s.repo ? ext(s.repo, s.title) : esc(s.title)}</span> <span class="shelf-year">${esc(s.year)}</span><span class="shelf-note">${esc(s.note)}${s.isPrivate ? ' <span class="private">Private repository.</span>' : ''}</span></li>`,
    )
    .join('\n')

  return `<section class="index" id="index" aria-labelledby="index-h">
<div class="wrap">
<div class="section-head">
<h2 id="index-h">Index of plates</h2>
<p class="section-note">Ten works, each shown with something real from its repository: a screenshot, a chart drawn from its data, or a table from its documents. Numbers are quoted as the repositories state them.</p>
</div>
<div class="filters" role="group" aria-label="Show plates from">${filters}</div>
<p class="filter-status vh" aria-live="polite"></p>
<table class="ix">
<caption class="vh">Index of plates, with the result of each work</caption>
<thead><tr><th scope="col" class="ix-no">Plate</th><th scope="col">Work</th><th scope="col">What came of it</th><th scope="col" class="ix-year">Year</th><th scope="col">Made with</th></tr></thead>
<tbody>
${rows}
</tbody>
</table>
<div class="shelf">
<h3>Also on the shelf</h3>
<ul>
${shelfItems}
</ul>
</div>
</div>
</section>`
}

function img(a: { src: string; widths: number[]; width: number; height: number; alt: string }, sizes: string): string {
  const largest = a.widths[a.widths.length - 1]!
  return `<img src="${esc(a.src)}-${largest}.webp" srcset="${esc(srcset(a.src, a.widths))}" sizes="${esc(sizes)}" width="${a.width}" height="${a.height}" alt="${esc(a.alt)}" loading="lazy" decoding="async">`
}

/** Shell commands in a document table are set in mono. */
const cell = (c: string) => (/^[a-z]+ run /.test(c) ? `<code>${esc(c)}</code>` : esc(c))

function artifactHtml(a: Artifact): string {
  switch (a.kind) {
    case 'image':
      return `<div class="artifact artifact-${a.frame ?? 'plain'}">${img(a, '(min-width: 1100px) 860px, 100vw')}</div>`
    case 'phones':
      return `<div class="artifact artifact-phones">${a.images.map((i) => `<div class="phone">${img(i, '(min-width: 700px) 300px, 45vw')}</div>`).join('')}</div>`
    case 'chart':
      return a.chart === 'isonade-equity' ? isonadeChart() : a.chart === 'kalshi-fee' ? feeChart() : powerBoard()
    case 'table':
      return `<table class="doc-table"><thead><tr>${a.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${a.rows
        .map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${cell(c)}</th>` : `<td>${cell(c)}</td>`)).join('')}</tr>`)
        .join('')}</tbody></table>`
    case 'flow':
      return `<ol class="flow">${a.steps
        .map(
          (s, i) =>
            `<li class="${s.human ? 'human' : ''}"><span class="flow-n">${i + 1}</span><span class="flow-actor">${esc(s.actor)}</span><span class="flow-action">${esc(s.action)}</span></li>`,
        )
        .join('')}</ol>`
  }
}

function linksFor(p: Project): string {
  if (p.isPrivate || !p.repo) return '<span class="private">Private repository</span>'
  const all = [{ label: 'Source on GitHub', href: p.repo }, ...(p.extraLinks ?? [])]
  return all.map((l) => ext(l.href, l.label)).join('<br>')
}

function plate(p: Project, i: number, total: number): string {
  const n = i + 1
  const fill = (s: string) => esc(s.replaceAll('{fig}', String(n)))
  const wide = p.artifact.kind === 'image' || p.artifact.kind === 'chart'
  return `<article class="plate plate-${p.artifact.kind}${wide ? ' plate-wide' : ''}" id="${p.id}" aria-labelledby="${p.id}-title" data-plate="${n}" data-group="${p.group}">
<div class="wrap">
<header class="plate-head">
<p class="plate-no"><span class="plate-word">Plate</span> <span class="numeral">${roman(n)}</span><span class="vh"> of ${total}</span></p>
<h2 class="plate-title" id="${p.id}-title">${esc(p.title)}</h2>
<p class="plate-result">${esc(p.result)}</p>
</header>
<figure class="plate-fig">
${artifactHtml(p.artifact)}
<figcaption><span class="fig-no">Fig. ${n}.</span> ${esc(p.artifact.caption)}</figcaption>
</figure>
<div class="plate-body">
<aside class="plate-meta" aria-label="About ${esc(p.title)}">
<dl>
<div><dt>Area</dt><dd>${esc(groupLabel(p.group))}</dd></div>
<div><dt>Year</dt><dd>${esc(p.year)}</dd></div>
<div><dt>Made with</dt><dd>${esc(p.stack.join(', '))}</dd></div>
<div><dt>Code</dt><dd>${linksFor(p)}</dd></div>
</dl>
${p.margin ? `<p class="margin-note">${esc(p.margin)}</p>` : ''}
</aside>
<div class="essay">
<p><b class="runin">The problem.</b> ${fill(p.problem)}</p>
<p><b class="runin">What I built.</b> ${fill(p.built)}</p>
<p><b class="runin">What happened.</b> ${fill(p.outcome)}</p>
<p><b class="runin">What I learned.</b> ${fill(p.learned)}</p>
</div>
<aside class="plate-sources" aria-label="Sources for ${esc(p.title)}">
<h3>Checked against</h3>
<ul>${p.sources.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
<p class="back"><a href="#index">Back to the index</a></p>
</aside>
</div>
</div>
</article>`
}

function aboutSection(): string {
  return `<section class="about" id="about" aria-labelledby="about-h">
<div class="wrap">
<div class="about-grid">
<div class="about-col">
<h2 id="about-h">About</h2>
${site.about.map((p) => `<p>${esc(p)}</p>`).join('\n')}
</div>
<div class="how-col">
<h2>How I work</h2>
<dl class="how">
${site.howIWork.map((h) => `<div><dt>${esc(h.lead)}</dt><dd>${esc(h.body)}</dd></div>`).join('\n')}
</dl>
</div>
</div>
</div>
</section>`
}

function footer(): string {
  return `<footer class="colophon" id="contact">
<div class="wrap">
<div class="colophon-grid">
<div>
<h2>Get in touch</h2>
<p>Email is the fastest way to reach me. The résumé is one page.</p>
${contactLinks('contact-list')}
</div>
<div class="colophon-note">
<h2>Colophon</h2>
<p>Set in Besley, a Clarendon revival, with Libre Franklin for text and IBM Plex Mono for figures. Built with Vite and no framework; the page is plain HTML and works without JavaScript.</p>
<p>Every number on this page comes from the repository listed under its plate. Private repositories are described but not linked, and nothing here describes live trading or real profits, because there aren’t any.</p>
</div>
</div>
</div>
</footer>`
}

function folio(total: number): string {
  return `<nav class="folio" aria-label="Turn plates" hidden>
<button type="button" class="folio-btn" data-dir="-1" aria-label="Previous plate"><span aria-hidden="true">‹</span></button>
<p class="folio-label"><span class="folio-cur">I</span> <span class="folio-of">of ${roman(total)}</span></p>
<button type="button" class="folio-btn" data-dir="1" aria-label="Next plate"><span aria-hidden="true">›</span></button>
<p class="folio-hint">Arrow keys turn plates</p>
</nav>`
}

export function renderBody(): string {
  return [
    `<a class="skip" href="#index">Skip to the index</a>`,
    titlePage(),
    `<main>`,
    indexSection(),
    `<div class="plates">`,
    projects.map((p, i) => plate(p, i, projects.length)).join('\n'),
    `</div>`,
    aboutSection(),
    `</main>`,
    footer(),
    folio(projects.length),
  ].join('\n')
}
