const { chromium } = require('D:/Y/birthday/site/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:8791/og.html', { waitUntil: 'networkidle', timeout: 90000 });
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    await Promise.all(Array.from(document.images).map(img => img.complete ? Promise.resolve() : new Promise(res => { img.onload = res; img.onerror = res; })));
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'D:/Y/portfolio_site/assets/og.jpg', type: 'jpeg', quality: 90 });
  await browser.close();
})();
