// Calculator fixtures: proves a restyle left every tool's arithmetic alone.
//
//   node scripts/audit/fixtures.mjs record   # write docs/redesign/calculator-fixtures.json
//   node scripts/audit/fixtures.mjs check    # replay and diff against it
//
// Runs against the built `dist/` (build first). For every tool page it drives
// the first `.tool-frame` on the page through three input sets and records
// what the tool shows afterwards. Recording reads the DOM (textContent, the
// `hidden` state of each element, field values), never computed styles, so a
// visual change cannot register here and a logic change cannot hide.
//
// Input sets are generic on purpose, so the script needs no per-tool wiring:
//   fill    every visible text/number field gets the set's numbers in turn,
//           date and month fields a fixed date, each select a set index,
//           each range slider a set value
//   toggle  set 1 clicks the second button of each pill group, set 2 the third
// Question-driven tools (the quiz and the two assessments) instead answer
// every question with option k, for k = 0..3, which reaches a different result
// per path.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { startServer } from './serve.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(ROOT, 'docs/redesign/calculator-fixtures.json');
const CHROME = process.env.AUDIT_CHROME ?? '/opt/pw-browsers/chromium';
const mode = process.argv[2] ?? 'check';

const TOOL_PAGES = [
	'/tools/50-30-20-budget-calculator/',
	'/tools/bill-split-calculator/',
	'/tools/biweekly-paycheck-calculator/',
	'/tools/weekly-paycheck-calculator/',
	'/tools/semi-monthly-paycheck-calculator/',
	'/tools/three-paycheck-months-calculator/',
	'/tools/debt-free-date-calculator/',
	'/tools/debt-snowball-vs-avalanche-calculator/',
	'/tools/emergency-fund-calculator/',
	'/tools/group-bill-split-calculator/',
	'/tools/sinking-fund-calculator/',
];
const QUESTION_PAGES = ['/quiz/budgeting-style/', '/tools/expense-tracking-readiness/', '/tools/sinking-fund-assessment/'];

const SETS = [
	{ numbers: ['4200', '18.5', '250', '3000', '1200', '95', '40'], date: '2026-01-09', month: '2027-06', select: 0, toggle: null, range: 250 },
	{ numbers: ['6500', '7', '900', '150', '2200', '12', '60'], date: '2026-03-06', month: '2027-12', select: 1, toggle: 1, range: 600 },
	{ numbers: ['2800', '24.99', '75', '5000', '400', '3', '15'], date: '2026-02-13', month: '2028-03', select: -1, toggle: 2, range: 950 },
];

// Pill groups across the tools. A group is the set of these buttons sharing a
// parent element.
const PILLS = '.calc-split-btn, .calc-months-btn, .tp-pill, .gsc-tip-btn';
const OPTIONS = '.quiz-option, .assess-option, .sfc-opt';

function snapshotInPage() {
	const frame = document.querySelector('.tool-frame');
	if (!frame) return null;
	const text = (frame.textContent ?? '').replace(/\s+/g, ' ').trim();
	const hidden = [...frame.querySelectorAll('[hidden]')].length;
	const values = [...frame.querySelectorAll('input, select')].map((f) => f.value);
	const active = [...frame.querySelectorAll('.active, .selected, [aria-pressed="true"], [aria-checked="true"]')].length;
	return { text, hidden, values, active };
}

async function settle(page) {
	await page.waitForTimeout(250);
}

