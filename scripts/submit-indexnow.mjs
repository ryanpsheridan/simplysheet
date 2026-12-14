import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const KEY = '1fe372bd39826aaa1b8b38dcfeebb82f';
const HOST = 'www.simplysheetdesign.com';
const SITEMAP_PATH = fileURLToPath(new URL('../dist/sitemap-0.xml', import.meta.url));

if (process.env.VERCEL_ENV !== 'production') {
	console.log('[indexnow] Skipping — not a production deploy.');
	process.exit(0);
}

let xml;
try {
	xml = readFileSync(SITEMAP_PATH, 'utf-8');
} catch {
	console.log(`[indexnow] Skipping — sitemap not found at ${SITEMAP_PATH}.`);
	process.exit(0);
}

const urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);

if (urlList.length === 0) {
	console.log('[indexnow] Skipping — no URLs found in sitemap.');
	process.exit(0);
}

// postbuild runs before this deploy goes live, so a key file added in this
// same deploy isn't served yet. Submitting then makes IndexNow fail the key
// (UserForbiddedToAccessSite) and keep failing it, so only submit once the
// live site already serves the key.
try {
	const live = await fetch(`https://${HOST}/${KEY}.txt`);
	if (!live.ok || (await live.text()).trim() !== KEY) {
		console.log('[indexnow] Skipping — key file not live yet; the next production deploy will submit.');
		process.exit(0);
	}
} catch (err) {
	console.log(`[indexnow] Skipping — could not check the key file: ${err.message}`);
	process.exit(0);
}

try {
	const response = await fetch('https://api.indexnow.org/indexnow', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json; charset=utf-8' },
		body: JSON.stringify({
			host: HOST,
			key: KEY,
			keyLocation: `https://${HOST}/${KEY}.txt`,
			urlList,
		}),
	});
	console.log(`[indexnow] Submitted ${urlList.length} URLs — status ${response.status}`);
	if (!response.ok) {
		// IndexNow puts the rejection reason in the body (e.g. why a key failed).
		const body = (await response.text()).slice(0, 500);
		console.log(`[indexnow] Rejected: ${body || '(empty response body)'}`);
	}
} catch (err) {
	console.log(`[indexnow] Skipping — request failed: ${err.message}`);
}
