import whsdsc from '../data/whsdsc-power.json' with { type: 'json' }
import { esc, titleCaseTeam } from './util.ts'

const f = (n: number) => Math.round(n * 10) / 10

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
