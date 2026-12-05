import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import isonade from '../src/data/isonade-ethusdc.json' with { type: 'json' }
import whsdsc from '../src/data/whsdsc-power.json' with { type: 'json' }
import { groups, PINS, projects, shelf } from '../src/content/projects.ts'
import { site } from '../src/content/site.ts'

const text = (p: (typeof projects)[number]) =>
  [p.result, p.descriptor, p.note ?? '', ...p.sections.flatMap((s) => [s.head, ...(s.paras ?? []), ...(s.steps ?? [])])].join(' ')
const allCopy = () => JSON.stringify({ projects, shelf, site })

describe('catalogue content', () => {
  it('features 8 to 12 projects with unique ids, three of them as full case studies', () => {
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
    for (const p of projects.filter((p) => p.isPrivate)) {
      expect(p.extraLinks ?? []).toEqual([])
      for (const e of p.evidence) expect(e.private, `${p.id}: ${e.repo}`).toBe(true)
    }
  })

  it('pins every public evidence file to a full commit', () => {
    const evidence = [...projects.flatMap((p) => p.evidence), ...site.habits.map((h) => h.evidence)]
    for (const e of evidence.filter((e) => !e.private)) expect(PINS[e.repo], e.repo).toMatch(/^[0-9a-f]{40}$/)
  })

  it('gives every project a plain-language descriptor, evidence and its own section headings', () => {
    for (const p of projects) {
      expect(p.descriptor.length, p.id).toBeGreaterThan(20)
      expect(p.descriptor.toLowerCase(), p.id).not.toContain(p.title.toLowerCase())
      expect(p.evidence.length, p.id).toBeGreaterThan(0)
      expect(p.sections.length, p.id).toBeGreaterThan(1)
      expect(groups.some((g) => g.id === p.group), p.id).toBe(true)
      for (const a of p.artifacts) expect(a.caption.length).toBeGreaterThan(20)
    }
  })

  it('drops the identical four-part rubric', () => {
    const rubric = ['The problem', 'What I built', 'What happened', 'What I learned']
    for (const p of projects) for (const s of p.sections) expect(rubric, p.id).not.toContain(s.head)
  })

  it('ships every artifact image it references, at every width', () => {
    for (const p of projects) {
      for (const a of p.artifacts) {
        const images = a.kind === 'image' ? [a] : a.kind === 'phones' ? a.images : []
        for (const img of images) {
          expect(img.alt.length, p.id).toBeGreaterThan(30)
          for (const w of img.widths) expect(existsSync(`public/${img.src}-${w}.webp`), `${img.src}-${w}`).toBe(true)
        }
      }
    }
  })

  it('avoids buzzwords, emoji, maxims flagged in review and claims of live profit', () => {
    const copy = allCopy().toLowerCase()
    for (const phrase of [
      'passionate',
      'leverage',
      'cutting-edge',
      'seamless',
      'described, not linked',
      'a clean “rejected” is a result',
      'worse than none',
      'very little left to find',
      'ceiling',
      'built to say no',
      'the right amount of engineering',
    ]) {
      expect(copy, phrase).not.toContain(phrase)
    }
    expect(allCopy()).not.toMatch(/\p{Extended_Pictographic}/u)
    expect(copy).not.toMatch(/live trading (profit|returns)|profitable live/)
  })

  it('states the Wharton result with its caveat and Frankie’s part', () => {
    const w = text(projects.find((p) => p.id === 'whsdsc')!)
    expect(w).toContain('Reported 0.683 AUC in exploratory stratified CV; independent temporal validation pending.')
    expect(w).toContain('My part')
  })

  it('says co-founded for the foundation and names the ChessBot benchmark version', () => {
    expect(text(projects.find((p) => p.id === 'beyond-limits')!)).toMatch(/co-founded/i)
    expect(text(projects.find((p) => p.id === 'chessbot')!)).toContain('v3.8.0')
  })

  it('quotes the Isonade numbers exactly as the data file has them, next to the realistic-fill table', () => {
    const iso = projects.find((p) => p.id === 'isonade')!
    const model = isonade.series.find((s) => s.key === 'hawkes_hybrid_ml')!
    const naive = isonade.series.find((s) => s.key === 'naive_mm')!
    expect(text(iso)).toContain(`+$${model.netPnlUsd}`)
    expect(text(iso)).toContain(`$${Math.abs(naive.netPnlUsd).toLocaleString('en-US')}`)
    expect(iso.artifacts.map((a) => a.kind)).toEqual(['chart', 'table'])
  })

  it('plots P&L whose end point equals each strategy’s reported net result', () => {
    for (const s of isonade.series) {
      expect(s.points.at(-1)).toBeCloseTo(s.netPnlUsd, 2)
      expect(Math.abs(s.points[0]!)).toBeLessThan(20)
    }
    expect(isonade.source.commit).toMatch(/^[0-9a-f]{40}$/)
  })

  it('keeps the WHSDSC rankings complete and in order', () => {
    expect(whsdsc.teams).toHaveLength(32)
    whsdsc.teams.forEach((t, i) => expect(t.rank).toBe(i + 1))
  })

  it('hides the résumé link while the PDF is a placeholder', () => {
    if (site.links.resume) expect(existsSync(`public/${site.links.resume}`)).toBe(true)
  })
})
