#!/usr/bin/env node
/* Opens a page the way a newcomer does and prints what deserves a look.
 *
 * Why the skill needs it: the defects it is after last a second or two, or need
 * a failing network, so a normal visit never shows them.
 *
 *   node first-look.mjs <url> [shot-directory]
 *
 * Requests: the page you name and whatever that page itself loads. It types one
 * made-up word into the first text field and never submits. Writes screenshots
 * to the directory given (default .forge/first-use) and nothing else. Reports,
 * never judges: always exits 0 unless it could not run at all.
 */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const [url, dir = '.forge/first-use'] = process.argv.slice(2);
if (!/^https?:\/\//.test(url || '')) {
  console.error('usage: first-look.mjs <http(s) url> [shot-directory]');
  process.exit(2);
}
let chromium;
try {
  ({ chromium } = createRequire(join(process.cwd(), 'package.json'))('playwright'));
} catch {
  console.error('Playwright is not installed in this project. Run this from a folder that has it.');
  process.exit(2);
}
mkdirSync(dir, { recursive: true });

const WIDE = { width: 1280, height: 720 };
const PHONE = { width: 375, height: 812 };
const TYPED = 'firstlook';

// Words that sound like an answer. Harmless when true, so they are only read
// while nothing has answered yet.
const CLAIMS = [
  /\b0 (?:[a-z]+ )?(?:results?|items?|events?|tools?|matches|alerts?|entries|records?)\b/i,
  /\bno (?:\w+ )?(?:results?|items?|events?|alerts?|matches|entries)\b/i,
  /\b(?:nothing (?:here|yet|to show|found)|all clear|all systems \w+|nominal|up to date|you're all set)\b/i,
  /\b(?:low|medium|high) risk\b|\brisk:? (?:low|medium|high)\b/i,
  /\b\d{1,3}\s?%/,
  /\b(?:sin resultados|no hay (?:resultados|datos|alertas|eventos)|todo en orden|sin alertas)\b/i,
];
const WAITING = /\b(?:loading|checking|opening|preparing|fetching|starting|waiting|cargando|abriendo|preparando|consultando)\b|\w…(?= \||$)/i;
const FAILED = /\b(?:try again|retry|could(?: not|n't)|unavailable|failed|offline|not available|reintentar|no se pudo|sin conexi[oó]n)\b/i;

const out = [];
const check = (where, what) => out.push(`CHECK  ${where}: ${what}`);
const note = (where, what) => out.push(`       ${where}: ${what}`);

// What is on the first screen: its words, its smallest text, and what is cut off.
const look = (page) => page.evaluate(() => {
  const seen = (el) => {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return r.width > 1 && r.height > 1 && r.top < innerHeight && r.bottom > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05;
  };
  const root = document.querySelector('main') || document.body;
  if (!root) return { text: '', small: [], wide: [], page: 0, busy: false };
  const text = [], small = new Map(), wide = [];
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const t = n.textContent.replace(/\s+/g, ' ').trim(), el = n.parentElement;
    if (!t || !el || /^(?:SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(el.tagName) || !seen(el)) continue;
    text.push(t);
    const size = parseFloat(getComputedStyle(el).fontSize);
    if (size < 14 && t.length > 2 && !small.has(t)) small.set(t.slice(0, 40), size);
  }
  for (const el of root.querySelectorAll('*')) {
    if (el.clientWidth > 200 && el.scrollWidth > el.clientWidth * 1.15 && /auto|scroll|hidden/.test(getComputedStyle(el).overflowX) && seen(el)) {
      wide.push(`${el.id ? '#' + el.id : el.className?.toString().split(' ')[0] || el.tagName.toLowerCase()} (${el.scrollWidth} in ${el.clientWidth}px)`);
    }
  }
  return {
    text: text.join(' | '), small: [...small].slice(0, 6), smallCount: small.size, wide: wide.slice(0, 4),
    page: document.documentElement.scrollWidth - innerWidth, busy: !!document.querySelector('[aria-busy="true"]'),
  };
}).catch(() => ({ text: '', small: [], wide: [], page: 0, busy: false }));

const claimsIn = (text) => CLAIMS.map((re) => re.exec(text)?.[0]).filter(Boolean);
const isData = (request) => ['fetch', 'xhr', 'eventsource', 'websocket'].includes(request.resourceType());

async function open(browser, viewport, prepare = async () => {}) {
  const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  await prepare(page);
  return { page, close: () => context.close() };
}

async function normal(browser, name, viewport) {
  const { page, close } = await open(browser, viewport);
  page.on('response', (r) => { if (r.status() >= 400) check(name, `${r.status()} for ${r.url().split('?')[0]}`); });
  page.on('pageerror', (e) => check(name, `script error: ${e.message.slice(0, 140)}`));
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3500);
  const v = await look(page);
  await page.screenshot({ path: join(dir, `${name}.png`) });
  if (v.page > 1) check(name, `the page is ${v.page}px wider than the screen`);
  v.wide.forEach((w) => check(name, `cut off sideways: ${w}`));
  if (v.smallCount) check(name, `${v.smallCount} texts under 14px, such as ${v.small.map(([t, s]) => `"${t}" ${s}px`).join(', ')}`);
  const early = claimsIn(v.text);
  if (early.length) note(name, `states ${early.map((c) => `"${c}"`).join(', ')}. Earned by an answer or an input?`);
  await close();
  return v;
}

async function slow(browser, settled) {
  const { page, close } = await open(browser, WIDE, (p) => p.route('**/*', async (route) => {
    const first = route.request().isNavigationRequest();
    await new Promise((r) => setTimeout(r, first ? 0 : isData(route.request()) ? 2500 : 500));
    route.continue().catch(() => {});
  }));
  const going = page.goto(url, { waitUntil: 'commit' });
  await going;
  let typed = null, before = 0;
  for (const at of [1200, 2200, 3400, 5000]) {
    await page.waitForTimeout(at - before);
    before = at;
    const v = await look(page);
    await page.screenshot({ path: join(dir, `slow-${at}.png`) }).catch(() => {});
    const waiting = v.busy || WAITING.test(v.text);
    const claims = claimsIn(v.text);
    if (claims.length) check(`slow, ${at}ms`, `already says ${claims.map((c) => `"${c}"`).join(', ')}${waiting ? ' beside a loading label' : ' with no loading label'}`);
    else if (!waiting && v.text.length < settled.text.length * 0.4) check(`slow, ${at}ms`, `shows ${v.text.length} of ${settled.text.length} characters and does not say it is loading`);
    if (!typed) {
      // A handle, not a locator: the page may add another field above this one.
      const field = await page.$('main :is(input[type=text], input[type=search], input:not([type]), textarea):visible').catch(() => null);
      if (field && await field.isEditable().catch(() => false)) {
        await field.fill(TYPED, { timeout: 1500 }).then(() => { typed = field; }).catch(() => {});
      }
    }
  }
  await page.waitForTimeout(4000);
  if (typed) {
    const now = await typed.evaluate((el) => (el.isConnected ? el.value : null)).catch(() => null);
    if (now !== TYPED) check('slow', `text typed before the page was ready became ${now === null ? 'a field that is gone' : `"${now.slice(0, 40)}"`}`);
  }
  await close();
}

async function blocked(browser) {
  let stopped = 0;
  const { page, close } = await open(browser, WIDE, (p) => p.route('**/*', (route) => {
    if (!isData(route.request())) return route.continue().catch(() => {});
    stopped += 1;
    return route.abort().catch(() => {});
  }));
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(4000);
  const v = await look(page);
  await page.screenshot({ path: join(dir, 'blocked.png') });
  if (!stopped) note('data blocked', 'the page asked for no data, so nothing to see here');
  else {
    if (!FAILED.test(v.text)) check('data blocked', `${stopped} requests failed and the first screen does not say so`);
    const claims = claimsIn(v.text);
    if (claims.length) check('data blocked', `still says ${claims.map((c) => `"${c}"`).join(', ')}`);
    if (v.busy || WAITING.test(v.text)) check('data blocked', 'still says it is loading after 4 seconds');
  }
  await close();
}

const browser = await chromium.launch();
try {
  const [wide] = await Promise.all([normal(browser, 'wide', WIDE), normal(browser, 'phone', PHONE)]);
  await Promise.all([slow(browser, wide), blocked(browser)]);
} catch (e) {
  console.error(`could not finish: ${e.message.split('\n')[0]}`);
  process.exitCode = 1;
} finally {
  await browser.close();
}
console.log(`first look at ${url}`);
console.log(out.length ? [...new Set(out)].join('\n') : 'nothing to check');
console.log(`screenshots: ${dir}`);
console.log('Not covered: whether it makes sense, accuracy, sign-in, accessibility beyond text size.');
