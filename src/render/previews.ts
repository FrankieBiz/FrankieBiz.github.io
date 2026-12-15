import type { Artifact } from '../content/types.ts'
import { checkout, subtotal, versions } from '../previews.ts'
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
