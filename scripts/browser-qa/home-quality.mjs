// Картка якості головної (аудит 2027-01-01, рішення власника «Всі пункти»; docs/HOME_AUDIT_2027-01.md).
// Міряє головну тим самим способом, що й аудит, і друкує таблицю «базова лінія → зараз», щоб покращення (чи погіршення) було видно числами.
//
//   npm ci --prefix scripts/browser-qa --ignore-scripts && BROWSER_EXECUTABLE=<шлях до chromium> node scripts/browser-qa/home-quality.mjs
//   … --json   надрукувати ще й сирі числа одним JSON (зручно вставити в docs/HOME_AUDIT_2027-01.md як нову точку)
//
// Межі, які не можна переходити, тримають Browser QA (homeQualityFlow, homeLightFlow) і tests/home-weight-budget.test.mjs; цей скрипт нічого не
// вирішує, лише показує числа. Повільний інтернет імітовано (4G: 1,6 Мбіт/с, 150 мс, процесор у 4 рази повільніший), тож числа LCP
// порівнювані між собою, а не з реальним телефоном власника.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const dist = process.env.QA_DIST ? path.resolve(process.env.QA_DIST) : path.join(root, 'dist'); // QA_DIST: інша збірка, напр. стара для базової лінії
const types = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.xml': 'application/xml'};

// Базова лінія: той самий скрипт на збірці до виправлень (main 1731cbc, `QA_DIST=<та збірка>/dist`), 2027-01-01.
// «Керувань < 44 px» рахує справжню зону дотику (бокс або невидима зона ::after). Перший замір аудиту бачив лише бокс і нарахував 12:
// шість кнопок термінів уже мали зону 44 px заввишки, а зірки Атласу були малими лише під час появи (це тримає homeQualityFlow).
export const BASELINE = {
  phone: {screens: 4.59, bytesKB: 1437, imagesKB: 676, requests: 70, lcpSlowMs: 4176, smallTargets: 1, lightBandBrightness: 0.5},
  desktop: {screens: 3.65, bytesKB: 1437, imagesKB: 676, requests: 70, smallTargets: 1}
};

function serve() {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://local');
    let file = path.normalize(path.join(dist, decodeURIComponent(url.pathname)));
    if (!file.startsWith(dist)) { res.writeHead(403).end(); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) { res.writeHead(404).end(); return; }
    res.writeHead(200, {'content-type': types[path.extname(file)] || 'application/octet-stream'});
    fs.createReadStream(file).pipe(res);
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function measure(browser, origin, {width, height, phone}) {
  const context = await browser.newContext({viewport: {width, height}, ...(phone ? {isMobile: true, hasTouch: true} : {})});
  const page = await context.newPage();
  const bytes = {total: 0, image: 0}; let requests = 0;
  page.on('response', async response => {
    if (!response.url().startsWith(origin)) return;
    requests++;
    const body = await response.body().catch(() => Buffer.alloc(0));
    bytes.total += body.length; if (response.request().resourceType() === 'image') bytes.image += body.length;
  });
  await page.goto(origin + '/index.html', {waitUntil: 'load'});
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total + height; y += 300) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(40); }
  await page.waitForTimeout(800);
  const facts = await page.evaluate(() => ({
    screens: document.documentElement.scrollHeight / innerHeight,
    overflow: document.documentElement.scrollWidth - innerWidth,
    small: [...document.querySelectorAll('a[href],button,summary,input')].filter(node => {
      const r = node.getBoundingClientRect(), s = getComputedStyle(node);
      if (!r.width || !r.height || s.visibility === 'hidden' || node.closest('[hidden],dialog:not([open])') || node.classList.contains('home-skip')) return false;
      if (s.display === 'inline' && node.closest('p,li,td,dd')) return false;
      const zone = getComputedStyle(node, '::after');
      const w = Math.max(r.width, zone.position === 'absolute' ? parseFloat(zone.width) || 0 : 0), h = Math.max(r.height, zone.position === 'absolute' ? parseFloat(zone.height) || 0 : 0);
      return w < 43.5 || h < 43.5;
    }).length
  }));
  await context.close();
  return {screens: +facts.screens.toFixed(2), overflow: facts.overflow, bytesKB: Math.round(bytes.total / 1024), imagesKB: Math.round(bytes.image / 1024), requests, smallTargets: facts.small};
}

