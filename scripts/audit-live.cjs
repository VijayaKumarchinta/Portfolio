const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const OUT = path.resolve('scripts', '.audit');
fs.mkdirSync(OUT, { recursive: true });

const LIVE = 'https://vijayakumarchinta.github.io/Portfolio/';
const CB = 'cb=' + Date.now();

const SCREENSHOT_FULL = { fullPage: false };

async function shot(page, name, viewport) {
  if (viewport) await page.viewportSize({ width: viewport[0], height: viewport[1] });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, name), ...SCREENSHOT_FULL });
  return name;
}

async function main() {
  const browser = await chromium.launch({
    headless: false,
    args: [
      '--window-size=1500,1000',
      '--disable-features=CalculateNativeWinOcclusion',
      '--no-first-run',
      '--disable-breakpad',
    ],
  });
  const ctx = await browser.newContext({ viewport: { width: 1500, height: 1000 } });
  const page = await ctx.newPage();

  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));

  await page.goto(LIVE + '?' + CB, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForSelector('canvas', { timeout: 15000 }).catch(() => null);
  await page.waitForTimeout(2500);

  const title = await page.title().catch(() => '');
  const h1 = await page.$eval('h1', (el) => el.textContent.trim()).catch(() => '');
  const h2h3 = await page.$$eval('h2, h3', (els) => els.map((e) => e.textContent.trim()).filter(Boolean)).catch(() => []);
  const navLinks = await page.$$eval('nav a, header a', (els) => els.map((e) => e.textContent.trim() + ' :: ' + (e.getAttribute('href') || ''))).catch(() => []);
  const dialogue = await page.$eval('.jay-dialogue', (el) => el.innerText).catch(() => 'NO_JAY_DIALOGUE');
  const html = await page.content().catch(() => '');
  const glbMatch = html.match(/\/_nuxt\/jay[^\s\"'<>]*\.glb/);
  const jsMatches = html.match(/"(_nuxt\/[A-Za-z0-9_.-]+\.js)"/g);

  await shot(page, 'initial-1500.png', [1500, 1000]);

  // Scroll through the journey and capture at chapter-ish positions.
  const max = await page.$eval('body', (b) => Math.max(1, b.scrollHeight - window.innerHeight));
  const positions = [
    [0, 'scrolled-top-1500.png'],
    [Math.round(max * 0.30), 'scrolled-30-1500.png'],
    [Math.round(max * 0.70), 'scrolled-70-1500.png'],
    [max, 'scrolled-bottom-1500.png'],
  ];
  for (const [y, name] of positions) {
    await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'auto' }), y);
    await page.waitForTimeout(1600);
    await shot(page, name, [1500, 1000]);
    // read dialogue at this position
    const d = await page.$eval('.jay-dialogue', (el) => el.innerText).catch(() => 'NO_DIALOGUE');
    errors.push('DIALOGUE@' + name + ': ' + d.slice(0, 300));
  }

  // Mobile width
  await shot(page, 'initial-390.png', [390, 900]);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'auto' }));
  await page.waitForTimeout(1200);
  await shot(page, 'mobile-bottom-390.png', [390, 900]);

  // Reduced motion
  await page.viewportSize({ width: 1500, height: 1000 });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'auto' }));
  await page.waitForTimeout(800);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await shot(page, 'reducedmotion-1500.png', [1500, 1000]);
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'auto' }));

  const bodySnippet = await page.$eval('body', (el) => el.innerText).catch(() => '').then((t) => t.slice(0, 6000));

  fs.writeFileSync(path.join(OUT, 'manifest.txt'), [
    'title: ' + title,
    'h1: ' + h1,
    'h2/h3: ' + h2h3.join(' | '),
    'navLinks: ' + navLinks.join(' ; '),
    'dialogue@top: ' + dialogue,
    'glbMatch: ' + (glbMatch ? glbMatch[0] : 'NONE'),
    'jsAssets: ' + (jsMatches ? jsMatches.join(' ; ') : 'NONE'),
    '--- body snippet ---',
    bodySnippet,
    '--- console errors ---',
    errors.join('\n'),
  ].join('\n'), 'utf8');
  fs.writeFileSync(path.join(OUT, 'console-errors.txt'), errors.join('\n'), 'utf8');

  await browser.close();
  console.log('AUDIT_DONE');
  console.log('title:', title);
  console.log('h1:', h1);
  console.log('navLinks:', navLinks.join(' ; '));
  console.log('glbMatch:', glbMatch ? glbMatch[0] : 'NONE');
  console.log('errors:', errors.length);
}

main().catch((e) => { console.error(e); fs.writeFileSync(path.join(OUT, 'audit-error.txt'), e.stack || e.message, 'utf8'); process.exit(1); });
