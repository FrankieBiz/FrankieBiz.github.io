import isonade from '../data/isonade-ethusdc.json' with { type: 'json' }
import { groups, PINS, projects, shelf } from '../content/projects.ts'
import { site } from '../content/site.ts'
import type { Artifact, Evidence, ImageSpec, Project, Section } from '../content/types.ts'
import { feeChart, isonadeChart, powerBoard } from './charts.ts'
import { esc, roman, srcset, usd } from './util.ts'

const groupLabel = (id: string) => groups.find((g) => g.id === id)?.label ?? id

const ext = (href: string, label: string, cls = '') =>
  `<a${cls ? ` class="${cls}"` : ''} href="${esc(href)}" rel="noopener">${esc(label)}</a>`

/** Public evidence links to a pinned commit; private evidence is labelled, never linked. */
export function evidenceUrl(e: Evidence): string | null {
  if (e.private) return null
  const sha = PINS[e.repo]
  if (!sha) throw new Error(`No pinned commit for public repo ${e.repo}`)
  return `https://github.com/FrankieBiz/${e.repo}/blob/${sha}/${e.path}`
}

function evidenceItem(e: Evidence): string {
  const url = evidenceUrl(e)
  const label = `${e.repo}/${e.path}`
  const head = url ? ext(url, label, 'ev-link') : `<span class="ev-path">${esc(label)}</span>`
  const note = [e.note, e.private ? 'Private repository, checked against a local copy.' : ''].filter(Boolean).join('. ')
  return `<li>${head}${note ? `<span class="ev-note">${esc(note)}</span>` : ''}</li>`
}

/* ------------------------------------------------------------------ */
/* First screen                                                         */
/* ------------------------------------------------------------------ */

function topNav(): string {
  return `<nav class="running-head" aria-label="Sections">
<ul class="rh-links"><li><a href="#work">Work</a></li><li><a href="#more">More</a></li><li><a href="#about">About</a></li></ul>
<ul class="rh-contact">
${site.links.resume ? `<li><a class="rh-strong" href="${esc(site.links.resume)}">Résumé <span class="fmt">PDF</span></a></li>` : ''}
<li><a href="mailto:${esc(site.links.email)}">Email</a></li>
<li>${ext(site.links.github, 'GitHub')}</li>
</ul>
</nav>`
}

function preview(p: Project): string {
  const first = p.artifacts[0]
  if (p.id === 'chessbot' && first?.kind === 'image') {
    return `<div id="opera">${zoomImg(first, '1440px', 'cover')}</div>
<button type="button" class="inspect" hidden aria-controls="opera">Inspect 6…Nf6</button>`
  }
  if (p.id === 'faultline' && first?.kind === 'diff') {
    const line = (prefix: string) => esc(first.lines.find((l) => l.startsWith(prefix))!.slice(1).trim())
    const verdict = (key: string) => esc(first.record.find(([label]) => label === key)![1])
    return `<div class="replay">
<p>Recorded repair · checkout.py</p>
<div role="group" aria-label="Compare the checkout code">
<button type="button" aria-pressed="false" aria-controls="baseline">Before</button>
<button type="button" aria-pressed="true" aria-controls="patched">After</button>
</div>
<div aria-live="polite">
<div id="baseline" hidden><code>${line('-')}</code><p>${verdict('Baseline')}</p></div>
<div id="patched"><code>${line('+')}</code><p>Assertions · ${verdict('Assertions')}</p></div>
</div>
</div>`
  }
  if (p.id !== 'isonade') throw new Error(`Missing preview for ${p.id}`)
  const model = isonade.series.find((s) => s.key === 'hawkes_hybrid_ml')!
  const low = Math.min(...model.points)
  const range = Math.max(...model.points) - low || 1
  const points = model.points.map((v, i) =>
    `${(600 * i / (model.points.length - 1)).toFixed(1)},${(180 - 170 * (v - low) / range).toFixed(1)}`)
  return `<div class="simulation">
<p>ETHUSDC · V4 · Optimistic simulation</p>
<strong>${usd(model.netPnlUsd, { sign: true, digits: 2 })}</strong>
<svg viewBox="0 0 600 190" aria-hidden="true"><polyline points="${points.join(' ')}" stroke="currentColor" stroke-width="2" fill="none"/></svg>
<p>72 hours · 28–30 March 2024 · No maker fee</p>
</div>`
}

