#!/usr/bin/env node
/**
 * Prints both resume pages of a built site: English to cv.pdf, Czech to zivotopis.pdf.
 *
 *   node bin/cv.mjs [static-dir]     (default: .vercel/output/static)
 *
 * Serves the static output on a random local port, opens each resume in headless
 * Chrome with print media and writes the PDF to <static-dir>, so it always
 * comes from the exact build that gets deployed. Exits non-zero on any failure,
 * a missing or stale PDF must never ship silently.
 *
 * Uses the installed Google Chrome (Playwright's "chrome" channel) rather than a
 * downloaded Chromium: GitHub's ubuntu-latest runner ships Chrome, so the deploy
 * needs no browser install, and macOS has it under /Applications for `make resume`.
 */
import { createServer } from "node:http";
import { readFile, stat, writeFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { chromium } from "playwright";

const root = resolve(process.argv[2] ?? ".vercel/output/static");

const RESUMES = [
	["/en/resume/", "cv.pdf"],
	["/zivotopis/", "zivotopis.pdf"],
];

const TYPES = {
	".html": "text/html; charset=utf-8",
	".css": "text/css",
	".js": "text/javascript",
	".svg": "image/svg+xml",
	".png": "image/png",
	".jpg": "image/jpeg",
	".webp": "image/webp",
	".avif": "image/avif",
	".woff": "font/woff",
	".woff2": "font/woff2",
	".json": "application/json",
};

/** Static file server with the same trailing-slash → index.html resolution as Vercel. */
const server = createServer(async (req, res) => {
	try {
		let path = normalize(decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname));
		if (path.endsWith("/")) path += "index.html";
		const file = join(root, path);
		if (!file.startsWith(root)) throw new Error("outside root");
		const info = await stat(file);
		if (!info.isFile()) throw new Error("not a file");
		res.writeHead(200, {"Content-Type": TYPES[extname(file)] ?? "application/octet-stream"});
		res.end(await readFile(file));
	} catch {
		res.writeHead(404).end();
	}
});

await new Promise((done) => server.listen(0, "127.0.0.1", done));
const {port} = /** @type {import("node:net").AddressInfo} */ (server.address());

const browser = await chromium.launch({channel: "chrome"});
try {
	// /_vercel/* only exists on Vercel (image optimisation, analytics); everything else must load
	const onVercelOnly = (url) => new URL(url).pathname.startsWith("/_vercel/");

	for (const [path, name] of RESUMES) {
		const page = await browser.newPage();
		const failed = [];
		page.on("requestfailed", (request) => {
			if (!onVercelOnly(request.url())) failed.push(request.url());
		});
		page.on("response", (response) => {
			if (response.status() >= 400 && !onVercelOnly(response.url())) failed.push(`${response.status()} ${response.url()}`);
		});

		await page.emulateMedia({media: "print"});
		const response = await page.goto(`http://127.0.0.1:${port}${path}`, {waitUntil: "networkidle"});
		if (!response?.ok()) throw new Error(`${path} answered ${response?.status()}`);
		await page.evaluate(() => document.fonts.ready);
		if (failed.length) throw new Error(`resources failed to load:\n  ${failed.join("\n  ")}`);

		const pdf = await page.pdf({preferCSSPageSize: true, printBackground: true});
		const out = join(root, name);
		await writeFile(out, pdf);
		await page.close();
		console.log(`${name}: ${(pdf.byteLength / 1024).toFixed(0)} KB → ${out}`);
	}
} finally {
	await browser.close();
	server.close();
}
