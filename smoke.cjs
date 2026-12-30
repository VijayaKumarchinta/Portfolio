const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Users/DELL/AppData/Local/ms-playwright/chromium-1260/chrome-win64/chrome.exe',
    args: ['--enable-logging', '--v=1']
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const logs = [];
  page.on('console', msg => logs.push({ type: msg.type(), text: msg.text() }));
  page.on('requestfailed', req => logs.push({ type: 'requestfailed', url: req.url(), failure: req.failure()?.errorText }));
  const resp = await page.goto('https://vijayakumarchinta.github.io/Portfolio/', { waitUntil: 'networkidle', timeout: 60000 });
  console.log('STATUS', resp?.status());
  const html = await page.content();
  console.log('HAS_GLASS', html.includes('is-glass'));
  console.log('HAS_HEADER', html.includes('site-header'));
  const assets = [];
  const seen = new Set();
  page.on('response', async r => {
    const u = r.url();
    if (!seen.has(u)) {
      seen.add(u);
      assets.push({ url: u, status: r.status(), type: r.request()?.resourceType() });
    }
  });
  await page.waitForTimeout(2500);
  console.log('ASSETS', JSON.stringify(assets.filter(a => a.url.includes('/Portfolio/')), null, 0));
  console.log('CONSOLE', JSON.stringify(logs.slice(-20), null, 0));
  await browser.close();
})().catch(e => { console.error('ERR', e.message || e); process.exit(1); });
