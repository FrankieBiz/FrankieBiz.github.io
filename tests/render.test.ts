import { describe, expect, it } from 'vitest'
import { kalshiFeeCents, spreadLabels } from '../src/render/charts.ts'
import { renderBody } from '../src/render/page.ts'
import { roman, titleCaseTeam, usd } from '../src/render/util.ts'

describe('helpers', () => {
  it('writes roman numerals for plate numbers', () => {
    expect([1, 2, 3, 4, 9, 10, 12].map(roman)).toEqual(['I', 'II', 'III', 'IV', 'IX', 'X', 'XII'])
    expect(() => roman(0)).toThrow()
  })

  it('formats dollars with a true minus sign', () => {
    expect(usd(-1592.61, { digits: 2 })).toBe('−$1,592.61')
    expect(usd(32.95, { sign: true, digits: 2 })).toBe('+$32.95')
    expect(usd(0)).toBe('$0')
  })

  it('title-cases league team slugs', () => {
    expect(titleCaseTeam('new_zealand')).toBe('New Zealand')
    expect(titleCaseTeam('usa')).toBe('USA')
  })

  it('matches the Kalshi fee formula round_up(0.07 × C × P × (1 − P)) in cents', () => {
    expect(kalshiFeeCents(50, 100)).toBe(175)
    expect(kalshiFeeCents(5, 100)).toBe(34) // 33.25 rounds up
    expect(kalshiFeeCents(1, 1)).toBe(1) // 0.0693 rounds up to a cent
    expect(kalshiFeeCents(50, 1)).toBe(2)
    for (let p = 1; p < 50; p++) expect(kalshiFeeCents(p, 100)).toBe(kalshiFeeCents(100 - p, 100))
  })

  it('spreads chart labels apart without reordering them', () => {
    const out = spreadLabels([100, 105, 300, 302], 30, 0, 400)
    expect(out[1]! - out[0]!).toBeGreaterThanOrEqual(30)
    expect(out[3]! - out[2]!).toBeGreaterThanOrEqual(30)
    expect(out).toEqual([...out].sort((a, b) => a - b))
  })
})

describe('rendered page', () => {
  const html = renderBody()

  it('renders every plate with a numbered figure and caption', () => {
    const plates = html.match(/<article class="plate/g) ?? []
    expect(plates).toHaveLength(10)
    expect((html.match(/<figcaption>/g) ?? []).length).toBe(10)
    expect(html).toContain('Fig. 2.')
  })

  it('substitutes figure references in the text', () => {
    expect(html).not.toContain('{fig}')
    expect(html).toContain('(Fig. 2)')
  })

  it('gives every image alt text and dimensions', () => {
    for (const tag of html.match(/<img [^>]+>/g) ?? []) {
      expect(tag).toMatch(/alt="[^"]{20,}"/)
      expect(tag).toMatch(/width="\d+" height="\d+"/)
    }
  })

  it('contains no link to a private repository', () => {
    for (const repo of ['HFT-PLY', 'hft-quant-platform', 'HFTv2', 'nvda-intraday-research', 'hermes-grants-studio', 'spotter', 'LitWebsite']) {
      expect(html).not.toContain(`github.com/FrankieBiz/${repo}"`)
    }
  })

  it('links the résumé and email from the first screen', () => {
    const title = html.slice(0, html.indexOf('</header>'))
    expect(title).toContain('href="resume.pdf"')
    expect(title).toContain('mailto:')
    expect(title).toContain('href="#faultline"')
  })
})
