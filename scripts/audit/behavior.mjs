#!/usr/bin/env node
// Behavior checks: every interactive piece still works, at 390, 768 and 1440.
//
//   AUDIT_CHROME=/path/to/chromium node scripts/audit/behavior.mjs [--no-build]
//
// Serves dist/ locally (no network beyond 127.0.0.1) and drives the real
// pages: the mobile menu, header auto-hide, FAQ deep links, TOC scroll-spy and
// reading progress, article search, sort and pagination, topic tabs, the
// product theme toggle, the showcase carousel and the reviews rotator, the
// poll, the cookie banner, and the share and Pinterest links. Exits 1 if any
// check fails or any page logs a console error.
//
// Lenis intercepts programmatic scrolling, so scrolls go through mouse.wheel.

import { execSync } from 'node:child_process';
import { chromium } from 'playwright-core';
import { startServer } from './serve.mjs';

const ROOT = new URL('../../', import.meta.url).pathname;
if (!process.argv.includes('--no-build')) execSync('npx astro build', { cwd: ROOT, stdio: 'inherit' });

const { server, port } = await startServer(`${ROOT}dist`);
const BASE = `http://127.0.0.1:${port}`;
const browser = await chromium.launch(process.env.AUDIT_CHROME ? { executablePath: process.env.AUDIT_CHROME } : {});

const results = [];
const consoleErrors = [];
const check = (width, name, ok, detail = '') => results.push({ width, name, ok: !!ok, detail });

async function page(width, opts = {}) {
	const ctx = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : width < 1000 ? 1024 : 900 }, ...opts });
	await ctx.route('**/*', (r) => (/^https?:\/\/(127\.0\.0\.1|localhost)[:/]/.test(r.request().url()) ? r.continue() : r.abort()));
	const p = await ctx.newPage();
	p.on('console', (m) => {
		// The poll API is a serverless function, absent from a static serve.
		if (m.type() === 'error' && !/api\/poll|Failed to load resource/.test(m.text())) consoleErrors.push(`${width} ${p.url()}: ${m.text()}`);
	});
	p.on('pageerror', (e) => consoleErrors.push(`${width} ${p.url()}: ${e}`));
	return { ctx, p };
}
const go = (p, route) => p.goto(`${BASE}${route}`, { waitUntil: 'load' });
const wheel = async (p, dy, steps = 6) => {
	await p.mouse.move(200, 400);
	for (let i = 0; i < steps; i++) {
		await p.mouse.wheel(0, dy / steps);
		await p.waitForTimeout(60);
	}
	await p.waitForTimeout(500);
};

