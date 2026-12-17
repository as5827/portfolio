const { chromium } = require('D:/Y/birthday/site/node_modules/playwright');
const fs = require('fs');
const OUT = 'D:/Y/portfolio_site/_shots';
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const errors = [];
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto('http://127.0.0.1:8791/index.html', { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(2500);
  console.log('TITLE', await page.title());
  console.log('BODY', await page.evaluate(() => document.body.className));
  console.log('IMAGES', await page.evaluate(() => {
    const imgs = [...document.images];
    return { total: imgs.length, broken: imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src')) };
  }));
  console.log('OVERFLOW', await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, sh: document.documentElement.scrollHeight })));
  await page.screenshot({ path: `${OUT}/desktop-hero.png` });

  const sections = ['about', 'content', 'ai-collab', 'projects', 'fit', 'portfolio', 'contact'];
  for (const id of sections) {
    await page.evaluate(id => { const el = document.getElementById(id); window.scrollTo(0, el.offsetTop - 76); }, id);
    await page.waitForTimeout(850);
    await page.screenshot({ path: `${OUT}/desktop-${id}.png` });
  }

  // scrollytelling scenes
  for (let i = 0; i < 4; i++) {
    await page.evaluate(i => {
      const step = document.querySelectorAll('.ai-step')[i];
      const top = step.getBoundingClientRect().top + window.pageYOffset;
      window.scrollTo(0, top + step.offsetHeight / 2 - window.innerHeight * 0.5);
    }, i);
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${OUT}/desktop-ai-scene-${i + 1}.png` });
  }

  // modal
  await page.evaluate(() => { const el = document.getElementById('projects'); window.scrollTo(0, el.offsetTop - 76); });
  await page.waitForTimeout(600);
  await page.click('[data-open="ycyw"]');
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/desktop-modal-ycyw.png` });
  const modalState = await page.evaluate(() => ({ open: document.getElementById('projectDialog').open, title: document.getElementById('pdTitle').textContent, imgs: [...document.querySelectorAll('#projectDialog img')].map(i => ({ src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0 })) }));
  console.log('MODAL', JSON.stringify(modalState));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);

  // lightbox
  await page.evaluate(() => { const el = document.getElementById('content'); window.scrollTo(0, el.offsetTop + 700); });
  await page.waitForTimeout(700);
  const frame = page.locator('.frame img').first();
  if (await frame.count()) {
    await frame.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/desktop-lightbox.png` });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
  }

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/desktop-full.png`, fullPage: true });

  // mobile
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  m.on('pageerror', e => errors.push('mobile pageerror: ' + e.message));
  m.on('console', msg => { if (msg.type() === 'error') errors.push('mobile console: ' + msg.text()); });
  await m.goto('http://127.0.0.1:8791/index.html', { waitUntil: 'networkidle', timeout: 90000 });
  await m.waitForTimeout(2500);
  console.log('MOBILE', await m.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, sh: document.documentElement.scrollHeight })));
  await m.screenshot({ path: `${OUT}/mobile-hero.png` });
  for (const id of ['about', 'content', 'ai-collab', 'projects', 'portfolio', 'contact']) {
    await m.evaluate(id => { const el = document.getElementById(id); window.scrollTo(0, el.offsetTop - 62); }, id);
    await m.waitForTimeout(800);
    await m.screenshot({ path: `${OUT}/mobile-${id}.png` });
  }
  // mobile menu
  await m.evaluate(() => window.scrollTo(0, 0));
  await m.waitForTimeout(300);
  await m.click('#menuToggle');
  await m.waitForTimeout(500);
  await m.screenshot({ path: `${OUT}/mobile-menu.png` });
  // mobile modal
  await m.click('#menuToggle');
  await m.waitForTimeout(300);
  await m.evaluate(() => { const el = document.getElementById('projects'); window.scrollTo(0, el.offsetTop - 62); });
  await m.waitForTimeout(500);
  await m.click('[data-open="dika"]');
  await m.waitForTimeout(700);
  await m.screenshot({ path: `${OUT}/mobile-modal.png` });
  await m.keyboard.press('Escape');

  console.log('ERRORS', JSON.stringify(errors, null, 2));
  await browser.close();
})();
