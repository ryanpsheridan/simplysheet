// Minimal static server for the built `dist/` directory, used only by the
// audit harness. Mirrors the path resolution the harness needs: `/foo/` and
// `/foo` both resolve to `dist/foo/index.html`, so a route can be captured
// the same way regardless of how the harness spells it.
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { createGzip } from 'node:zlib';

const MIME = {
	'.html': 'text/html; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.js': 'text/javascript; charset=utf-8',
	'.json': 'application/json; charset=utf-8',
	'.xml': 'application/xml; charset=utf-8',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.gif': 'image/gif',
	'.webp': 'image/webp',
	'.mp3': 'audio/mpeg',
	'.woff2': 'font/woff2',
	'.ico': 'image/x-icon',
	'.txt': 'text/plain; charset=utf-8',
	'.otf': 'font/otf',
};

function resolveFile(root, urlPath) {
	const decoded = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
	const candidates = [
		path.join(root, decoded),
		path.join(root, decoded, 'index.html'),
		path.join(root, `${decoded}.html`),
	];
	for (const c of candidates) {
		if (!c.startsWith(root)) continue;
		if (existsSync(c) && statSync(c).isFile()) return c;
	}
	return null;
}

// Text types worth compressing, as the production host does.
const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.json', '.xml', '.svg', '.txt']);

// `gzip: true` compresses text responses for clients that accept it, so a
// measurement sees roughly the bytes Vercel sends. Off by default: the
// harness and fixtures only read markup and don't care about transfer size.
export function startServer(root, { gzip = false } = {}) {
	const send = (req, res, status, file) => {
		const type = MIME[path.extname(file)] ?? 'application/octet-stream';
		if (gzip && COMPRESSIBLE.has(path.extname(file)) && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '')) {
			res.writeHead(status, { 'content-type': type, 'content-encoding': 'gzip', vary: 'accept-encoding' });
			return createReadStream(file).pipe(createGzip()).pipe(res);
		}
		res.writeHead(status, { 'content-type': type });
		return createReadStream(file).pipe(res);
	};
	const server = createServer((req, res) => {
		const file = resolveFile(root, req.url);
		if (!file) {
			const notFound = path.join(root, '404.html');
			if (existsSync(notFound)) return send(req, res, 404, notFound);
			res.writeHead(404, { 'content-type': MIME['.html'] });
			return res.end('Not found');
		}
		send(req, res, 200, file);
	});
	return new Promise((resolve) => {
		server.listen(0, '127.0.0.1', () => {
			resolve({ server, port: server.address().port });
		});
	});
}
