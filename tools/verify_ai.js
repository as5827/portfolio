const { chromium } = require('D:/Y/birthday/site/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:8791/index.html', { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(2400);
  for (let i = 0; i < 4; i++) {
    await page.evaluate(i => {
      const s = document.querySelectorAll('.ai-step')[i];
      const r = s.getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + r.top + r.height / 2 - innerHeight / 2, behavior: 'instant' });
    }, i);
    await page.waitForTimeout(500);
    console.log('scene', i + 1, await page.evaluate(() => ({
      idx: document.getElementById('aiIndex').textContent,
      cap: document.getElementById('aiCaption').textContent,
      active: document.querySelector('.ai-shot.is-active').dataset.scene,
      step: document.querySelector('.ai-step.is-active').dataset.scene,
      stickyTop: Math.round(document.querySelector('.ai-sticky').getBoundingClientRect().top)
    })));
  }
  await page.evaluate(() => {
    const card = document.querySelector('.project[data-project="ycyw"]');
    window.scrollTo({ top: card.getBoundingClientRect().top + window.scrollY - 200, behavior: 'instant' });
  });
  await page.waitForTimeout(400);
  const hit = await page.evaluate(() => {
    const a = document.querySelector('.project[data-project="ycyw"] .project-gh');
    const r = a.getBoundingClientRect();
    const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { top: el && el.tagName, link: el && el.closest('a') && el.closest('a').getAttribute('href'), rect: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } };
  });
  console.log('github hit', JSON.stringify(hit));
  await browser.close();
})();
