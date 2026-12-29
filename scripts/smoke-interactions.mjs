// After npm run build, run with Playwright and its Chromium installed:
// PLAYWRIGHT_MODULE=/Users/myk/node_modules/playwright node scripts/smoke-interactions.mjs
import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const playwright = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const engine = process.env.BROWSER || 'chromium';
const browser = await playwright[engine].launch({ executablePath: process.env.BROWSER_EXECUTABLE });
const screenshots = await mkdtemp('/tmp/echo-interactions-');
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const origin = 'http://catalog.test';
const desktop = { width: 1280, height: 956 };
const mobile = { width: 440, height: 956 };
const scriptErrors = [];

async function newPage(options) {
  const page = await browser.newPage(options);
  page.on('pageerror', (error) => scriptErrors.push(error.message));
  // Serve the Astro build inside Playwright so the smoke test needs no port or external requests.
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    const path = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
    return route.fulfill({ path: join(dist, path) });
  });
  return page;
}

async function checkNav(page, current) {
  const nav = page.locator('.topbar');
  const active = nav.locator('.nav-link[aria-current]');
  assert.equal(await active.count(), 1);
  assert.equal((await active.innerText()).trim(), current);
  for (const link of await nav.getByRole('link').all()) {
    const { width, height, x } = await link.boundingBox();
    assert.ok(width >= 24 && height >= 24 && x >= 0 && x + width <= page.viewportSize().width);
  }
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

async function checkHover(page, link) {
  await link.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  const box = await link.boundingBox();
  const background = await link.evaluate((el) => getComputedStyle(el).backgroundColor);
  await link.hover();
  await page.waitForFunction(
    ({ node, color }) => getComputedStyle(node).backgroundColor !== color,
    { node: await link.elementHandle(), color: background },
  );
  assert.deepEqual(await link.boundingBox(), box);
}

async function checkResults(page, expected) {
  assert.equal(await page.locator('.paper-card:visible').count(), expected);
  assert.equal(await page.locator('#paper-result-count').innerText(), String(expected));
  assert.equal(await page.locator('#paper-empty').isVisible(), expected === 0);
  assert.equal(await page.locator('.papers-category:visible').count() === 0, expected === 0);
}

try {
  const page = await newPage({ viewport: desktop });
  await page.goto(origin + '/en/');
  await checkNav(page, 'Home');
  await checkHover(page, page.getByRole('link', { name: 'Datasets', exact: true }));
  await page.mouse.move(0, 0);
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('.topbar .nav-link:focus-visible').count(), 1);
  await page.screenshot({ path: join(screenshots, 'home-en-desktop.png') });

  await page.locator('.hero').getByRole('link', { name: 'Browse papers' }).click();
  await checkNav(page, 'Papers');
  const search = page.getByRole('searchbox', { name: 'Search papers' });
  const task = page.getByLabel('Research task');
  const code = page.getByLabel('Code status');
  const reset = page.getByRole('button', { name: 'Clear filters' });
  await search.waitFor();
  const total = await page.locator('.paper-card').count();
  await checkResults(page, total);
  assert.equal(await reset.isDisabled(), true);
  await search.fill('hmc qu');
  await code.selectOption('available');
  await checkResults(page, 1);
  assert.match(await page.locator('.paper-card:visible h3').innerText(), /CoReEcho/);
  const implementation = page.locator('.paper-card:visible').getByRole('link', { name: 'Implementation' });
  await checkHover(page, implementation);
  await page.screenshot({ path: join(screenshots, 'papers-en-filtered.png') });
  await task.selectOption('video-segmentation');
  await checkResults(page, 0);
  await reset.focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction((expected) => document.querySelector('#paper-result-count')?.textContent === expected, String(total));
  await checkResults(page, total);
  assert.equal(await search.evaluate((el) => el === document.activeElement), true);

  await search.fill('osa cvpr 2026');
  await checkResults(page, 1);
  const announced = page.locator('.paper-card:visible');
  assert.equal(await announced.getByText('Code announced', { exact: true }).count(), 1);
  assert.equal(await announced.getByRole('link', { name: 'Implementation' }).count(), 0);
  assert.ok(await announced.getByRole('link', { name: 'Official repo' }).isVisible());
  assert.ok(await announced.getByRole('link', { name: 'Project page' }).isVisible());
  assert.ok(await announced.locator('time[datetime]').isVisible());

  for (const width of [821, 820, 721, 720, 440, 360]) {
    await page.setViewportSize({ ...mobile, width });
    await checkNav(page, 'Papers');
  }
  await page.close();

  const phone = await newPage({ viewport: mobile, hasTouch: true, reducedMotion: 'reduce' });
  await phone.goto(origin + '/en/');
  await phone.getByRole('link', { name: 'Datasets', exact: true }).tap();
  assert.equal(new URL(phone.url()).hash, '#datasets');
  await phone.getByRole('link', { name: 'Why this dataset · CAMUS' }).tap();
  await checkNav(phone, 'Datasets');
  await phone.getByRole('link', { name: '中文', exact: true }).tap();
  await checkNav(phone, '数据集');
  await phone.getByRole('link', { name: '查看指标与报告规范' }).tap();
  await checkNav(phone, '指标');
  const metric = phone.locator('.metric-table').getByRole('link', { name: 'Dice', exact: true });
  assert.equal(await metric.evaluate((el) => getComputedStyle(el.closest('.metric-row')).transitionDuration), '0s, 0s, 0s');
  await metric.tap();
  assert.equal(new URL(phone.url()).hash, '#dice');
  assert.ok(await phone.locator('#dice .katex').count());
  await phone.screenshot({ path: join(screenshots, 'metrics-zh-mobile.png') });

  await phone.goto(origin + '/papers/');
  await checkNav(phone, '论文');
  await phone.getByRole('searchbox', { name: '搜索论文' }).fill('EchoCardMAE');
  await checkResults(phone, 1);
  await phone.screenshot({ path: join(screenshots, 'papers-zh-mobile.png') });
  await phone.close();

  const staticPage = await newPage({ viewport: mobile, javaScriptEnabled: false });
  await staticPage.goto(origin + '/en/papers/#video-segmentation');
  assert.equal(await staticPage.locator('.paper-card:visible').count(), total);
  assert.equal(await staticPage.getByRole('searchbox').count(), 0);
  assert.ok(await staticPage.locator('#video-segmentation').isVisible());
  await staticPage.close();

  assert.deepEqual(scriptErrors, []);
  console.log(`Interaction smoke passed on ${engine}. Screenshots: ${screenshots}`);
} finally {
  await browser.close();
}
