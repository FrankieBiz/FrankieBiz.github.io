// Visual and accessibility pass over the production build.
// Serves dist/ with `vite preview`, captures screenshots at phone, tablet and
// desktop widths (plus a plate view and a reduced-motion pass), runs axe-core on
// each, and checks the keyboard plate turning. Writes to qa-shots/ (gitignored).
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'

const PORT = 4179
const BASE = `http://127.0.0.1:${PORT}/`
const OUT = 'qa-shots'
mkdirSync(OUT, { recursive: true })

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], {
  stdio: ['ignore', 'pipe', 'inherit'],
})
await new Promise((resolve, reject) => {
  const t = setTimeout(() => reject(new Error('preview did not start')), 20000)
  server.stdout.on('data', (b) => {
    if (String(b).includes(String(PORT))) {
      clearTimeout(t)
      resolve()
    }
  })
})

const results = { axe: {}, checks: [] }
const check = (name, ok, detail = '') => {
  results.checks.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` (${detail})` : ''}`)
}

const browser = await chromium.launch()
try {
  for (const [label, width, height] of [
    ['390', 390, 844],
    ['768', 768, 1024],
    ['1440', 1440, 900],
  ]) {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: width < 800 ? 2 : 1 })
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(String(e)))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    await page.goto(BASE, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: `${OUT}/${label}-first-view.png` })
    // Scroll through so lazy images load and the chart wipe runs before the full capture.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo({ top: y, behavior: 'instant' })
        await new Promise((r) => setTimeout(r, 60))
      }
      window.scrollTo({ top: 0, behavior: 'instant' })
    })
    await page.waitForTimeout(400)
    await page.screenshot({ path: `${OUT}/${label}-full.png`, fullPage: true })
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    check(`${label}: no horizontal overflow`, overflow <= 0, `${overflow}px`)
    check(`${label}: no console errors`, errors.length === 0, errors.join(' | '))
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
    results.axe[label] = axe.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help, targets: v.nodes.slice(0, 3).map((n) => n.target.join(' ')) }))
    check(`${label}: axe violations`, axe.violations.length === 0, axe.violations.map((v) => `${v.id}×${v.nodes.length}`).join(', '))
    await ctx.close()
  }

  // Plate view, reached from the index, then turned with the keyboard.
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    await page.goto(BASE, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    await page.click('.ix a[href="#isonade"]')
    await page.waitForTimeout(900)
    await page.screenshot({ path: `${OUT}/1440-plate-isonade.png` })
    // Hover the chart to show the scrubber.
    const box = await page.locator('.chart-isonade svg.chart-wide').boundingBox()
    await page.mouse.move(box.x + box.width * 0.45, box.y + box.height * 0.5)
    await page.waitForTimeout(100)
    const readout = await page.locator('.scrub-readout').textContent()
    check('chart scrubber reads real values', /Hour \d+\..*Naive market maker −?\$/.test(readout ?? ''), readout?.slice(0, 80))
    await page.locator('.plate#isonade').scrollIntoViewIfNeeded()
    await page.screenshot({ path: `${OUT}/1440-plate-isonade-chart.png`, clip: { x: 0, y: Math.max(0, box.y - 40), width: 1440, height: Math.min(900, box.height + 140) } })
    await page.mouse.move(10, 10)
    await page.locator('body').click({ position: { x: 5, y: 5 } })
    await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(900)
    const hash = await page.evaluate(() => location.hash)
    const folio = await page.locator('.folio-cur').textContent()
    check('ArrowRight turns to the next plate', hash === '#chessbot' && folio === 'III', `${hash} folio ${folio}`)
    await page.screenshot({ path: `${OUT}/1440-plate-chessbot.png` })
    await page.goto(`${BASE}#faultline`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(500)
    await page.screenshot({ path: `${OUT}/1440-plate-faultline.png` })
    await page.goto(`${BASE}#hardset`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(500)
    await page.screenshot({ path: `${OUT}/1440-plate-hardset.png` })
    // Filter the index.
    await page.goto(BASE, { waitUntil: 'networkidle' })
    await page.click('.filter[data-filter="quant"]')
    const visibleRows = await page.locator('.ix tbody tr:visible').count()
    check('filter shows only market research', visibleRows === 3, `${visibleRows} rows`)
    await page.locator('#index').scrollIntoViewIfNeeded()
    await page.screenshot({ path: `${OUT}/1440-index-filtered.png` })
    // Keyboard focus is visible on the first link after the skip link.
    await page.goto(BASE, { waitUntil: 'networkidle' })
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle)
    check('focus ring visible on keyboard focus', outline === 'solid', outline)
    await page.screenshot({ path: `${OUT}/1440-focus.png` })
    await page.close()
  }

  // Phone plate view.
  {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
    await page.goto(`${BASE}#isonade`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(700)
    await page.screenshot({ path: `${OUT}/390-plate-isonade.png` })
    await page.close()
  }

  // Reduced motion: no wipe, folio appears without movement, page still complete.
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto(`${BASE}#isonade`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(300)
    const armed = await page.locator('.chart-isonade.wipe-armed').count()
    const smooth = await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)
    check('reduced motion: chart wipe disabled', armed === 0)
    check('reduced motion: no smooth scrolling', smooth === 'auto', smooth)
    await page.screenshot({ path: `${OUT}/1440-reduced-motion-isonade.png` })
    await ctx.close()
  }

  // No JavaScript: content is all there.
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false })
    const page = await ctx.newPage()
    await page.goto(BASE, { waitUntil: 'networkidle' })
    const plates = await page.locator('article.plate').count()
    check('no-JS: all plates present', plates === 10, `${plates}`)
    await ctx.close()
  }
} finally {
  await browser.close()
  server.kill()
}

writeFileSync(`${OUT}/report.json`, JSON.stringify(results, null, 2))
const failed = results.checks.filter((c) => !c.ok)
console.log(`\n${results.checks.length - failed.length}/${results.checks.length} checks passed`)
process.exitCode = failed.length ? 1 : 0
