import { describe, expect, it } from 'vitest'
import isonade from '../src/data/isonade-ethusdc.json' with { type: 'json' }
import { checkout, elapsed, samplePercent } from '../src/previews.ts'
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
  const model = isonade.series.find((series) => series.key === 'hawkes_hybrid_ml')!

  it('starts on ChessBot with other previews hidden', () => {
    expect(html).toContain('id="preview-chessbot">')
    expect(html).toContain('id="preview-faultline" hidden')
    expect(html).toContain('id="preview-isonade" hidden')
    expect(html).toContain('Inspect 6…Nf6')
  })

  it('maps the shorter last interval to the end of the three-day replay', () => {
    const labels = [0, 1, 166, 332, 333].map((i) => elapsed(samplePercent(i, model.sourceLength)))
    expect(labels).toEqual(['Start · 0 h', '≈ 0 h 13 m', '≈ 35 h 57 m', '≈ 71 h 54 m', 'End · 72 h'])
  })

  it('draws only the recorded model path, with all samples and three same-window endpoints', () => {
    const paths = [...html.matchAll(/<polyline points="([^"]+)"/g)]
    expect(paths).toHaveLength(1)
    expect(paths[0]![1]!.split(' ').map((point) => Number(point.split(',')[1]))).toEqual(model.points)
    expect(html.match(/[+−]\$[\d.]+<\/span>/g)).toEqual(['+$32.95</span>', '−$10.22</span>', '−$19.53</span>'])
    expect(html).toContain('−$43.17 vs optimistic')
    expect(html).toContain('−$52.48 vs optimistic')
  })
})
