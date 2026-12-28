import { Buffer } from "node:buffer";
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { writeFile as writeFileAsync } from "fs/promises";

export async function writeFile(file, content) {
	await mkdir(dirname(file), {recursive: true});
	return writeFileAsync(file, content);
}

// repository metadata if needed
// `https://api.github.com/repos/${repository}.json` repository metadata

/** Content of the page's <meta> tags, keyed by their property, name or itemprop. */
export function parseMeta(html) {
	const meta = {};
	for (const [tag] of html.matchAll(/<meta\b(?:"[^"]*"|'[^']*'|[^'">])*>/gi)) {
		const attributes = {};
		for (const [, name, double, single, bare] of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) {
			attributes[name.toLowerCase()] = double ?? single ?? bare;
		}
		const key = attributes.property ?? attributes.name ?? attributes.itemprop;
		if (key && attributes.content) meta[key.toLowerCase()] ??= attributes.content.replace(/&(?:amp|#38|#x26);/gi, '&');
	}
	return meta;
}

export async function downloadOgImage(url, fileName) {
	const page = await fetch(url);
	if (!page.ok) {
		throw new Error(`HTTP error! status for ${url} code: ${page.status}`);
	}

	const metadata = parseMeta(await page.text());
	const image = metadata['og:image'] || metadata['twitter:image'] || metadata['image'];
	const ogImage = image && new URL(image, page.url).href;

	if (ogImage) {
		const response = await fetch(ogImage);
		if (!response.ok) {
			throw new Error(`HTTP error! status for ${ogImage} code: ${response.status}`);
		}

		const buffer = Buffer.from(await response.arrayBuffer());
		await writeFile(fileName, buffer);
	}
}