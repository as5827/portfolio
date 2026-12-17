const { chromium } = require('D:/Y/birthday/site/node_modules/playwright');
const BASE = 'http://127.0.0.1:8791/index.html';
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  const errors = [];
  const failed = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`); });
  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(2600);
  console.log('font loaded:', await page.evaluate(() => document.fonts.check('900 56px ZCSerif')));
  console.log('viewport:', await page.evaluate(() => ({ w: innerWidth, sw: document.documentElement.scrollWidth })));

  // scroll through all sections to trigger lazy images
  const ids = ['about', 'content', 'ai-collab', 'projects', 'fit', 'portfolio', 'contact'];
  for (const id of ids) {
    await page.evaluate(id => { const el = document.getElementById(id); window.scrollTo(0, el.offsetTop - 80); }, id);
    await page.waitForTimeout(700);
  }
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(900);
  console.log('broken images after scroll:', await page.evaluate(() => [...document.images].filter(i => i.getAttribute('src') && (!i.complete || i.naturalWidth === 0)).map(i => i.getAttribute('src'))));

  // AI scenes
  for (let i = 0; i < 4; i++) {
    await page.evaluate(i => { const s = document.querySelectorAll('.ai-step')[i]; const r = s.getBoundingClientRect(); window.scrollTo({ top: window.scrollY + r.top + r.height / 2 - innerHeight / 2, behavior: 'instant' }); }, i);
    await page.waitForTimeout(650);
    console.log('ai scene', i + 1, await page.evaluate(() => ({ idx: document.getElementById('aiIndex').textContent, cap: document.getElementById('aiCaption').textContent, active: document.querySelector('.ai-shot.is-active').dataset.scene, step: document.querySelector('.ai-step.is-active').dataset.scene })));
  }

  // each project modal + thumbs
  for (const id of ['ycyw', 'dika', 'douyin', 'mirror']) {
    await page.evaluate(() => window.scrollTo(0, document.getElementById('projects').offsetTop - 80));
    await page.waitForTimeout(400);
    await page.click(`[data-open="${id}"]`);
    await page.waitForTimeout(700);
    const info = await page.evaluate(() => ({ open: document.getElementById('projectDialog').open, title: document.getElementById('pdTitle').textContent, thumbs: document.querySelectorAll('.pd-thumb').length, mainOk: (() => { const i = document.getElementById('pdImage'); return i.complete && i.naturalWidth > 0; })() }));
    console.log('modal', id, JSON.stringify(info));
    const thumbCount = await page.locator('.pd-thumb').count();
    for (let i = 0; i < thumbCount; i++) {
      await page.locator('.pd-thumb').nth(i).click();
      await page.waitForTimeout(350);
      const ok = await page.evaluate(() => { const i = document.getElementById('pdImage'); return i.complete && i.naturalWidth > 0; });
      if (!ok) console.log('  modal image failed', id, i);
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
    const closed = await page.evaluate(() => document.getElementById('projectDialog').open);
    if (closed) console.log('  modal did not close', id);
  }

  // github link clickable (stacking)
  await page.evaluate(() => { const card = document.querySelector('.project[data-project="ycyw"]'); window.scrollTo({ top: card.getBoundingClientRect().top + window.scrollY - 200, behavior: 'instant' }); });
  await page.waitForTimeout(400);
  const topEl = await page.evaluate(() => {
    const a = document.querySelector('.project[data-project="ycyw"] .project-gh');
    const r = a.getBoundingClientRect();
    const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { tag: el && el.tagName, href: el && el.closest('a') && el.closest('a').getAttribute('href') };
  });
  console.log('github link hit:', JSON.stringify(topEl));

  // widths
  for (const w of [360, 390, 768, 1024, 1280, 1440]) {
    const p = await browser.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 });
    await p.goto(BASE, { waitUntil: 'networkidle', timeout: 90000 });
    await p.waitForTimeout(1800);
    console.log('width', w, await p.evaluate(() => ({ iw: innerWidth, sw: document.documentElement.scrollWidth })));
    await p.close();
  }

  // mobile interactions
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await m.goto(BASE, { waitUntil: 'networkidle', timeout: 90000 });
  await m.waitForTimeout(2200);
  await m.click('#menuToggle');
  await m.waitForTimeout(400);
  console.log('mobile menu open:', await m.getAttribute('#menuToggle', 'aria-expanded'), await m.evaluate(() => document.getElementById('mobileMenu').classList.contains('open')));
  await m.click('#menuToggle');
  await m.waitForTimeout(400);
  console.log('mobile menu closed:', await m.getAttribute('#menuToggle', 'aria-expanded'));
  await m.evaluate(() => { const el = document.getElementById('projects'); window.scrollTo(0, el.offsetTop - 62); });
  await m.waitForTimeout(500);
  await m.click('[data-open="dika"]');
  await m.waitForTimeout(700);
  await m.screenshot({ path: 'D:/Y/portfolio_site/_shots/mobile-modal-2.png' });
  console.log('mobile modal:', await m.evaluate(() => ({ open: document.getElementById('projectDialog').open, h: document.getElementById('projectDialog').getBoundingClientRect().height, infoTop: document.getElementById('pdKicker').getBoundingClientRect().top, mediaBottom: document.querySelector('.pd-media').getBoundingClientRect().bottom })));
  await m.keyboard.press('Escape');

  console.log('page errors:', JSON.stringify(errors));
  console.log('http failures:', JSON.stringify(failed));
  await browser.close();
})();
