// Visual and accessibility pass over the production build.
// Serves dist/ with `vite preview`, captures screenshots at phone, tablet and
// desktop widths (plus plate views, an expanded entry, the enlarged image, a
// reduced-motion pass and a no-JS pass), runs axe-core on each width, and checks
// keyboard and layout behaviour. Writes to qa-shots/ (gitignored).
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'

const PORT = 4179
const BASE = `http://127.0.0.1:${PORT}/`
const OUT = process.env.QA_OUT ?? 'qa-shots'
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
const settle = (page) => page.evaluate(() => document.fonts.ready)
// The Hardset screens load lazily once their preview is shown.
const screensLoaded = (page) => page.waitForFunction(() => [...document.querySelectorAll('#preview-hardset .screens img')]
  .every((img) => img.complete && img.naturalWidth > 0), null, { timeout: 5000 }).catch(() => {})
const scrollThrough = (page) =>
  page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo({ top: y, behavior: 'instant' })
      await new Promise((r) => setTimeout(r, 50))
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
  })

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
    await settle(page)
    await page.screenshot({ path: `${OUT}/${label}-first-view.png` })
    const lastStart = await page.locator('.start li').last().boundingBox()
    check(`${label}: three featured projects inside the first screen`, lastStart && lastStart.y + lastStart.height <= height, `bottom ${Math.round(lastStart.y + lastStart.height)} of ${height}`)
    await scrollThrough(page)
    await page.waitForTimeout(300)
    await page.screenshot({ path: `${OUT}/${label}-full.png`, fullPage: true })
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    check(`${label}: no horizontal overflow`, overflow <= 0, `${overflow}px`)
    check(`${label}: no console errors`, errors.length === 0, errors.join(' | '))
    const firstPlate = await page.evaluate(() => Math.round(document.querySelector('#hardset').getBoundingClientRect().top + scrollY))
    const pageLen = await page.evaluate(() => document.body.scrollHeight)
    check(`${label}: first plate starts at ${firstPlate}px; page is ${pageLen}px`, true)
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
    results.axe[label] = axe.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help, targets: v.nodes.slice(0, 3).map((n) => n.target.join(' ')) }))
    check(`${label}: axe violations`, axe.violations.length === 0, axe.violations.map((v) => `${v.id}×${v.nodes.length}`).join(', '))

    // Every entry open, then axe again so hidden content is checked too.
    await page.evaluate(() => document.querySelectorAll('details.entry').forEach((d) => (d.open = true)))
    await page.waitForTimeout(200)
    const axeOpen = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
    results.axe[`${label}-entries-open`] = axeOpen.violations.map((v) => ({ id: v.id, nodes: v.nodes.length, targets: v.nodes.slice(0, 3).map((n) => n.target.join(' ')) }))
    check(`${label}: axe violations with entries open`, axeOpen.violations.length === 0, axeOpen.violations.map((v) => `${v.id}×${v.nodes.length}`).join(', '))

    // Standings: names must not run into the bars.
    const collisions = await page.evaluate(() => {
      const bad = []
      for (const row of document.querySelectorAll('.board tbody tr')) {
        const th = row.querySelector('th')
        const bar = row.querySelector('.bar')
        const range = document.createRange()
        range.selectNodeContents(th)
        const text = range.getBoundingClientRect()
        const b = bar.getBoundingClientRect()
        if (th.scrollWidth > th.clientWidth + 1 || text.right > b.left + 0.5) bad.push(th.textContent)
      }
      return bad
    })
    check(`${label}: standings names clear of bars`, collisions.length === 0, collisions.join(', '))
    if (label === '390') {
      await page.locator('#whsdsc .boards').scrollIntoViewIfNeeded()
      await page.locator('#whsdsc .boards').screenshot({ path: `${OUT}/390-standings.png` })
    }
    await ctx.close()
  }

  // Plate views, navigation and controls at desktop width.
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    const page = await ctx.newPage()
    await page.goto(BASE, { waitUntil: 'networkidle' })
    await settle(page)
    check('ChessBot opens on the full board', await page.locator('#opera:not(.detail) .cover img').isVisible() &&
      await page.locator('[aria-controls="preview-chessbot"][aria-pressed=true]').isVisible())
    await page.locator('.inspect').press('Enter')
    check('keyboard reveals the recorded move card', await page.locator('#opera.detail').isVisible())
    await page.locator('.inspect').press('Space')
    check('full board restored', await page.locator('#opera.detail').count() === 0)
    const preview = (id) => page.locator(`[aria-controls="preview-${id}"]`)
    await preview('faultline').press('Enter')
    const shop = page.locator('.shop')
    const receipt = shop.locator('.receipt')
    const patch = shop.locator('.patch:visible')
    check('missing coupon exposes the seeded checkout crash', (await receipt.innerText()).includes('HTTP 500') &&
      (await patch.innerText()).includes('TypeError'))
    await shop.locator('.coupon').click()
    check('valid coupon works on the original', await receipt.locator('[data-actual]').innerText() === '$18.00')
    await shop.getByRole('button', { name: 'Quick patch' }).press('Space')
    check('HTTP 201 still fails the coupon total', (await receipt.innerText()).includes('HTTP 201 · Wrong total') &&
      await receipt.locator('[data-actual]').innerText() === '$19.99' && await receipt.locator('[data-expected]').innerText() === '$18.00' &&
      (await patch.locator('.failed').innerText()).includes('TENOFF'))
    await shop.getByRole('button', { name: 'Fix' }).click()
    check('recorded fix preserves the discount', (await patch.innerText()).includes('get(coupon_code, 0)') && await patch.locator('ins').innerText() === ', 0' &&
      await receipt.locator('[data-actual]').innerText() === '$18.00' && await patch.locator('.failed').count() === 0)
    await shop.locator('.coupon').click()
    check('recorded fix prices the missing coupon too', await receipt.locator('[data-actual]').innerText() === '$19.99')
    await shop.locator('.reset').click()

    await preview('hardset').press('Enter')
    const screens = page.locator('#preview-hardset .screens img')
    await screensLoaded(page)
    const loaded = await screens.evaluateAll((imgs) => imgs.map((img) => img.complete && img.naturalWidth > 0 && img.getBoundingClientRect().width))
    check('Hardset preview mounts both release screens', loaded.length === 2 && loaded.every((w) => w >= 180), loaded.join(', '))
    await page.screenshot({ path: `${OUT}/1440-preview-hardset.png` })
    await preview('chessbot').click()
    await page.locator('.inspect').click()
    await preview('hardset').click()
    check('switching previews shows one at a time', await page.locator('.preview:visible').count() === 1 &&
      await page.locator('#preview-hardset').isVisible())
    await preview('chessbot').click()
    check('returning to ChessBot keeps its move detail', await page.locator('#opera.detail').isVisible())
    await page.locator('.inspect').click()
    await preview('faultline').click()
    for (let i = 0; i < 3; i++) {
      await shop.locator('.coupon').click()
      await shop.getByRole('button', { name: 'Quick patch' }).click()
      await shop.locator('.reset').click()
    }
    check('revisiting the reset checkout shows the original error', (await receipt.innerText()).includes('HTTP 500') &&
      await shop.getByRole('button', { name: 'Apply TENOFF' }).isVisible())
    await page.click('.start a[href="#faultline"]')
    await page.waitForTimeout(900)
    await page.screenshot({ path: `${OUT}/1440-plate-faultline.png` })
    await page.locator('#faultline .fig-diff').scrollIntoViewIfNeeded()
    await page.waitForTimeout(300)
    await page.screenshot({ path: `${OUT}/1440-faultline-diff.png` })
    const folioHits = await page.evaluate(() => {
      const f = document.querySelector('.plate-index')
      if (!f.querySelector('[href="#faultline"][aria-current]')) return 'wrong plate'
      if (f.getBoundingClientRect().top !== 0) return 'index not pinned'
      const r = f.getBoundingClientRect()
      const hits = [...document.querySelectorAll('.plate-fig > *')].filter((el) => {
        const b = el.getBoundingClientRect()
        return b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top
      })
      return hits.length ? `${hits.length} artifacts overlapped` : ''
    })
    check('index shown on a plate and clear of artifacts', folioHits === '', folioHits)

    await page.click('.plate-index a[href="#hardset"]')
    await page.waitForTimeout(700)
    await page.screenshot({ path: `${OUT}/1440-plate-hardset.png` })
    await page.mouse.move(10, 10)
    await page.evaluate(() => document.querySelector('#hardset .plate-title').scrollIntoView({ block: 'start', behavior: 'instant' }))
    await page.waitForTimeout(300)
    await page.locator('#hardset .plate-desc').click()
    const turn = async () => {
      await page.keyboard.press('ArrowRight')
      await page.waitForTimeout(900)
      return [await page.evaluate(() => location.hash), await page.locator('.plate-index [aria-current] span').textContent()]
    }
    const [hash, folio] = await turn()
    check('ArrowRight on a plate turns to the next plate', hash === '#faultline' && folio === 'II', `${hash} folio ${folio}`)
    const [hash3, folio3] = await turn()
    check('ArrowRight again reaches the third plate', hash3 === '#chessbot' && folio3 === 'III', `${hash3} folio ${folio3}`)
    await page.screenshot({ path: `${OUT}/1440-plate-chessbot.png` })

    // Click to enlarge.
    await page.locator('#chessbot a.zoom').first().click()
    await page.waitForTimeout(400)
    const dialogOpen = await page.evaluate(() => document.querySelector('.zoom-dialog').open)
    await page.screenshot({ path: `${OUT}/1440-zoom.png` })
    await page.keyboard.press('Escape')
    await page.waitForTimeout(200)
    const restored = await page.evaluate(() => document.activeElement?.classList.contains('zoom'))
    check('image enlarges in a dialog and Escape returns focus', dialogOpen && restored, `open ${dialogOpen}, focus back ${restored}`)

    // Arrow keys do nothing once no plate is on screen.
    await page.evaluate(() => document.querySelector('#about').scrollIntoView({ block: 'start', behavior: 'instant' }))
    await page.waitForTimeout(300)
    await page.locator('#about h2').first().click()
    await page.waitForTimeout(300)
    const before = await page.evaluate(() => [location.hash, Math.round(scrollY)])
    await page.keyboard.press('ArrowLeft')
    await page.waitForTimeout(700)
    const after = await page.evaluate(() => [location.hash, Math.round(scrollY)])
    check('ArrowLeft in About does nothing', before[0] === after[0] && Math.abs(before[1] - after[1]) < 5, `${before} -> ${after}`)
    await page.screenshot({ path: `${OUT}/1440-about.png` })

    // Entries: filter, expand.
    await page.goto(`${BASE}#more`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(400)
    await page.screenshot({ path: `${OUT}/1440-more-work.png` })
    await page.click('.filter[data-filter="quant"]')
    const shown = await page.locator('.entry:visible').count()
    check('filter shows only market research entries', shown === 2, `${shown} entries`)
    await page.screenshot({ path: `${OUT}/1440-more-filtered.png` })
    await page.click('.filter[data-filter="all"]')
    await page.goto(`${BASE}#kalshi-weather`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(700)
    const open = await page.evaluate(() => document.querySelector('#kalshi-weather').open)
    check('linking to an entry opens it', open)
    await page.screenshot({ path: `${OUT}/1440-entry-kalshi-weather.png` })
    await page.goto(`${BASE}#whsdsc`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(700)
    await page.screenshot({ path: `${OUT}/1440-entry-whsdsc.png` })

    await page.goto(BASE, { waitUntil: 'networkidle' })
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle)
    check('focus ring visible on keyboard focus', outline === 'solid', outline)
    await page.screenshot({ path: `${OUT}/1440-focus.png` })
    await ctx.close()
  }

  // Exercise both enhanced previews with touch and check the revealed content.
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto(BASE, { waitUntil: 'networkidle' })
    for (const id of ['faultline', 'hardset']) {
      await page.locator(`[aria-controls="preview-${id}"]`).tap()
      const panel = page.locator(`#preview-${id}`)
      const y = await page.evaluate(() => scrollY)
      if (id === 'faultline') {
        await panel.locator('.coupon').tap()
        await panel.getByRole('button', { name: 'Quick patch' }).tap()
        check('phone checkout shows the wrong price', (await panel.locator('.response').innerText()).includes('Wrong total'))
      } else {
        await screensLoaded(page)
        const widths = await panel.locator('.screens img').evaluateAll((imgs) => imgs.map((img) => Math.round(img.getBoundingClientRect().width)))
        check('phone preview shows both Hardset screens side by side', widths.length === 2 && widths.every((w) => w >= 140), widths.join(', '))
      }
      check(`phone ${id} stays in place and fits`, await page.evaluate((top) =>
        scrollY === top && document.documentElement.scrollWidth <= innerWidth, y))
      const axe = await new AxeBuilder({ page }).include(`#preview-${id}`).analyze()
      results.axe[id] = axe.violations.map((v) => v.id)
      check(`${id} preview axe violations`, !axe.violations.length, results.axe[id].join(', '))
      // Element screenshots scroll the page, so this comes after the stays-in-place check.
      if (id === 'hardset') await panel.screenshot({ path: `${OUT}/390-preview-hardset.png` })
    }
    await ctx.close()
  }

  // Phone views.
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
    const page = await ctx.newPage()
    await page.goto(`${BASE}#faultline`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(500)
    await page.locator('#faultline .fig-diff').scrollIntoViewIfNeeded()
    await page.screenshot({ path: `${OUT}/390-faultline-diff.png` })
    await page.goto(`${BASE}#hardset`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(700)
    await page.locator('#hardset .artifact-phones').scrollIntoViewIfNeeded()
    const phoneW = await page.locator('#hardset .phone img').first().evaluate((el) => Math.round(el.getBoundingClientRect().width))
    check('390: phone screenshot is readable size', phoneW >= 260, `${phoneW}px wide`)
    await page.screenshot({ path: `${OUT}/390-plate-hardset.png` })
    await ctx.close()
  }

  // Reduced motion.
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto(`${BASE}#hardset`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(300)
    const smooth = await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)
    check('reduced motion: no smooth scrolling', smooth === 'auto', smooth)
    await page.screenshot({ path: `${OUT}/1440-reduced-motion-hardset.png` })
    await ctx.close()
  }

  // No JavaScript: all work present, no inert controls.
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false })
    const page = await ctx.newPage()
    await page.goto(BASE, { waitUntil: 'networkidle' })
    const plates = await page.locator('article.plate').count()
    const entries = await page.locator('details.entry').count()
    check('no-JS: three case studies and six entries present', plates === 3 && entries === 6, `${plates} + ${entries}`)
    check('no-JS: all three case links visible without inactive preview buttons',
      await page.locator('.start a:visible').count() === 3 && await page.locator('.showcase button:visible').count() === 0)
    const filtersVisible = await page.locator('.filters').isVisible()
    const folioVisible = await page.locator('.folio').isVisible()
    check('no-JS: filter bar and folio hidden', !filtersVisible && !folioVisible, `filters ${filtersVisible}, folio ${folioVisible}`)
    await page.goto(`${BASE}#more`, { waitUntil: 'networkidle' })
    await page.screenshot({ path: `${OUT}/1440-nojs-more.png` })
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
