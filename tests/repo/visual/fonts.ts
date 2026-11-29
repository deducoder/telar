import { existsSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from 'playwright';

const families = (file: string) => fileURLToPath(new URL(`./families/${file}`, import.meta.url));

/** The one stylesheet `families/` answers: the address of the harness page. A family or a weight added there needs its files. */
const SERVED =
	'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Serif:ital,wght@0,400;1,400&display=swap';

/**
 * Answers the requests of the page to Google Fonts with the files of `families/`: the latin subsets of the families the
 * harness page asks for, as Google served them, under the SIL Open Font License. A capture then depends neither on the
 * network nor on what Google serves that day. What the repo does not keep, another stylesheet or a font file, is not asked
 * outside: it is told to `onMissing`.
 */
export async function serveFonts(page: Page, onMissing: (url: string) => void): Promise<void> {
	// The files are read from another origin than the page, so the answers allow it, as Google's do
	const headers = { 'access-control-allow-origin': '*' };
	await page.route(/^https:\/\/fonts\.googleapis\.com\//, (route) => {
		const url = route.request().url();
		if (url === SERVED) return route.fulfill({ headers, contentType: 'text/css', body: readFileSync(families('families.css')) });
		onMissing(url);
		return route.abort();
	});
	await page.route(/^https:\/\/fonts\.gstatic\.com\//, (route) => {
		const url = route.request().url();
		const file = families(basename(new URL(url).pathname));
		if (existsSync(file)) return route.fulfill({ headers, contentType: 'font/woff2', body: readFileSync(file) });
		onMissing(url);
		return route.abort();
	});
}
