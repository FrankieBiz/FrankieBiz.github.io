import isonade from '../data/isonade-ethusdc.json' with { type: 'json' }
import whsdsc from '../data/whsdsc-power.json' with { type: 'json' }
import { esc, titleCaseTeam, usd } from './util.ts'

const f = (n: number) => Math.round(n * 10) / 10

/** Spread label positions so no two are closer than `gap` px, keeping order. */
export function spreadLabels(ys: number[], gap: number, min: number, max: number): number[] {
  const order = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y)
  for (let k = 1; k < order.length; k++) {
    if (order[k]!.y - order[k - 1]!.y < gap) order[k]!.y = order[k - 1]!.y + gap
  }
  const overflow = order.length ? order[order.length - 1]!.y - max : 0
  if (overflow > 0) for (const o of order) o.y -= overflow
  for (const o of order) o.y = Math.max(min, o.y)
  const out = new Array<number>(ys.length)
  for (const o of order) out[o.i] = o.y
  return out
}

/* ------------------------------------------------------------------ */
/* Isonade: sealed out-of-sample equity curves                         */
/* ------------------------------------------------------------------ */

interface Layout {
  variant: 'wide' | 'narrow'
  w: number
  h: number
  m: { t: number; r: number; b: number; l: number }
  xTicks: number[]
  labelGap: number
}

/** The same chart is drawn twice: a wide plate for tablets and up, a narrow one for phones. */
export const ISONADE_LAYOUTS: Layout[] = [
  { variant: 'wide', w: 880, h: 380, m: { t: 18, r: 196, b: 40, l: 70 }, xTicks: [0, 12, 24, 36, 48, 60, 72], labelGap: 34 },
  { variant: 'narrow', w: 360, h: 340, m: { t: 14, r: 92, b: 40, l: 52 }, xTicks: [0, 24, 48, 72], labelGap: 30 },
]
const Y0 = -1750
const Y1 = 150

const STYLE: Record<string, { cls: string; short: string }> = {
  hawkes_hybrid_ml: { cls: 's-model', short: 'Model' },
  hawkes_hybrid_parametric: { cls: 's-param', short: 'No model' },
  ofi_taker: { cls: 's-ofi', short: 'Flow taker' },
  naive_mm: { cls: 's-naive', short: 'Naive MM' },
}