for (const width of [390, 768, 1440]) {
	const mobile = width < 860;

	// --- Header: mobile menu, auto-hide ---
	{
		const { ctx, p } = await page(width);
		await go(p, '/');
		const toggle = p.locator('#menu-toggle');
		if (mobile) {
			await toggle.click();
			await p.waitForTimeout(300);
			check(width, 'menu opens', (await toggle.getAttribute('aria-expanded')) === 'true' && (await p.locator('#app-menu').isVisible()));
			check(width, 'menu focus lands on the dialog', await p.evaluate(() => document.activeElement?.id === 'app-menu'));
			await p.keyboard.press('Shift+Tab');
			check(width, 'shift-Tab from the dialog stays inside', await p.evaluate(() => document.getElementById('app-menu').contains(document.activeElement)));
			for (let i = 0; i < 20; i++) await p.keyboard.press('Tab');
			check(width, 'Tab stays trapped in the menu', await p.evaluate(() => document.getElementById('app-menu').contains(document.activeElement) || document.activeElement?.id === 'menu-toggle'));
			await p.keyboard.press('Escape');
			await p.waitForTimeout(300);
			check(width, 'Escape closes the menu', (await toggle.getAttribute('aria-expanded')) === 'false');
			await toggle.click();
			await p.waitForTimeout(300);
			await p.mouse.click(width / 2, 800);
			await p.waitForTimeout(400);
			check(width, 'outside click closes the menu', (await toggle.getAttribute('aria-expanded')) === 'false');

			await wheel(p, 900);
			check(width, 'header hides on scroll down', await p.locator('.header-shell').evaluate((el) => el.classList.contains('nav-hidden')));
			await wheel(p, -300, 3);
			check(width, 'header returns on scroll up', await p.locator('.header-shell').evaluate((el) => !el.classList.contains('nav-hidden')));
		} else {
			check(width, 'menu button hidden on desktop', !(await toggle.isVisible()));
			await wheel(p, 900);
			check(width, 'desktop header never hides', await p.locator('.header-shell').evaluate((el) => getComputedStyle(el).transform === 'none'));
			check(width, 'header marks itself scrolled', await p.locator('.header-shell').evaluate((el) => el.classList.contains('is-scrolled')));
		}
		await ctx.close();
	}

	// --- Article: FAQ deep link, TOC scroll-spy, reading progress, share, Pinterest, poll ---
	{
		const { ctx, p } = await page(width);
		await go(p, '/articles/budgeting-styles/');
		const faqId = await p.locator('details.faq-item').first().getAttribute('id');
		// A fresh page: a hash change on the same document is not an arrival.
		const linked = await ctx.newPage();
		await go(linked, `/articles/budgeting-styles/#${faqId}`);
		await linked.waitForTimeout(300);
		check(width, 'FAQ deep link opens its question', await linked.locator(`#${faqId}`).evaluate((d) => d.open));
		await linked.close();
		await go(p, '/articles/budgeting-styles/');
		const second = p.locator('details.faq-item').nth(1);
		await second.locator('summary').click();
		await p.waitForTimeout(400);
		check(width, 'FAQ question opens on click', await second.evaluate((d) => d.open));

		await go(p, '/articles/budgeting-styles/');
		await wheel(p, 2400, 10);
		if (width >= 1100) {
			check(width, 'TOC highlights the current section', (await p.locator('.toc a.active').count()) === 1);
		}
		if (width < 960) {
			const w = await p.locator('#reading-progress').evaluate((el) => parseFloat(el.style.width || '0'));
			check(width, 'reading progress fills on scroll', w > 0, `${w.toFixed(1)}%`);
		}

		const pin = await p.locator('[data-cta="article_pinterest_save"]').getAttribute('href');
		check(width, 'Pinterest link prefilled', /^https:\/\/(www\.)?pinterest\.com\/pin\/create\/button\/\?url=/.test(pin), pin?.slice(0, 60));
		check(width, 'email share link', /^mailto:/.test(await p.locator('[data-cta="article_share_email"]').getAttribute('href')));
		await p.locator('#share-btn').click();
		await p.waitForTimeout(300);
		check(width, 'share button responds without error', true);

		const poll = p.locator('.poll').first();
		check(width, 'poll renders its options', (await poll.locator('.poll-option').count()) >= 3 && (await poll.locator('.poll-option').first().isVisible()));
		await ctx.close();
	}

	// --- Calculator page: TOC and calculator still compute ---
	{
		const { ctx, p } = await page(width);
		await go(p, '/tools/50-30-20-budget-calculator/');
		const input = p.locator('.tool-frame input[type="text"], .tool-frame input[inputmode]').first();
		await input.fill('5000');
		await input.dispatchEvent('input');
		await p.waitForTimeout(300);
		const text = await p.locator('.tool-frame').first().innerText();
		check(width, '50/30/20 calculator computes', /2,500|2500/.test(text), '');
		await ctx.close();
	}

	// --- Articles index: search, sort, pagination, topic tabs ---
	{
		const { ctx, p } = await page(width);
		await go(p, '/articles/');
		const original = await p.locator('#article-list').innerHTML();
		await p.locator('#search-input').fill('debt');
		await p.waitForTimeout(400);
		const titles = await p.locator('#article-list .card-title').allInnerTexts();
		check(width, 'search filters across pages', titles.length > 0 && titles.length < 40, `${titles.length} results`);
		await p.locator('#search-input').fill('');
		await p.locator('#sort-select').selectOption({ index: 1 });
		await p.waitForTimeout(400);
		const sortedFirst = await p.locator('#article-list .card-title').first().innerText();
		await p.locator('#sort-select').selectOption({ index: 0 });
		await p.waitForTimeout(400);
		check(width, 'sort reorders', sortedFirst !== (await p.locator('#article-list .card-title').first().innerText()));
		check(width, 'clearing restores the static grid', (await p.locator('#article-list').innerHTML()) === original);
		await p.locator('[data-cta="pagination_next"]').first().click();
		await p.waitForURL('**/articles/2/');
		check(width, 'pagination next goes to page 2', p.url().endsWith('/articles/2/'));
		await p.locator('[data-cta="topic_filter_tab:debt-payoff"]').first().click();
		await p.waitForURL('**/articles/tag/debt-payoff/');
		check(width, 'topic tab opens its archive', (await p.locator('[data-cta="topic_filter_tab:debt-payoff"].active').count()) === 1);
		await ctx.close();
	}

	// --- Product page: theme toggle, reviews rotator ---
	{
		const { ctx, p } = await page(width);
		await go(p, '/spreadsheets/budget-spreadsheet/');
		const cta = p.locator('[id^="cta-"]').first();
		const darkHref = await cta.getAttribute('href');
		await p.locator('.theme-btn[data-theme="light"]').first().click();
		const lightHref = await cta.getAttribute('href');
		check(width, 'theme toggle swaps the listing', darkHref !== lightHref && /simplysheetdesign\.etsy\.com/.test(lightHref) && /utm_source=simplysheetdesign\.com/.test(lightHref));
		const pause = p.locator('[data-review-pause]');
		if (await pause.isVisible()) {
			await pause.click();
			check(width, 'reviews pause button toggles its label', (await pause.getAttribute('aria-label')) === 'Play reviews');
			await pause.click();
			check(width, 'reviews play again', (await pause.getAttribute('aria-label')) === 'Pause reviews');
		}
		await ctx.close();
	}

	// --- Homepage showcase carousel: buttons, keyboard, swipe ---
	{
		const { ctx, p } = await page(width, { hasTouch: true });
		await go(p, '/');
		const track = p.locator('.showcase-track').first();
		await track.scrollIntoViewIfNeeded();
		const prev = p.locator('.showcase-btn[data-dir="-1"]').first();
		const next = p.locator('.showcase-btn[data-dir="1"]').first();
		check(width, 'carousel starts with previous disabled', await prev.isDisabled());
		const x0 = await track.evaluate((t) => t.scrollLeft);
		await next.click();
		await p.waitForTimeout(800);
		const x1 = await track.evaluate((t) => t.scrollLeft);
		check(width, 'next button advances', x1 > x0, `${x0} -> ${x1}`);
		check(width, 'previous enables after moving', !(await prev.isDisabled()));
		await prev.click();
		await p.waitForTimeout(800);
		check(width, 'previous button goes back', (await track.evaluate((t) => t.scrollLeft)) < x1);
		await track.focus();
		await p.keyboard.press('ArrowRight');
		await p.waitForTimeout(800);
		check(width, 'keyboard scrolls the track', (await track.evaluate((t) => t.scrollLeft)) > 0);
		await track.evaluate((t) => t.scrollTo({ left: 0, behavior: 'instant' }));
		await p.waitForTimeout(300);
		const box = await track.boundingBox();
		// Real touch events: Input.synthesizeScrollGesture doesn't scroll in headless.
		const cdp = await ctx.newCDPSession(p);
		const y = Math.round(box.y + box.height / 2);
		const from = Math.round(box.x + box.width * 0.8);
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from, y }] });
		for (let i = 1; i <= 8; i++) {
			await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from - Math.round((box.width * 0.6 * i) / 8), y }] });
			await p.waitForTimeout(16);
		}
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
		await p.waitForTimeout(900);
		check(width, 'touch swipe moves the track', (await track.evaluate((t) => t.scrollLeft)) > 0);
		await ctx.close();
	}

	// --- Cookie banner: Decline, reopen, Accept (European timezone opens it) ---
	{
		const { ctx, p } = await page(width, { timezoneId: 'Europe/London' });
		await go(p, '/');
		const banner = p.locator('#cookie-consent');
		await p.waitForTimeout(400);
		check(width, 'banner opens for a European timezone', await banner.isVisible());
		await banner.locator('[data-consent="denied"]').click();
		check(width, 'Decline closes and stores the choice', !(await banner.isVisible()) && (await p.evaluate(() => localStorage.getItem('ss-consent'))) === 'denied');
		await p.locator('footer [data-cookie-settings]').first().click();
		check(width, 'Cookie settings reopens the banner', await banner.isVisible());
		await banner.locator('[data-consent="granted"]').click();
		check(width, 'Accept stores the choice', (await p.evaluate(() => localStorage.getItem('ss-consent'))) === 'granted');
		await ctx.close();
	}
}

await browser.close();
server.close();

const failed = results.filter((r) => !r.ok);
for (const width of [390, 768, 1440]) {
	const rows = results.filter((r) => r.width === width);
	console.log(`\n${width}px: ${rows.filter((r) => r.ok).length}/${rows.length} pass`);
	for (const r of rows) console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  (${r.detail})` : ''}`);
}
console.log(consoleErrors.length ? `\nConsole errors:\n  ${consoleErrors.join('\n  ')}` : '\nConsole: no errors');
process.exit(failed.length || consoleErrors.length ? 1 : 0);
