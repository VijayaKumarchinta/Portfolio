// Browser QA for the V10 portfolio.
//
// Serves nothing itself; point QA_URL at an already-running static server.
// Captures console errors, failed requests, and screenshots at key views.
//
// Run: node app/utils/browser-qa.cjs
const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')

const QA_URL = process.env.QA_URL || 'http://localhost:4173/'
const OUT_DIR = path.resolve(__dirname, '..', '..', 'qa-artifacts')
const SCREENSHOT_DIR = path.join(OUT_DIR, 'screenshots')
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })

const VIEWPORTS = [
  { key: 'desktop-1440x900', width: 1440, height: 900 },
  { key: 'laptop-1280x800', width: 1280, height: 800 },
  { key: 'tablet-768x1024', width: 768, height: 1024 },
  { key: 'mobile-390x844', width: 390, height: 844 },
  { key: 'small-mobile-360x800', width: 360, height: 800 },
]

const results = { consoleErrors: [], failedRequests: [], screenshots: [], overflow: [], viewportResults: [] }

function record(label) {
  console.log(`[qa] ${label}`)
}

;(async () => {
  const browser = await chromium.launch()
  try {
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } })
      const page = await context.newPage()
      const consoleErrors = []
      const failed = []
      const overflow = { before: 0, after: 0 }

      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text())
      })
      page.on('requestfailed', (req) => {
        failed.push({ url: req.url(), error: req.failure()?.errorText })
      })

      const response = await page.goto(QA_URL, { waitUntil: 'networkidle', timeout: 60000 })
      await page.waitForTimeout(2500)

      const title = await page.title()
      const canvas = await page.locator('canvas').count()
      const h1 = await page.locator('h1').first().textContent().catch(() => null)

      const { scrollWidth, innerWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }))
      overflow.after = scrollWidth
      const hasOverflow = overflow.after > innerWidth + 1

      const shot = path.join(SCREENSHOT_DIR, `${vp.key}.png`)
      await page.screenshot({ path: shot, fullPage: false })

      results.viewportResults.push({
        viewport: vp.key,
        http: response?.status(),
        title,
        canvases: canvas,
        h1: h1 ? h1.slice(0, 80) : null,
        hasOverflow,
        consoleErrors: consoleErrors.length,
        failedRequests: failed.length,
      })

      results.consoleErrors.push(...consoleErrors)
      results.failedRequests.push(...failed)
      results.screenshots.push(shot)

      record(`${vp.key}: HTTP ${response?.status()} title="${title.slice(0, 50)}" canvases=${canvas} overflow=${hasOverflow} consoleErrors=${consoleErrors.length} failedReqs=${failed.length}`)

      await context.close()
    }

    // A doorway-focused shot at desktop size.
    {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
      const page = await context.newPage()
      await page.goto(QA_URL, { waitUntil: 'networkidle', timeout: 60000 })
      await page.waitForTimeout(2500)
      const shot = path.join(SCREENSHOT_DIR, 'desktop-1440x900-full.png')
      await page.screenshot({ path: shot, fullPage: true })
      results.screenshots.push(shot)
      await context.close()
    }

    console.log('\n=== SUMMARY ===')
    console.log('VIEWPORTS:')
    for (const r of results.viewportResults) console.log(`  ${r.viewport} HTTP=${r.http} canvas=${r.canvases} h1=${r.h1 ? 'yes' : 'no'} overflow=${r.hasOverflow} consoleErrors=${r.consoleErrors} failedReqs=${r.failedRequests}`)
    console.log(`\nSCREENSHOTS (${results.screenshots.length}):`)
    for (const s of results.screenshots) console.log(`  ${s}`)
    console.log(`\nCONSOLE ERRORS: ${results.consoleErrors.length}`)
    for (const e of results.consoleErrors.slice(0, 10)) console.log(`  - ${e.slice(0, 200)}`)
    console.log(`FAILED REQUESTS: ${results.failedRequests.length}`)
    for (const f of results.failedRequests.slice(0, 10)) console.log(`  - ${f.url} (${f.error})`)

    const clean = results.viewportResults.every((r) => r.http === 200 && r.canvases > 0 && !r.hasOverflow && r.consoleErrors === 0 && r.failedRequests === 0)
    console.log(`\nBROWSER QA: ${clean ? 'PASS' : 'FAIL'}`)
    fs.writeFileSync(path.join(OUT_DIR, 'qa-report.json'), JSON.stringify(results, null, 2))
    process.exit(clean ? 0 : 1)
  } finally {
    await browser.close()
  }
})().catch((err) => {
  console.error('QA EXECUTION FAILURE:', err.message || err)
  process.exit(2)
})
