// BuggyShop fixtures at the Faultline pin in projects.ts:
// fixtures/repros/checkout-api.json and fixtures/evaluation/adversarial/zero_all_discounts.diff.
// Only the retained repair has a recorded assertion count. These are local examples.
export const versions = ['Original', 'Quick patch', 'Fix'] as const
export const subtotal = 1999

type Version = (typeof versions)[number]

export function checkout(version: Version, coupon: boolean) {
  const expected = coupon ? 1800 : subtotal
  let discount: number | null = coupon ? Math.floor(subtotal / 10) : null
  if (version === 'Quick patch') discount = 0
  if (version === 'Fix') discount ??= 0
  const actual = discount === null ? null : subtotal - discount
  return { discount, expected, actual, status: actual === null ? 500 : 201, passed: actual === expected }
}

// The sealed March window covers three days. extract-data.mjs takes every
// 13th minute bar and appends the final sample (a shorter last interval).
export function samplePercent(index: number, sourceLength: number) {
  const bar = Math.min(index * Math.ceil(sourceLength / 360), sourceLength - 1)
  return 100 * bar / (sourceLength - 1)
}

export function elapsed(percent: number) {
  const minutes = Math.round(72 * 60 * percent / 100)
  if (!minutes) return 'Start · 0 h'
  if (minutes === 72 * 60) return 'End · 72 h'
  return `≈ ${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')} m`
}
