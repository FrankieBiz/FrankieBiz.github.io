// Pulls the real data behind the site's charts from the public repositories and
// writes small, committed JSON files with provenance (repo, commit, path).
// Needs an authenticated `gh`. Run with `npm run data`; the output is committed so
// the build never touches the network.
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
const headSha = (repo) => gh('api', `repos/FrankieBiz/${repo}/commits/HEAD`, '--jq', '.sha').trim()
const raw = (repo, ref, path) =>
  gh('api', `repos/FrankieBiz/${repo}/contents/${path}?ref=${ref}`, '-H', 'Accept: application/vnd.github.raw')

const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d

// Isonade (HFT-Crypto-Experiment): sealed out-of-sample ETHUSDC equity curves.
{
  const repo = 'HFT-Crypto-Experiment'
  const path = 'proofs/results/ethusdc_results.json'
  const sha = headSha(repo)
  const d = JSON.parse(raw(repo, sha, path))
  const keep = {
    hawkes_hybrid_ml: 'Model strategy (V4)',
    hawkes_hybrid_parametric: 'Same rules, no model',
    ofi_taker: 'Order-flow taker',
    naive_mm: 'Naive market maker',
  }
  const series = Object.entries(keep).map(([key, label]) => {
    const r = d.oos_ablation[key]
    const curve = r.equity_curve_usd
    // equity_curve_usd is account equity; the study starts each strategy with the
    // same capital (net P&L / return %). Plot P&L so the end point equals net_pnl_usd.
    const capital = Math.round((r.net_pnl_usd / r.return_pct) * 100)
    const step = Math.ceil(curve.length / 360)
    const points = []
    for (let i = 0; i < curve.length; i += step) points.push(round(curve[i] - capital))
    points.push(round(curve[curve.length - 1] - capital))
    return {
      key,
      label,
      netPnlUsd: round(r.net_pnl_usd),
      fills: r.fills_total,
      maxDrawdownUsd: round(r.max_drawdown_usd),
      startingCapitalUsd: capital,
      sourceLength: curve.length,
      points,
    }
  })
  const out = {
    source: { repo, commit: sha, path },
    pair: d.target_symbol,
    testDays: d.test_days,
    hours: d.oos_ablation.naive_mm.hours,
    series,
  }
  writeFileSync('src/data/isonade-ethusdc.json', JSON.stringify(out, null, 1) + '\n')
  console.log('isonade', sha.slice(0, 7), series.map((s) => `${s.key}=${s.netPnlUsd}`).join(' '))
}

// WHSDSC 2026: the submitted power rankings.
{
  const repo = 'WHSDSC_2026'
  const path = 'power_rankings.csv'
  const sha = headSha(repo)
  const [header, ...rows] = raw(repo, sha, path).trim().split('\n')
  const cols = header.split(',')
  const teams = rows.map((line) => {
    const v = line.split(',')
    const get = (name) => v[cols.indexOf(name)]
    return { rank: Number(get('rank')), team: get('Team'), powerScore: round(Number(get('PowerScore')), 4), elo: Math.round(Number(get('ELO'))) }
  })
  const out = { source: { repo, commit: sha, path }, teams }
  writeFileSync('src/data/whsdsc-power.json', JSON.stringify(out, null, 1) + '\n')
  console.log('whsdsc', sha.slice(0, 7), teams.length, 'teams')
}
