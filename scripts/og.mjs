// Renders the social preview (public/og.png, 1200×630) from the site's own type
// and palette, and the placeholder résumé (public/resume.pdf) until the real one
// replaces it. Uses Playwright's Chromium; fonts come from node_modules.
import { writeFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { chromium } from 'playwright'

const font = (pkg, file) => `file://${resolve('node_modules', pkg, 'files', file)}`
const faces = `
@font-face { font-family: Besley; src: url(${font('@fontsource-variable/besley', 'besley-latin-wght-normal.woff2')}) format('woff2'); font-weight: 400 900; }
@font-face { font-family: Besley; font-style: italic; src: url(${font('@fontsource-variable/besley', 'besley-latin-wght-italic.woff2')}) format('woff2'); font-weight: 400 900; }
@font-face { font-family: Franklin; src: url(${font('@fontsource-variable/libre-franklin', 'libre-franklin-latin-wght-normal.woff2')}) format('woff2'); font-weight: 100 900; }
`

const og = `<!doctype html><html><head><meta charset="utf-8"><style>${faces}
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: #eeede7; color: #1a1b18; font-family: Franklin; padding: 44px 64px; display: flex; flex-direction: column; }
.top { display: flex; justify-content: space-between; font-size: 20px; color: #4e4f49; padding-bottom: 12px; border-bottom: 1.5px solid #1a1b18; }
h1 { font-family: Besley; font-weight: 760; font-size: 150px; line-height: .84; letter-spacing: -.035em; margin-top: 44px; }
h1 span { display: block; }
h1 span + span { padding-left: .62em; }
.bottom { margin-top: auto; display: flex; gap: 40px; border-top: 1.5px solid #1a1b18; padding-top: 18px; }
.sub { font-family: Besley; font-style: italic; font-size: 25px; line-height: 1.3; color: #4e4f49; width: 470px; }
ol { list-style: none; padding: 0; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; flex: 1; }
li { border-top: 1px solid #bdbbb1; padding-top: 8px; }
.n { font-family: Besley; color: #2340c4; font-size: 20px; }
.t { font-family: Besley; font-weight: 650; font-size: 27px; display: block; }
</style></head><body>
<div class="top"><span>Catalogue of work</span><span>2025–2026</span></div>
<h1><span>Frankie</span><span>Bisignano</span></h1>
<div class="bottom">
<p class="sub">Market research, apps and tools, including the experiments that didn’t pan out.</p>
<ol><li><span class="n">I</span><span class="t">FaultLine</span></li><li><span class="n">II</span><span class="t">Isonade</span></li><li><span class="n">III</span><span class="t">ChessBot</span></li></ol>
</div>
</body></html>`

const resume = `<!doctype html><html><head><meta charset="utf-8"><style>${faces}
body { font-family: Franklin; color: #1a1b18; margin: 72px; }
h1 { font-family: Besley; font-weight: 760; font-size: 44px; margin: 0 0 12px; }
p { font-size: 15px; line-height: 1.5; max-width: 34em; }
</style></head><body>
<h1>Frankie Bisignano</h1>
<p><strong>Placeholder.</strong> The one-page résumé goes here. Replace <code>public/resume.pdf</code> with the real file before publishing.</p>
<p>Until then: github.com/FrankieBiz and frankabisignano@gmail.com.</p>
</body></html>`

const dir = mkdtempSync(join(tmpdir(), 'og-'))
const browser = await chromium.launch()
try {
  writeFileSync(join(dir, 'og.html'), og)
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.goto(`file://${join(dir, 'og.html')}`)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: 'public/og.png' })
  writeFileSync(join(dir, 'resume.html'), resume)
  await page.goto(`file://${join(dir, 'resume.html')}`)
  await page.evaluate(() => document.fonts.ready)
  await page.pdf({ path: 'public/resume.pdf', format: 'Letter' })
  console.log('wrote public/og.png and public/resume.pdf')
} finally {
  await browser.close()
}
