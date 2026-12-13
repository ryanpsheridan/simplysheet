#!/usr/bin/env node
// Accessibility gate: axe-core on every built page, at 390 and 1440.
//
//   AUDIT_CHROME=/path/to/chromium node scripts/audit/a11y.mjs [--no-build] [--all]
//
// Fails on any serious or critical violation (WCAG 2.2 A and AA rules plus
// axe's best practices). --all also lists moderate and minor findings.
// Scroll reveals are forced to their resting state first, so contrast is
// measured on the colors a reader sees, not on a card mid-fade.

import { execSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { AxeBuilder } from '@axe-core/playwright';
import { startServer } from './serve.mjs';

const ROOT = new URL('../../', import.meta.url).pathname;
const DIST = path.join(ROOT, 'dist');
if (!process.argv.includes('--no-build')) execSync('npx astro build', { cwd: ROOT, stdio: 'inherit' });
const showAll = process.argv.includes('--all');

function routes(dir, base = '/') {
	const out = [];
	for (const name of readdirSync(dir)) {
		const full = path.join(dir, name);
		if (statSync(full).isDirectory()) {
			if (name === 'embeds' || name.startsWith('_')) continue;
			out.push(...routes(full, `${base}${name}/`));
		} else if (name === 'index.html') {
			// Redirect stubs (the astro.config redirects) are a meta refresh with no content.
			if (!/http-equiv="refresh"/i.test(readFileSync(full, 'utf8'))) out.push(base);
		}
	}
	return out;
}
const list = [...routes(DIST), '/404.html'].sort();

const { server, port } = await startServer(DIST);
const browser = await chromium.launch(process.env.AUDIT_CHROME ? { executablePath: process.env.AUDIT_CHROME } : {});
const blocking = [];
const other = [];

for (const width of [390, 1440]) {
	const ctx = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 900 } });
	await ctx.route('**/*', (r) => (/^https?:\/\/(127\.0\.0\.1|localhost)[:/]/.test(r.request().url()) ? r.continue() : r.abort()));
	const page = await ctx.newPage();
	for (const route of list) {
		await page.goto(`http://127.0.0.1:${port}${route}`, { waitUntil: 'load' });
		await page.addStyleTag({ content: '[data-reveal],[data-reveal-stagger]>*{animation:none!important;opacity:1!important;transform:none!important}' });
		await page.evaluate(() => document.fonts.ready);
		const { violations } = await new AxeBuilder({ page })
			.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
			.analyze();
		for (const v of violations) {
			const row = { width, route, id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map((n) => n.target.join(' ')).slice(0, 4) };
			(v.impact === 'serious' || v.impact === 'critical' ? blocking : other).push(row);
		}
	}
	await ctx.close();
}

await browser.close();
server.close();

const print = (rows) => {
	for (const r of rows) console.log(`  ${r.impact.padEnd(8)} ${r.width} ${r.route}  ${r.id}: ${r.help}\n           ${r.nodes.join('\n           ')}`);
};
console.log(`Checked ${list.length} pages at 390 and 1440.`);
if (blocking.length) {
	console.log(`\nFAIL  ${blocking.length} serious or critical violation(s):`);
	print(blocking);
} else console.log('\nPASS  no serious or critical violations');
console.log(`${other.length} moderate or minor finding(s)${showAll ? ':' : ' (pass --all to list them)'}`);
if (showAll) print(other);
process.exit(blocking.length ? 1 : 0);
