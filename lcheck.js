const http = require('http');
const https = require('https');

function head(url) {
  return new Promise((res, rej) => {
    const mod = url.startsWith('https') ? https : http;
    mod.request(url, { method: 'HEAD', timeout: 20000, rejectUnauthorized: false }, (r) => {
      r.resume();
      let status = r.statusCode;
      if (status === 301 || status === 302) {
        const loc = r.headers.location;
        if (loc) {
          r.destroy();
          url = loc.startsWith('/') ? new URL(loc, url).href : loc;
          return head(url).then(res).catch(rej);
        }
      }
      res({ finalUrl: url, status, redirected: status === 301 || status === 302 });
    }).on('error', (e) => rej(e))
      .on('timeout', () => { r.destroy(); rej(new Error('timeout')); })
      .end();
    setTimeout(() => { r.destroy(); rej(new Error('timeout')); }, 25000);
  });
}

async function check(url, label) {
  try {
    const r = await head(url);
    console.log(`[${label}] ${r.status} ${r.finalUrl}`);
    return r;
  } catch (e) {
    console.log(`[${label}] FAIL ${e.message}`);
    return null;
  }
}

(async () => {
  await check('https://vijayakumarchinta-sales-analytics.pages.dev', 'SALES_ANALYTICS');
  await check('https://customersegme.streamlit.app/', 'CUSTOMER_SEGMENTATION');
})().catch((e) => console.error('FATAL', e));