const subjects: Record<string, [string, string]> = {
  faultline: ['AI patch verification', 'A missing coupon crashed checkout. The patch sets the discount to zero when the lookup fails.'],
  isonade: ['Market simulation in Rust', 'With trade-backed fills, measured delay and a 1 bp fee, the same strategy lost $10.22.'],
  chessbot: ['Chess analysis with Stockfish', 'In the 1858 Opera Game, why does 6…Nf6 lose a pawn? Stockfish shows the reply.'],
}

function titlePage(): string {
  const featured = projects.map((p, i) => ({ p, n: i + 1 })).filter(({ p }) => p.featured)
  return `<header class="title-page" id="top">
<div class="wrap">
${topNav()}
<div class="identity">
<h1 class="name"><span class="name-first">Frankie</span> <span class="name-last">Bisignano</span></h1>
<p class="lede">${esc(site.lede[0]!)}</p>
</div>
<div class="showcase">
<nav class="start" aria-label="Featured projects">
<p hidden>Preview a project</p>
<ol>
${featured.map(({ p, n }) => `<li>
<button type="button" hidden aria-controls="preview-${p.id}" aria-pressed="${p.id === 'chessbot'}">
<span class="start-no">${roman(n)}</span> ${esc(p.title)}
<span class="subject">${esc(subjects[p.id]![0])}</span></button>
<a href="#${p.id}" aria-label="Read the ${esc(p.title)} case study"><span>${esc(p.title)}</span><span class="read">Read </span>↓</a>
</li>`).join('')}
</ol>
</nav>
${featured.map(({ p }) => `<figure class="preview" id="preview-${p.id}"${p.id === 'chessbot' ? '' : ' hidden'}>
${preview(p)}
<figcaption>${esc(subjects[p.id]![1])} <a href="#${p.id}">Read ${esc(p.title)} ↓</a></figcaption>
</figure>`).join('')}
</div>
</div>
</header>`
}

/* ------------------------------------------------------------------ */
/* Artifacts                                                            */
/* ------------------------------------------------------------------ */

function zoomImg(a: ImageSpec, sizes: string, cls = ''): string {
  const largest = a.widths[a.widths.length - 1]!
  const big = `${a.src}-${largest}.webp`
  return `<a class="zoom${cls ? ` ${cls}` : ''}" href="${esc(big)}" aria-label="Enlarge: ${esc(a.alt)}"><img src="${esc(big)}" srcset="${esc(srcset(a.src, a.widths))}" sizes="${esc(sizes)}" width="${a.width}" height="${a.height}" alt="${esc(a.alt)}" loading="${cls === 'cover' ? 'eager' : 'lazy'}" decoding="async"></a>`
}

/** Shell commands in a document table are set in mono. */
const cell = (c: string) => (/^[a-z]+ run /.test(c) ? `<code>${esc(c)}</code>` : esc(c))

function diffLine(l: string): string {
  const cls = l.startsWith('@@') ? 'hunk' : l.startsWith('+') ? 'add' : l.startsWith('-') ? 'del' : 'ctx'
  const label = cls === 'add' ? '<span class="vh">Added: </span>' : cls === 'del' ? '<span class="vh">Removed: </span>' : ''
  return `<span class="dl ${cls}">${label}${esc(l)}</span>`
}

function artifactHtml(a: Artifact): string {
  switch (a.kind) {
    case 'image':
      return `<div class="artifact artifact-screen">${zoomImg(a, a.size === 'small' ? '(min-width: 1100px) 560px, 100vw' : '(min-width: 1100px) 1000px, 100vw')}</div>`
    case 'phones': {
      const [first, ...rest] = a.images
      return `<div class="artifact artifact-phones">
<div class="phone">${zoomImg(first!, '(min-width: 600px) 320px, 78vw')}</div>
${rest.map((i) => `<div class="phone phone-extra">${zoomImg(i, '(min-width: 600px) 320px, 78vw')}</div>`).join('')}
${rest.map((i) => `<a class="zoom phone-more" href="${esc(`${i.src}-${i.widths[i.widths.length - 1]}.webp`)}">Enlarge the second screen</a>`).join('')}
</div>`
    }
    case 'chart':
      return a.chart === 'isonade-equity' ? isonadeChart() : a.chart === 'kalshi-fee' ? feeChart() : powerBoard()
    case 'table':
      return `${a.title ? `<p class="fig-title">${esc(a.title)}</p>` : ''}<table class="doc-table"><thead><tr>${a.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${a.rows
        .map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${cell(c)}</th>` : `<td${/^[−+]\$/.test(c) ? ' class="num"' : ''}>${cell(c)}</td>`)).join('')}</tr>`)
        .join('')}</tbody></table>`
    case 'flow':
      return `<ol class="flow">${a.steps
        .map(
          (s, i) =>
            `<li class="${s.human ? 'human' : ''}"><span class="flow-n">${i + 1}</span><span class="flow-actor">${esc(s.actor)}</span><span class="flow-action">${esc(s.action)}</span></li>`,
        )
        .join('')}</ol>`
    case 'diff':
      return `<div class="diff">
<p class="diff-file">${esc(a.file)}</p>
<pre class="diff-code" tabindex="0" aria-label="Patch"><code>${a.lines.map(diffLine).join('')}</code></pre>
<dl class="record">${a.record.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
</div>`
  }
}

