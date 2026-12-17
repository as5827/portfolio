const { chromium } = require('D:/Y/birthday/site/node_modules/playwright');
const fs = require('fs');
const ROOT = 'D:/Y/portfolio_site';

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 900, height: 1300 }, deviceScaleFactor: 1.25 });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto('http://127.0.0.1:8791/print.html', { waitUntil: 'networkidle', timeout: 90000 });
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    await Promise.all(Array.from(document.images).map(img => img.complete ? Promise.resolve() : new Promise(res => { img.onload = res; img.onerror = res; })));
  });
  await page.waitForTimeout(600);

  const pages = await page.locator('.page').count();
  console.log('pages', pages);
  for (let i = 0; i < pages; i++) {
    const el = page.locator('.page').nth(i);
    const box = await el.boundingBox();
    console.log('page', i + 1, box && { w: Math.round(box.width), h: Math.round(box.height) });
    await el.screenshot({ path: `${ROOT}/assets/page-${i + 1}.png` });
  }

  await page.pdf({
    path: `${ROOT}/assets/portfolio.pdf`,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: '0', right: '0', bottom: '0', left: '0' }
  });
  console.log('errors', JSON.stringify(errors));
  await browser.close();
})();
