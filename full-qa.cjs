const fs = require('fs');
const { chromium } = require('playwright');

const LIVE = 'https://vijayakumarchinta.github.io/Portfolio/';
const DEST = 'F:/dev/TEMP';
const SCREENS = [];

const viewports = [
  { key: 'desktop-1440x900', width: 1440, height: 900, label: 'Desktop' },
  { key: 'laptop-1366x768', width: 1366, height: 768, label: 'Laptop' },
  { key: 'mobile-390x844', width: 390, height: 844, label: 'Mobile' }
];

(async () => {
  console.log('LAUNCH');
  const browser = await chromium.launch({
    executablePath: 'C:/Users/DELL/AppData/Local/ms-playwright/chromium-1260/chrome-win64/chrome.exe',
    args: ['--enable-logging', '--v=1']
  });

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const consoleLogs = [];
  const networkEntries = [];
  const seenUrls = new Set();
  let failedRequests = 0;

  page.on('console', msg => {
    consoleLogs.push({ type: msg.type(), text: msg.text() });
  });
  page.on('requestfailed', req => {
    failedRequests++;
    networkEntries.push({ kind: 'FAILED', url: req.url(), failure: req.failure()?.errorText });
  });
  page.on('response', async r => {
    const u = r.url();
    if (!seenUrls.has(u)) {
      seenUrls.add(u);
      const st = r.status();
      const name = u.split('/Portfolio/').pop() || u;
      if (u.includes('/Portfolio/')) {
        networkEntries.push({ kind: 'RESPONSE', status: st, url: name });
      }
    }
  });

  console.log('LOAD');
  const resp = await page.goto(LIVE, { waitUntil: 'networkidle', timeout: 60000 });
  console.log('HTTP_STATUS', resp ? resp.status() : 'NO_RESPONSE');
  const html = await page.content();
  console.log('HTML_HAS_site_header', html.includes('site-header'));
  console.log('HTML_HAS_is_glass', html.includes('is-glass'));

  await page.waitForTimeout(1500);

  const desktopViewport = { width: 1440, height: 900 };
  const screenshot = async (name, vp) => {
    await page.setViewportSize(vp);
    await page.waitForTimeout(600);
    const path = `${DEST}/${name}.png`;
    await page.screenshot({ path, fullPage: false });
    console.log('SCREENSHOT', path);
  };

  console.log('DESKTOP_SCREENSHOTS');
  await screenshot('qa-desktop-full', desktopViewport);

  // Header before scroll
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await screenshot('qa-desktop-header-top', desktopViewport);

  // Scroll down enough for header to change and capture
  await page.evaluate(() => window.scrollTo(0, 1200));
  await page.waitForTimeout(600);
  await screenshot('qa-desktop-header-scrolled', desktopViewport);

  // Hero
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await screenshot('qa-desktop-hero', desktopViewport);

  // About
  await page.evaluate(() => window.scrollTo(0, 1900));
  await page.waitForTimeout(500);
  await screenshot('qa-desktop-about', desktopViewport);

  // Projects
  await page.evaluate(() => window.scrollTo(0, 3000));
  await page.waitForTimeout(500);
  await screenshot('qa-desktop-projects', desktopViewport);

  // Tech Skills
  await page.evaluate(() => window.scrollTo(0, 4100));
  await page.waitForTimeout(500);
  await screenshot('qa-desktop-skills', desktopViewport);

  // Contact
  await page.evaluate(() => window.scrollTo(0, 5200));
  await page.waitForTimeout(500);
  await screenshot('qa-desktop-contact', desktopViewport);

  // Footer
  await page.evaluate(() => window.scrollTo(0, 6200));
  await page.waitForTimeout(500);
  await screenshot('qa-desktop-footer', desktopViewport);

  // Mobile navigation menu, open
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    const btn = document.querySelector('.mobile-menu-toggle, .mobile-menu-button, header button, [aria-label*="menu"], [aria-label*="Menu"]');
    if (btn) btn.click();
  });
  await page.waitForTimeout(700);
  await screenshot('qa-mobile-nav-open', { width: 390, height: 844 });
  const menuOpen = await page.evaluate(() => {
    const open = document.querySelector('[class*="mobile"][class*="open"], [class*="menu"][class*="open"], .mobile-menu, .mobile-nav-menu, .mobile-nav');
    return !!open && getComputedStyle(open).display !== 'none';
  });
  console.log('MOBILE_MENU_VISIBLE', menuOpen);

  // Close menu
  await page.evaluate(() => {
    const btn = document.querySelector('.mobile-menu-toggle, .mobile-menu-button, header button, [aria-label*="menu"], [aria-label*="Menu"]');
    if (btn) btn.click();
  });
  await page.waitForTimeout(500);
  await screenshot('qa-mobile-nav-closed', { width: 390, height: 844 });

  // Reduced-motion check
  const reducedMotion = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  console.log('PREFERS_REDUCED_MOTION', reducedMotion);

  // Terminal commands and chapter badges count
  const terminalPanels = await page.evaluate(() => document.querySelectorAll('.terminal-panel').length);
  const sectionHeadings = await page.evaluate(() => document.querySelectorAll('main h2, main h3').length);
  console.log('TERMINAL_PANELS', terminalPanels);
  console.log('SECTION_HEADINGS', sectionHeadings);

  console.log('CONSOLE_COUNT', consoleLogs.length);
  console.log('FAILED_REQUESTS', failedRequests);
  console.log('NETWORK_ENTRIES', JSON.stringify(networkEntries, null, 1));

  // Save evidence to JSON
  const evidence = {
    liveUrl: LIVE,
    httpStatus: resp ? resp.status() : null,
    htmlContainsSiteHeader: html.includes('site-header'),
    htmlContainsIsGlass: html.includes('is-glass'),
    desktopViewport: desktopViewport,
    laptopViewport: { width: 1366, height: 768 },
    mobileViewport: { width: 390, height: 844 },
    terminalPanels,
    sectionHeadings,
    mobileMenuVisible: menuOpen,
    prefersReducedMotion: reducedMotion,
    consoleCount: consoleLogs.length,
    failedRequests,
    screenshots: [
      'qa-desktop-full.png',
      'qa-desktop-header-top.png',
      'qa-desktop-header-scrolled.png',
      'qa-desktop-hero.png',
      'qa-desktop-about.png',
      'qa-desktop-projects.png',
      'qa-desktop-skills.png',
      'qa-desktop-contact.png',
      'qa-desktop-footer.png',
      'qa-mobile-nav-open.png',
      'qa-mobile-nav-closed.png'
    ]
  };
  fs.writeFileSync(`${DEST}/qa-evidence.json`, JSON.stringify(evidence, null, 1));
  console.log('EVIDENCE_WRITTEN');

  console.log('LAPTOP_SCREENSHOTS');
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.waitForTimeout(400);
  await screenshot('qa-laptop-full', { width: 1366, height: 768 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await screenshot('qa-laptop-header-top', { width: 1366, height: 768 });
  await page.evaluate(() => window.scrollTo(0, 1200));
  await page.waitForTimeout(600);
  await screenshot('qa-laptop-header-scrolled', { width: 1366, height: 768 });

  await browser.close();
  console.log('DONE');
})().catch(e => {
  console.error('FATAL', e.message || e);
  process.exit(1);
});