function figures(p: Project, counter: { n: number }): string {
  return p.artifacts
    .map((a) => {
      counter.n += 1
      const size = a.kind === 'image' && a.size === 'small' ? ' fig-small' : a.kind === 'diff' ? ' fig-diff' : ''
      return `<figure class="plate-fig fig-${a.kind}${size}">
${artifactHtml(a)}
<figcaption><span class="fig-no">Fig. ${counter.n}.</span> ${esc(a.caption)}</figcaption>
</figure>`
    })
    .join('\n')
}

/* ------------------------------------------------------------------ */
/* Write-ups                                                            */
/* ------------------------------------------------------------------ */

function sectionsHtml(sections: Section[], h: 'h3' | 'h4'): string {
  return sections
    .map(
      (s) =>
        `<section class="sec"><${h} class="sec-head">${esc(s.head)}</${h}>${(s.paras ?? []).map((t) => `<p>${esc(t)}</p>`).join('')}${
          s.steps ? `<ol class="steps">${s.steps.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>` : ''
        }</section>`,
    )
    .join('')
}

function linksFor(p: Project): string {
  if (p.isPrivate || !p.repo) return '<span class="private">Private repository</span>'
  const all = [{ label: 'Source on GitHub', href: p.repo }, ...(p.extraLinks ?? [])]
  return all.map((l) => ext(l.href, l.label)).join('<br>')
}

function meta(p: Project): string {
  return `<dl>
<div><dt>Area</dt><dd>${esc(groupLabel(p.group))}</dd></div>
<div><dt>Year</dt><dd>${esc(p.year)}</dd></div>
<div><dt>Made with</dt><dd>${esc(p.stack.join(', '))}</dd></div>
<div><dt>Code</dt><dd>${linksFor(p)}</dd></div>
</dl>${p.note ? `<p class="margin-note">${esc(p.note)}</p>` : ''}`
}

function evidence(p: Project, h: 'h3' | 'h4'): string {
  return `<${h} class="ev-head">Evidence</${h}><ul class="ev">${p.evidence.map(evidenceItem).join('')}</ul>`
}

function caseStudy(p: Project, n: number, counter: { n: number }): string {
  return `<article class="plate" id="${p.id}" aria-labelledby="${p.id}-title" data-plate="${n}" data-group="${p.group}">
<div class="wrap">
<header class="plate-head">
<p class="plate-no"><span class="plate-word">Plate</span> <span class="numeral">${roman(n)}</span></p>
<div class="plate-titles">
<h2 class="plate-title" id="${p.id}-title">${esc(p.title)}</h2>
<p class="plate-desc">${esc(p.descriptor)}</p>
<p class="plate-result">${esc(p.result)}</p>
</div>
</header>
${figures(p, counter)}
<div class="plate-body">
<aside class="plate-meta" aria-label="About ${esc(p.title)}">${meta(p)}</aside>
<div class="essay">${sectionsHtml(p.sections, 'h3')}</div>
<aside class="plate-sources" aria-label="Evidence for ${esc(p.title)}">${evidence(p, 'h3')}</aside>
</div>
</div>
</article>`
}

function entry(p: Project, n: number, counter: { n: number }): string {
  return `<details class="entry" id="${p.id}" data-plate="${n}" data-group="${p.group}">
<summary>
<span class="entry-no" aria-hidden="true">${roman(n)}</span>
<span class="entry-main"><h3 class="entry-title">${esc(p.title)}</h3><span class="entry-desc">${esc(p.descriptor)}</span><span class="entry-result">${esc(p.result)}</span></span>
<span class="entry-year">${esc(p.year)}</span>
<span class="entry-toggle" aria-hidden="true"></span>
</summary>
<div class="entry-body">
${figures(p, counter)}
<div class="entry-grid">
<div class="essay">${sectionsHtml(p.sections, 'h4')}</div>
<aside class="entry-side" aria-label="About ${esc(p.title)}">${meta(p)}${evidence(p, 'h4')}</aside>
</div>
</div>
</details>`
}

function work(): string {
  const counter = { n: 0 }
  const numbered = projects.map((p, i) => ({ p, n: i + 1 }))
  const featured = numbered.filter(({ p }) => p.featured)
  const rest = numbered.filter(({ p }) => !p.featured)

  const counts = new Map<string, number>()
  for (const { p } of rest) counts.set(p.group, (counts.get(p.group) ?? 0) + 1)
  const filters = [
    `<button type="button" class="filter" data-filter="all" aria-pressed="true">All</button>`,
    ...groups
      .filter((g) => counts.has(g.id))
      .map((g) => `<button type="button" class="filter" data-filter="${g.id}" aria-pressed="false">${esc(g.label)}</button>`),
  ].join('')

  return `<section class="work" id="work" aria-labelledby="work-h">
<h2 id="work-h" class="vh">Case studies</h2>
<nav class="plate-index" aria-label="Case studies"><div class="wrap">
<strong>Case studies</strong>
${featured.map(({ p, n }) => `<a href="#${p.id}"><span>${roman(n)}</span> ${esc(p.title)}</a>`).join('')}
<a href="#top" aria-label="Back to top">↑</a>
</div></nav>
${featured.map(({ p, n }) => caseStudy(p, n, counter)).join('\n')}
</section>
<section class="more" id="more" aria-labelledby="more-h">
<div class="wrap">
<div class="more-head">
<h2 id="more-h">More work</h2>
<div class="filters" role="group" aria-label="Show work from" hidden><span class="filters-label" aria-hidden="true">Show</span>${filters}</div>
</div>
<p class="filter-status vh" aria-live="polite"></p>
<div class="entries">
${rest.map(({ p, n }) => entry(p, n, counter)).join('\n')}
</div>
</div>
</section>`
}

function shelfSection(): string {
  return `<section class="shelf" id="shelf" aria-labelledby="shelf-h">
<div class="wrap shelf-grid">
<h2 id="shelf-h">Also on the shelf</h2>
<ul>
${shelf
  .map(
    (s) =>
      `<li><span class="shelf-title">${s.repo ? ext(s.repo, s.title) : esc(s.title)}</span> <span class="shelf-year">${esc(s.year)}</span><span class="shelf-note">${esc(s.note)}</span></li>`,
  )
  .join('\n')}
</ul>
</div>
</section>`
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
<h2>Working habits</h2>
<dl class="how">
${site.habits
  .map((h) => {
    const url = evidenceUrl(h.evidence)
    const src = url ? ext(url, `${h.evidence.repo}/${h.evidence.path}`) : `${esc(`${h.evidence.repo}/${h.evidence.path}`)} (private, checked locally)`
    return `<div><dt>${esc(h.lead)}</dt><dd>${esc(h.body)}<span class="how-src">${src}</span></dd></div>`
  })
  .join('\n')}
</dl>
</div>
</div>
</div>
</section>`
}

function footer(): string {
  return `<footer class="colophon" id="contact">
<div class="wrap">
<h2>Contact</h2>
<ul class="contact-list">
${site.links.resume ? `<li><a href="${esc(site.links.resume)}">Résumé <span class="fmt">PDF</span></a></li>` : ''}
<li><a href="mailto:${esc(site.links.email)}">${esc(site.links.email)}</a></li>
<li>${ext(site.links.github, 'github.com/FrankieBiz')}</li>
</ul>
<p class="colophon-note">Set in Besley and Libre Franklin. Built with Vite.</p>
</div>
</footer>`
}

function folio(total: number): string {
  return `<nav class="folio" aria-label="Turn plates" hidden>
<button type="button" class="folio-btn" data-dir="-1" aria-label="Previous plate"><span aria-hidden="true">‹</span></button>
<p class="folio-label"><span class="folio-cur">I</span> <span class="folio-of">of ${roman(total)}</span></p>
<button type="button" class="folio-btn" data-dir="1" aria-label="Next plate"><span aria-hidden="true">›</span></button>
</nav>`
}

function zoomDialog(): string {
  return `<dialog class="zoom-dialog" aria-label="Enlarged image">
<form method="dialog" class="zoom-bar"><button type="submit" class="zoom-close">Close</button></form>
<img class="zoom-img" alt="">
</dialog>`
}

export function renderBody(): string {
  return [
    `<a class="skip" href="#work">Skip to the work</a>`,
    titlePage(),
    `<main>`,
    work(),
    shelfSection(),
    aboutSection(),
    `</main>`,
    footer(),
    folio(projects.length),
    zoomDialog(),
  ].join('\n')
}