async function slowLcp(browser, origin) {
  const runs = [];
  for (let i = 0; i < 3; i++) {
    const context = await browser.newContext({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true});
    const page = await context.newPage(), cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', {cacheDisabled: true});
    await cdp.send('Network.emulateNetworkConditions', {offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8});
    await cdp.send('Emulation.setCPUThrottlingRate', {rate: 4});
    await page.goto(origin + '/index.html', {waitUntil: 'load', timeout: 120000});
    runs.push(await page.evaluate(() => new Promise(done => { let lcp = 0; new PerformanceObserver(list => { for (const entry of list.getEntries()) lcp = entry.startTime; }).observe({type: 'largest-contentful-paint', buffered: true}); setTimeout(() => done(Math.round(lcp)), 2000); })));
    await context.close();
  }
  return runs.sort((a, b) => a - b)[1]; // медіана з трьох
}

async function lightBand(browser, origin) {
  const context = await browser.newContext({viewport: {width: 390, height: 844}});
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem('eua-appearance-v1', JSON.stringify({theme: 'light'})));
  await page.goto(origin + '/index.html', {waitUntil: 'load'}); await page.waitForTimeout(800);
  const box = await page.locator('.spectrum-search').boundingBox();
  const shot = await page.screenshot({clip: box});
  const brightness = await page.evaluate(async base64 => {
    const image = new Image(); image.src = 'data:image/png;base64,' + base64; await image.decode();
    const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height;
    const g = canvas.getContext('2d'); g.drawImage(image, 0, 0); const d = g.getImageData(0, 0, image.width, image.height).data;
    let sum = 0; for (let i = 0; i < d.length; i += 4) sum += (d[i] + d[i + 1] + d[i + 2]) / 765; return sum / (d.length / 4);
  }, shot.toString('base64'));
  await context.close();
  return +brightness.toFixed(2);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const server = await serve();
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch(process.env.BROWSER_EXECUTABLE ? {executablePath: process.env.BROWSER_EXECUTABLE, args: ['--no-sandbox']} : {channel: 'chrome'});
  try {
    const now = {phone: await measure(browser, origin, {width: 390, height: 844, phone: true}), desktop: await measure(browser, origin, {width: 1440, height: 900, phone: false})};
    now.phone.lcpSlowMs = await slowLcp(browser, origin);
    now.phone.lightBandBrightness = await lightBand(browser, origin);
    const names = {screens: 'висота, екранів', bytesKB: 'вага сторінки, КБ', imagesKB: 'картинки, КБ', requests: 'запитів', lcpSlowMs: 'LCP, повільний 4G, мс', smallTargets: 'керувань < 44 px', lightBandBrightness: 'світла тема: яскравість під пошуком (0–1, більше — краще)'};
    console.log('Картка якості головної: базова лінія (аудит 2027-01-01) → зараз');
    for (const view of ['phone', 'desktop']) {
      console.log(`\n${view === 'phone' ? 'Телефон 390 × 844' : 'Комп’ютер 1440 × 900'}`);
      for (const [key, label] of Object.entries(names)) if (key in BASELINE[view] && key in now[view]) console.log(`  ${label}: ${BASELINE[view][key]} → ${now[view][key]}`);
      console.log(`  бічна прокрутка, px: ${now[view].overflow}`);
    }
    if (process.argv.includes('--json')) console.log('\n' + JSON.stringify(now));
  } finally { await browser.close(); server.close(); }
}