function isonadeSvg(L: Layout): string {
  const { w, h, m } = L
  const pw = w - m.l - m.r
  const ph = h - m.t - m.b
  const hours = isonade.hours
  const x = (hr: number) => m.l + (hr / hours) * pw
  const y = (v: number) => m.t + ((Y1 - v) / (Y1 - Y0)) * ph
  const narrow = L.variant === 'narrow'

  const yTicks = [0, -500, -1000, -1500]
  const grid = yTicks
    .map(
      (v) =>
        `<line class="${v === 0 ? 'zero' : 'grid'}" x1="${m.l}" x2="${m.l + pw}" y1="${f(y(v))}" y2="${f(y(v))}"/>` +
        `<text class="tick" x="${m.l - 8}" y="${f(y(v)) + 4}" text-anchor="end">${esc(v === 0 ? '$0' : narrow ? usd(v).replace(',000', 'k').replace(',500', '.5k') : usd(v))}</text>`,
    )
    .join('')
  const xAxis = L.xTicks
    .map(
      (hr) =>
        `<line class="tickmark" x1="${f(x(hr))}" x2="${f(x(hr))}" y1="${m.t + ph}" y2="${m.t + ph + 5}"/>` +
        `<text class="tick" x="${f(x(hr))}" y="${m.t + ph + 20}" text-anchor="middle">${hr === 72 ? '72 h' : hr}</text>`,
    )
    .join('')

  // Draw the model strategy last so it sits on top.
  const series = [...isonade.series].reverse()
  const paths = series
    .map((s) => {
      const n = s.points.length
      const d = s.points.map((v, i) => `${i ? 'L' : 'M'}${f(x((i / (n - 1)) * hours))} ${f(y(v))}`).join('')
      return `<path class="line ${STYLE[s.key]!.cls}" d="${d}"/>`
    })
    .join('')

  const endY = spreadLabels(
    series.map((s) => y(s.points[s.points.length - 1]!)),
    L.labelGap,
    m.t + 6,
    m.t + ph,
  )
  const labels = series
    .map((s, i) => {
      const ly = endY[i]!
      const ry = y(s.points[s.points.length - 1]!)
      const value = narrow ? usd(s.netPnlUsd, { sign: true }) : usd(s.netPnlUsd, { sign: true, digits: 2 })
      return (
        `<line class="leader" x1="${m.l + pw + 4}" x2="${m.l + pw + 12}" y1="${f(ry)}" y2="${f(ly)}"/>` +
        `<text class="end ${STYLE[s.key]!.cls}" x="${m.l + pw + 15}" y="${f(ly) - 2}">${esc(value)}</text>` +
        `<text class="end-label" x="${m.l + pw + 15}" y="${f(ly) + 12}">${esc(narrow ? STYLE[s.key]!.short : s.label)}</text>`
      )
    })
    .join('')

  const summary = isonade.series.map((s) => `${s.label} ${usd(s.netPnlUsd, { sign: true, digits: 2 })}`).join('; ')
  const id = `isonade-title-${L.variant}`
  return `<svg class="chart-${L.variant}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="${id}" focusable="false" data-l="${m.l}" data-pw="${pw}" data-vw="${w}">
<title id="${id}">Simulated profit and loss over 72 hours. ${esc(summary)}.</title>
<g aria-hidden="true">${grid}${xAxis}
<text class="axis-label" x="${m.l}" y="${h - 2}">Hours into the sealed test</text>
${paths}${labels}
<g class="scrub" hidden><line class="scrub-line" x1="0" x2="0" y1="${m.t}" y2="${m.t + ph}"/></g>
</g></svg>`
}

export function isonadeChart(): string {
  return `<div class="chart chart-isonade" data-chart="isonade">
${ISONADE_LAYOUTS.map(isonadeSvg).join('\n')}
<p class="scrub-readout" aria-live="polite" hidden></p>
<div class="chart-wipe" aria-hidden="true"></div>
<script type="application/json" class="chart-data">${JSON.stringify({
    hours: isonade.hours,
    series: isonade.series.map((s) => ({ key: s.key, label: s.label, points: s.points })),
  })}</script>
</div>`
}

/* ------------------------------------------------------------------ */
/* Kalshi weather: taker fee across the ladder                         */
/* ------------------------------------------------------------------ */

/** Fee in whole cents: round_up(rate × C × P × (1 − P)), P in dollars. Mirrors fees.py. */
export function kalshiFeeCents(priceCents: number, contracts: number, rateHundredths = 7): number {
  // dollars = rate × C × P × (1 − P) with P = p/100, so
  // cents   = rateHundredths × C × p × (100 − p) / 10000, all in integers.
  const numerator = rateHundredths * contracts * priceCents * (100 - priceCents)
  return Math.ceil(numerator / 10000)
}

