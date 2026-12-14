import type { Artifact } from '../content/types.ts'
import isonade from '../data/isonade-ethusdc.json' with { type: 'json' }
import { checkout, samplePercent, subtotal, versions } from '../previews.ts'
import { esc, usd } from './util.ts'

export function shop(diff: Extract<Artifact, { kind: 'diff' }>) {
  const original = diff.lines.find((line) => line.startsWith('-'))!.slice(1).trim()
  const fix = diff.lines.find((line) => line.startsWith('+'))!.slice(1).trim()
  const total = diff.lines.find((line) => line.trim().startsWith('total ='))!.trim()
  const assertions = diff.record.find(([label]) => label === 'Assertions')![1]
  const patches = {
    Original: [original, 'Missing coupon fails', 'The lookup returns None. Subtracting it from the subtotal raises a TypeError.'],
    'Quick patch': ['discount = 0', 'Coupon ignored', 'Both carts return HTTP 201, but TENOFF customers pay $1.99 too much.'],
    Fix: [fix, 'Both totals match', 'Only a missing code defaults to zero. TENOFF still takes $1.99 off.'],
  } as const
  return `<div class="shop">
<div class="receipt">
<strong>BuggyShop</strong>
<p>1 × Trail Mug <span>${usd(subtotal / 100, { digits: 2 })}</span></p>
<p>Discount <span data-discount></span></p>
<button type="button" class="coupon"></button>
<div class="totals">
<p>Expected <span data-expected></span></p>
<p>Actual <span data-actual></span></p>
</div>
<p class="response"></p>
</div>
<div class="inspector">
<div class="shop-head"><strong>Patch inspector</strong><button type="button" class="reset">Reset</button></div>
<div class="versions" role="group" aria-label="Try a checkout version">
${versions.map((version) => `<button type="button" aria-pressed="${version === 'Original'}">${version}</button>`).join('')}
</div>
${versions.map((version) => {
    const [line, title, detail] = patches[version]
    const changed = version !== 'Original'
    const highlight = version === 'Fix' ? esc(line).replace(', 0', '<ins>, 0</ins>') : esc(line)
    return `<div class="patch"${changed ? ' hidden' : ''}>
<p class="filename">checkout.py · Local demo</p>
<code translate="no">${changed ? `<del>− ${esc(original)}</del>` : ''}
<mark>${changed ? '+ ' : ''}${highlight}</mark>
${esc(total)}</code>
<strong>${title}</strong>
<p>${detail}</p>
<ul>${[false, true].map((coupon) => {
      const { passed, actual } = checkout(version, coupon)
      return `<li${passed ? '' : ' class="failed"'}>${coupon ? 'TENOFF' : 'No coupon'}<span>${passed ? 'Pass' : 'Fail'} · ${actual === null ? 'HTTP 500' : usd(actual / 100, { digits: 2 })}</span></li>`
    }).join('')}</ul>
</div>`
  }).join('')}
</div>
<p class="vh" role="status"></p>
</div>
<p class="provenance">Assertions in the recorded fix · ${esc(assertions)}</p>`
}

export function replay(table: Extract<Artifact, { kind: 'table' }>) {
  const model = isonade.series.find((s) => s.key === 'hawkes_hybrid_ml')!
  const last = model.points.length - 1
  const points = model.points.map((v, i) => `${samplePercent(i, model.sourceLength).toFixed(3)},${v}`)
  const money = (value: number) => usd(value, { sign: true, digits: 2 })
  const scenarios = [
    { label: 'Optimistic', value: model.netPnlUsd, detail: 'No trade confirmation · 10 ms round trip · 0 bp maker fee' },
    ...table.rows.filter(([window]) => window === 'ETHUSDC, 28–30 Mar 2024').map(([, setting, result]) => ({
      label: setting!.startsWith('Trade-backed') ? 'Measured' : 'Stress',
      value: Number(result!.replace('−$', '-')),
      detail: setting!,
    })),
  ]
  if (scenarios.length !== 3 || scenarios.some((s) => !Number.isFinite(s.value))) {
    throw new Error('Missing March ETHUSDC results')
  }
  const scale = Math.max(...scenarios.map((s) => Math.abs(s.value)))
  return `<div class="market">
<div class="quote">
<div><strong>${esc(isonade.pair)} · V4</strong><p>28–30 March 2024</p></div>
<div><p>Optimistic P&amp;L</p><strong class="pnl"></strong></div>
</div>
<div class="timeline">
<div class="ticks" aria-hidden="true"><span>$30</span><span>$20</span><span>$10</span><span>$0</span></div>
<svg class="plot" aria-hidden="true">
<svg viewBox="0 -40 100 50" preserveAspectRatio="none">
<path d="M0 -30 H100 M0 -20 H100 M0 -10 H100 M33.333 -40 V10 M66.667 -40 V10" />
<path class="zero" d="M0 0 H100"/>
<g transform="scale(1 -1)">
<polygon points="0,0 ${points.join(' ')} 100,0"/>
<polyline points="${points.join(' ')}"/>
</g></svg>
<line y2="100%"/><circle r="6"/>
</svg>
<input id="replay-time" type="range" min="0" max="${last}" value="${last}" aria-label="Drag to replay the optimistic simulation" autocomplete="off">
<div class="axis" aria-hidden="true"><span>0 h</span><span>24 h</span><span>48 h</span><span>72 h</span></div>
</div>
<div class="time"><label for="replay-time">Drag to replay</label><span></span></div>
<div class="results" role="group" aria-label="Compare final results">
<p>Final P&amp;L <span class="swing"></span></p>
${scenarios.map(({ label, value, detail }) => {
    const width = 50 * Math.abs(value) / scale
    return `<button type="button" aria-pressed="${label === 'Measured'}" data-detail="${esc(detail)}"
  data-swing="${label === 'Optimistic' ? 'Optimistic baseline' : money(value - model.netPnlUsd) + ' vs optimistic'}">
${label}<svg aria-hidden="true" viewBox="0 0 100 20" preserveAspectRatio="none">
<rect x="${value < 0 ? 50 - width : 50}" y="6" width="${width}" height="8" class="${value < 0 ? 'loss' : 'gain'}"/>
<path d="M50 0 V20"/></svg><span>${money(value)}</span></button>`
  }).join('')}
</div>
<p class="setting" role="status"><span class="vh"></span><span></span></p>
</div>`
}
