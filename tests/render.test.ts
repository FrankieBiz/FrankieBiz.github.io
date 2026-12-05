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

  it('renders three case studies and seven expandable entries', () => {
    expect(html.match(/<article class="plate"/g) ?? []).toHaveLength(3)
    expect(html.match(/<details class="entry"/g) ?? []).toHaveLength(7)
  })

  it('numbers every figure once and in order', () => {
    const nums = [...html.matchAll(/Fig\. (\d+)\./g)].map((m) => Number(m[1]))
    expect(nums).toEqual(nums.map((_, i) => i + 1))
  })

  it('gives every image alt text, dimensions and an enlarge link', () => {
    for (const tag of html.match(/<img [^>]+>/g) ?? []) {
      if (tag.includes('zoom-img')) continue
      expect(tag).toMatch(/alt="[^"]{20,}"/)
      expect(tag).toMatch(/width="\d+" height="\d+"/)
    }
    expect((html.match(/class="zoom"/g) ?? []).length).toBeGreaterThanOrEqual(5)
  })

  it('links public evidence at pinned commits and labels private evidence', () => {
    expect(html).toMatch(/github\.com\/FrankieBiz\/Faultline\/blob\/[0-9a-f]{40}\//)
    expect(html).toContain('Private repository, checked against a local copy.')
  })

  it('contains no link to a private repository', () => {
    for (const repo of ['HFT-PLY', 'hft-quant-platform', 'HFTv2', 'nvda-intraday-research', 'hermes-grants-studio', 'spotter', 'LitWebsite', 'wharton-data-science-comp']) {
      expect(html).not.toContain(`github.com/FrankieBiz/${repo}`)
    }
  })

  it('puts the three case studies on the first screen and hides the inert filter bar', () => {
    const title = html.slice(0, html.indexOf('</header>'))
    for (const id of ['faultline', 'isonade', 'chessbot']) expect(title).toContain(`href="#${id}"`)
    expect(title).toContain('mailto:')
    expect(html).toMatch(/class="filters"[^>]*hidden/)
  })

  it('omits résumé links while the switch is off', () => {
    expect(html).not.toContain('resume.pdf')
  })

  it('places the shelf after the work', () => {
    expect(html.indexOf('id="shelf"')).toBeGreaterThan(html.indexOf('id="more"'))
  })
})
