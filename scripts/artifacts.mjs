// Fetches the real screenshots shown on the plates from their public repositories
// and writes responsive WebP files to public/artifacts/. The Beyond Limits plate is
// a fresh capture of the foundation's own index.html, rendered offline-first.
// Needs an authenticated `gh` and Playwright's Chromium. Output is committed.
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import sharp from 'sharp'
import { chromium } from 'playwright'

const OUT = 'public/artifacts'
mkdirSync(OUT, { recursive: true })

const fetchRaw = (repo, path) =>
  execFileSync('gh', ['api', `repos/FrankieBiz/${repo}/contents/${path}`, '-H', 'Accept: application/vnd.github.raw'], {
    maxBuffer: 64 * 1024 * 1024,
  })

const sources = [
  { name: 'faultline-inspector', repo: 'Faultline', path: 'docs/assets/inspector.png', widths: [800, 1600] },
  { name: 'chessbot-review', repo: 'ChessBot', path: 'docs/images/review-move.png', widths: [720, 1440] },
  { name: 'hardset-train', repo: 'hardset', path: 'docs/release/screenshots/6.9/01-train.png', widths: [330, 660] },
  { name: 'hardset-volume', repo: 'hardset', path: 'docs/release/screenshots/6.9/02-volume.png', widths: [330, 660] },
]

async function emit(name, buffer, widths) {
  const meta = await sharp(buffer).metadata()
  for (const w of widths) {
    const file = join(OUT, `${name}-${w}.webp`)
    await sharp(buffer).resize({ width: Math.min(w, meta.width) }).webp({ quality: 82 }).toFile(file)
  }
  console.log(name, `${meta.width}x${meta.height}`)
}

for (const s of sources) await emit(s.name, fetchRaw(s.repo, s.path), s.widths)

// Beyond Limits Care Foundation: render the site's real index.html.
{
  const dir = mkdtempSync(join(tmpdir(), 'blcf-'))
  writeFileSync(join(dir, 'index.html'), fetchRaw('beyondlimitscarefoundation.org', 'index.html'))
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })
  await page.goto(`file://${join(dir, 'index.html')}`, { waitUntil: 'networkidle' }).catch(() => {})
  await page.waitForTimeout(800)
  const shot = await page.screenshot({ type: 'png' })
  await browser.close()
  await emit('blcf-site', shot, [640, 1280])
}
