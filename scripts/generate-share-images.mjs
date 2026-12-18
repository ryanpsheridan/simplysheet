// Renders the social share images (og:image / twitter:image), 1200 x 630:
//
//   public/images/og-default.png        the site-wide default, the logo on
//                                       sand (homepage,
//                                       listings, About, every page that
//                                       has no image of its own)
//   public/images/og/tool-{id}.png      one per tool in src/data/tools.ts:
//                                       the tool's own line illustration on
//                                       the navy stage, as on its ToolCard
//
// Articles need none: their share image is their own photo. Template pages
// use their own product mockup.
//
// Drawn as HTML and screenshotted with Playwright. Not part of prebuild: the PNGs are committed. Rerun after
// adding or renaming a tool, or changing a tool's illustration:
//
//   node --experimental-strip-types scripts/generate-share-images.mjs
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import { TOOLS, toolId } from '../src/data/tools.ts';

// Playwright is resolved with require so a globally installed copy is found
// too (ESM imports don't read NODE_PATH).
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.resolve(import.meta.dirname, '..');
const pub = path.join(root, 'public');
const asset = (p) => pathToFileURL(path.join(pub, p)).href;

const W = 1200;
const H = 630;

// Values from src/styles/tokens/primitives.css.
const C = {
	navy: '#1B2737',
	onInverse: '#FFFFFF',
	ink: '#222222',
	sand: '#F7F5F1',
};

const base = `
	* { box-sizing: border-box; margin: 0; }
	html, body { width: ${W}px; height: ${H}px; overflow: hidden; }
	body { display: flex; align-items: center; justify-content: center; }
`;

function page(css, body) {
	return `<!doctype html><html><head><meta charset="utf-8"><style>${base}${css}</style></head><body>${body}</body></html>`;
}

// Image only, no text: the platforms already print the page's title and
// description under the preview.

// The default: the logo (mark and wordmark, in ink) centered on the
// site's sunken sand.
const logoPath = (await readFile(path.join(pub, 'images/logo-svg.svg'), 'utf8')).match(/ d="([^"]+)"/)[1];
const defaultCard = page(
	`
	@font-face { font-family: Aspekta; src: url('${asset('fonts/AspektaVF.woff2')}') format('woff2'); font-weight: 100 900; }
	body { background: ${C.sand}; color: ${C.ink}; }
	.logo { display: flex; align-items: center; gap: 28px; font-family: Aspekta, sans-serif; font-weight: 500; font-size: 84px; letter-spacing: -0.01em; }
	.logo svg { display: block; width: 92px; height: 82px; }
	`,
	`<div class="logo"><svg viewBox="0 0 173 154"><path d="${logoPath}" fill="currentColor"/></svg><span>Simply Sheets</span></div>`,
);

// A tool: its illustration (240 x 160 line art) on the navy stage, as on
// its ToolCard.
function toolCard(tool) {
	return page(
		`
		body { background: ${C.navy}; }
		svg { width: 660px; height: 440px; color: ${C.onInverse}; }
		`,
		`<svg viewBox="0 0 240 160" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${tool.illustration}</svg>`,
	);
}

const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });

// Loaded from a file:// page (not setContent's about:blank) so the logo
// font, a file:// URL too, is allowed to load.
const tmp = await mkdtemp(path.join(os.tmpdir(), 'share-images-'));
async function render(html, out) {
	const file = path.join(tmp, 'card.html');
	await writeFile(file, html);
	await tab.goto(pathToFileURL(file).href, { waitUntil: 'load' });
	await tab.evaluate(() => document.fonts.ready);
	const shot = await tab.screenshot({ type: 'png' });
	await sharp(shot).png({ compressionLevel: 9, effort: 10 }).toFile(out);
	console.log(`Wrote ${path.relative(root, out)}`);
}

await render(defaultCard, path.join(pub, 'images/og-default.png'));

await mkdir(path.join(pub, 'images/og'), { recursive: true });
for (const tool of TOOLS) {
	await render(toolCard(tool), path.join(pub, `images/og/tool-${toolId(tool)}.png`));
}

await browser.close();
await rm(tmp, { recursive: true, force: true });
