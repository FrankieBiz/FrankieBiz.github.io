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
