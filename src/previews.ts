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