async function runFill(page, set) {
	const frame = page.locator('.tool-frame').first();
	if (set.toggle !== null) {
		// Click the nth button of each pill group, skipping "custom" choices,
		// which open more fields rather than picking a value.
		await page.evaluate(({ sel, n }) => {
			const groups = new Map();
			for (const b of document.querySelector('.tool-frame').querySelectorAll(sel)) {
				if (!groups.has(b.parentElement)) groups.set(b.parentElement, []);
				groups.get(b.parentElement).push(b);
			}
			for (const buttons of groups.values()) {
				const usable = buttons.filter((b) => !/custom/i.test(b.textContent) && !b.disabled);
				usable[Math.min(n, usable.length - 1)]?.click();
			}
		}, { sel: PILLS, n: set.toggle });
		await settle(page);
	}
	const selects = frame.locator('select:visible');
	for (let i = 0; i < (await selects.count()); i++) {
		const sel = selects.nth(i);
		const count = await sel.locator('option').count();
		const idx = set.select < 0 ? count - 1 : Math.min(set.select, count - 1);
		await sel.selectOption({ index: idx });
	}
	const fields = frame.locator('input:visible');
	let n = 0;
	for (let i = 0; i < (await fields.count()); i++) {
		const f = fields.nth(i);
		const type = (await f.getAttribute('type')) ?? 'text';
		if (type === 'range') {
			await f.evaluate((el, v) => {
				el.value = String(v);
				el.dispatchEvent(new Event('input', { bubbles: true }));
			}, set.range);
		} else if (type === 'date') await f.fill(set.date);
		else if (type === 'month') await f.fill(set.month);
		else if (type === 'text' || type === 'number' || type === 'search') {
			const role = await f.getAttribute('data-role');
			// Debt names are free text, not amounts.
			await f.fill(role === 'name' ? `Card ${i}` : set.numbers[n++ % set.numbers.length]);
		} else continue;
		await f.dispatchEvent('change');
	}
	await page.keyboard.press('Tab');
	await settle(page);
	return page.evaluate(snapshotInPage);
}

async function runQuestions(page, k) {
	for (let step = 0; step < 20; step++) {
		const opts = page.locator('.tool-frame').first().locator(`${OPTIONS}`).filter({ visible: true });
		const count = await opts.count();
		if (count === 0) break;
		await opts.nth(Math.min(k, count - 1)).click();
		await page.waitForTimeout(450);
	}
	// The sinking fund assessment ends on a form; fill it like a calculator.
	const money = page.locator('.tool-frame').first().locator('input:visible');
	if ((await money.count()) > 0) return runFill(page, SETS[k % SETS.length]);
	await settle(page);
	return page.evaluate(snapshotInPage);
}

const { server, port } = await startServer(DIST);
const base = `http://127.0.0.1:${port}`;
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
await ctx.route('**/*', (route) =>
	/^https?:\/\/127\.0\.0\.1[:/]/.test(route.request().url()) ? route.continue() : route.abort().catch(() => {}),
);

const results = {};
for (const route of TOOL_PAGES) {
	results[route] = [];
	for (const set of SETS) {
		const page = await ctx.newPage();
		await page.goto(base + route, { waitUntil: 'load' });
		results[route].push(await runFill(page, set));
		await page.close();
	}
}
for (const route of QUESTION_PAGES) {
	results[route] = [];
	for (let k = 0; k < 4; k++) {
		const page = await ctx.newPage();
		await page.goto(base + route, { waitUntil: 'load' });
		results[route].push(await runQuestions(page, k));
		await page.close();
	}
}
await browser.close();
server.close();

if (mode === 'record') {
	mkdirSync(path.dirname(OUT), { recursive: true });
	writeFileSync(OUT, JSON.stringify(results, null, 2) + '\n');
	const n = Object.values(results).flat().length;
	console.log(`recorded ${n} fixture runs across ${Object.keys(results).length} tools → ${path.relative(ROOT, OUT)}`);
} else {
	const expected = JSON.parse(readFileSync(OUT, 'utf8'));
	let diffs = 0;
	for (const [route, runs] of Object.entries(expected)) {
		runs.forEach((want, i) => {
			const got = results[route]?.[i];
			if (JSON.stringify(got) !== JSON.stringify(want)) {
				diffs++;
				console.log(`✗ ${route} run ${i}`);
				console.log(`  want: ${JSON.stringify(want).slice(0, 400)}`);
				console.log(`  got:  ${JSON.stringify(got).slice(0, 400)}`);
			}
		});
	}
	console.log(diffs ? `${diffs} fixture run(s) differ` : 'all fixture runs match');
	process.exit(diffs ? 1 : 0);
}
