import { describe, expect, it } from 'vitest'
import { checkout } from '../src/previews.ts'
import { renderBody } from '../src/render/page.ts'

describe('local BuggyShop checkout in cents', () => {
  it.each([
    ['Original', false, 500, null, null, false],
    ['Original', true, 201, 199, 1800, true],
    ['Quick patch', false, 201, 0, 1999, true],
    ['Quick patch', true, 201, 0, 1999, false],
    ['Fix', false, 201, 0, 1999, true],
    ['Fix', true, 201, 199, 1800, true],
  ] as const)('%s with TENOFF=%s', (version, coupon, status, discount, actual, passed) => {
    expect(checkout(version, coupon)).toEqual({ expected: coupon ? 1800 : 1999, actual, discount, status, passed })
  })
})


describe('homepage previews', () => {
  const html = renderBody().split('</header>')[0]!

  it('lists Hardset first and starts on ChessBot with other previews hidden', () => {
    const order = [...html.matchAll(/aria-controls="preview-([\w-]+)"/g)].map((m) => m[1])
    expect(order).toEqual(['hardset', 'faultline', 'chessbot'])
    expect(html).toContain('id="preview-chessbot">')
    expect(html).toContain('id="preview-hardset" hidden')
    expect(html).toContain('id="preview-faultline" hidden')
    expect(html).toContain('Inspect 6…Nf6')
  })

  it('mounts both Hardset release screens, each linking to its full-size file', () => {
    const preview = html.slice(html.indexOf('id="preview-hardset"'), html.indexOf('id="preview-faultline"'))
    expect([...preview.matchAll(/<a class="zoom" href="([^"]+)"/g)].map((m) => m[1])).toEqual([
      'artifacts/hardset-train-660.webp',
      'artifacts/hardset-volume-660.webp',
    ])
    expect(preview).toContain('Read Hardset ↓')
  })
})