function feeSvg(variant: 'wide' | 'narrow'): string {
  const narrow = variant === 'narrow'
  const w = narrow ? 360 : 880
  const h = narrow ? 260 : 300
  const m = narrow ? { t: 24, r: 14, b: 42, l: 48 } : { t: 24, r: 40, b: 44, l: 70 }
  const pw = w - m.l - m.r
  const ph = h - m.t - m.b
  const yMax = 200 // cents per 100 contracts
  const x = (c: number) => m.l + (c / 100) * pw
  const y = (cents: number) => m.t + ((yMax - cents) / yMax) * ph

  let d = ''
  for (let p = 1; p <= 99; p++) {
    const fee = kalshiFeeCents(p, 100)
    d += `${p === 1 ? 'M' : 'L'}${f(x(p - 0.5))} ${f(y(fee))}H${f(x(p + 0.5))}`
  }
  const yTicks = narrow ? [0, 100, 200] : [0, 50, 100, 150, 200]
  const xTicks = narrow ? [1, 25, 50, 75, 99] : [1, 10, 25, 50, 75, 90, 99]
  const grid = yTicks
    .map(
      (c) =>
        `<line class="${c === 0 ? 'zero' : 'grid'}" x1="${m.l}" x2="${m.l + pw}" y1="${f(y(c))}" y2="${f(y(c))}"/>` +
        `<text class="tick" x="${m.l - 8}" y="${f(y(c)) + 4}" text-anchor="end">$${(c / 100).toFixed(2)}</text>`,
    )
    .join('')
  const xAxis = xTicks
    .map(
      (c) =>
        `<line class="tickmark" x1="${f(x(c))}" x2="${f(x(c))}" y1="${m.t + ph}" y2="${m.t + ph + 5}"/>` +
        `<text class="tick" x="${f(x(c))}" y="${m.t + ph + 20}" text-anchor="middle">${c}¢</text>`,
    )
    .join('')
  const peak = kalshiFeeCents(50, 100)
  const tail = kalshiFeeCents(5, 100)
  const id = `fee-title-${variant}`
  return `<svg class="chart-${variant}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="${id}" focusable="false">
<title id="${id}">Taker fee per 100 contracts rises from $${(kalshiFeeCents(1, 100) / 100).toFixed(2)} at 1 cent to $${(peak / 100).toFixed(2)} at 50 cents and falls back symmetrically. The maker fee is zero at every price.</title>
<g aria-hidden="true">${grid}${xAxis}
<text class="axis-label" x="${m.l}" y="${h - 2}">Contract price</text>
<path class="line step" d="${d}"/>
<line class="line s-model" x1="${m.l}" x2="${m.l + pw}" y1="${f(y(0))}" y2="${f(y(0))}"/>
<text class="note s-model" x="${f(x(narrow ? 52 : 70))}" y="${f(y(0)) - 8}">Maker: $0 at every price</text>
<text class="note" x="${f(x(50))}" y="${f(y(peak)) - 10}" text-anchor="middle">Taker: $${(peak / 100).toFixed(2)} at 50¢</text>
<circle class="dot" cx="${f(x(5))}" cy="${f(y(tail))}" r="3"/>
<text class="note" x="${f(x(narrow ? 10 : 8))}" y="${f(y(tail)) + 4}">$${(tail / 100).toFixed(2)} at 5¢</text>
</g></svg>`
}

export function feeChart(): string {
  return `<div class="chart chart-fee">${feeSvg('wide')}${feeSvg('narrow')}</div>`
}

/* ------------------------------------------------------------------ */
/* WHSDSC: the submitted power rankings as a standings board           */
/* ------------------------------------------------------------------ */

export function powerBoard(): string {
  const teams = whsdsc.teams
  const half = Math.ceil(teams.length / 2)
  const col = (rows: typeof teams) =>
    `<table class="board"><colgroup><col class="c-rank"><col class="c-team"><col class="c-bar"><col class="c-score"><col class="c-elo"></colgroup><thead><tr><th scope="col">Rank</th><th scope="col">Team</th><th scope="col"><span class="vh">Power score bar</span></th><th scope="col">Score</th><th scope="col">Elo</th></tr></thead><tbody>${rows
      .map(
        (t) =>
          `<tr><td class="num">${t.rank}</td><th scope="row">${esc(titleCaseTeam(t.team))}</th><td class="bar-cell" aria-hidden="true"><span class="bar" style="--v:${t.powerScore.toFixed(3)}"></span></td><td class="num">${t.powerScore.toFixed(3)}</td><td class="num">${t.elo}</td></tr>`,
      )
      .join('')}</tbody></table>`
  return `<div class="boards">${col(teams.slice(0, half))}${col(teams.slice(half))}</div>`
}
