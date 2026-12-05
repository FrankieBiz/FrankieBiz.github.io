import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import isonade from '../src/data/isonade-ethusdc.json' with { type: 'json' }
import whsdsc from '../src/data/whsdsc-power.json' with { type: 'json' }
import { groups, projects, shelf } from '../src/content/projects.ts'
import { site } from '../src/content/site.ts'

const allCopy = () =>
  JSON.stringify({ projects, shelf, site })

describe('catalogue content', () => {
  it('features 8 to 12 plates with unique ids and exactly three to start with', () => {
    expect(projects.length).toBeGreaterThanOrEqual(8)
    expect(projects.length).toBeLessThanOrEqual(12)
    expect(new Set(projects.map((p) => p.id)).size).toBe(projects.length)
    expect(projects.filter((p) => p.featured).map((p) => p.id)).toEqual(['faultline', 'isonade', 'chessbot'])
  })

  it('never links a private repository', () => {
    for (const p of [...projects, ...shelf]) {
      if (p.isPrivate) expect(p.repo, p.title).toBeUndefined()
      else if (p.repo) expect(p.repo).toMatch(/^https:\/\/github\.com\/FrankieBiz\/[\w.-]+$/)
    }
    for (const p of projects.filter((p) => p.isPrivate)) expect(p.extraLinks ?? []).toEqual([])
  })

  it('names a source for every plate and a group that exists', () => {
    for (const p of projects) {
      expect(p.sources.length, p.id).toBeGreaterThan(0)
      expect(groups.some((g) => g.id === p.group), p.id).toBe(true)
      for (const field of [p.problem, p.built, p.outcome, p.learned, p.result, p.artifact.caption]) expect(field.trim().length).toBeGreaterThan(20)
    }
  })

  it('ships every artifact image it references, at every width', () => {
    for (const p of projects) {
      const a = p.artifact
      const images = a.kind === 'image' ? [a] : a.kind === 'phones' ? a.images : []
      for (const img of images) {
        expect(img.alt.length, p.id).toBeGreaterThan(30)
        for (const w of img.widths) expect(existsSync(`public/${img.src}-${w}.webp`), `${img.src}-${w}`).toBe(true)
      }
    }
  })

  it('avoids buzzwords, emoji and claims of live profit', () => {
    const copy = allCopy().toLowerCase()
    for (const word of ['passionate', 'leverage', 'cutting-edge', 'synergy', 'seamless', 'revolutionary', 'world-class', 'game-changer']) {
      expect(copy, word).not.toContain(word)
    }
    expect(allCopy()).not.toMatch(/\p{Extended_Pictographic}/u)
    expect(copy).not.toMatch(/live trading (profit|returns)|profitable live/)
  })

  it('quotes the Isonade numbers exactly as the data file has them', () => {
    const isoText = projects.find((p) => p.id === 'isonade')!.outcome
    const model = isonade.series.find((s) => s.key === 'hawkes_hybrid_ml')!
    const naive = isonade.series.find((s) => s.key === 'naive_mm')!
    expect(isoText).toContain(`+$${model.netPnlUsd}`)
    expect(isoText).toContain(`$${Math.abs(naive.netPnlUsd).toLocaleString('en-US')}`)
  })

  it('plots P&L whose end point equals each strategy’s reported net result', () => {
    for (const s of isonade.series) {
      expect(s.points.at(-1)).toBeCloseTo(s.netPnlUsd, 2)
      expect(Math.abs(s.points[0]!)).toBeLessThan(20)
    }
    expect(isonade.source.repo).toBe('HFT-Crypto-Experiment')
    expect(isonade.source.commit).toMatch(/^[0-9a-f]{40}$/)
  })

  it('keeps the WHSDSC rankings complete and in order', () => {
    expect(whsdsc.teams).toHaveLength(32)
    whsdsc.teams.forEach((t, i) => expect(t.rank).toBe(i + 1))
    for (let i = 1; i < whsdsc.teams.length; i++) expect(whsdsc.teams[i]!.powerScore).toBeLessThanOrEqual(whsdsc.teams[i - 1]!.powerScore)
  })
})
