import type { Page, Route } from 'playwright';

const svg = (width: number, height: number, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;

/** Photos that say with their colors which part of them is seen: green is the middle, red and blue the two ends. `clear` has nothing but a thin green line at its top. */
const PHOTOS: Record<string, string> = {
	wide: svg(300, 100, '<rect width="100" height="100" fill="#f00"/><rect x="100" width="100" height="100" fill="#0f0"/><rect x="200" width="100" height="100" fill="#00f"/>'),
	tall: svg(100, 300, '<rect width="100" height="100" fill="#f00"/><rect y="100" width="100" height="100" fill="#0f0"/><rect y="200" width="100" height="100" fill="#00f"/>'),
	clear: svg(100, 100, '<rect width="100" height="4" fill="#0f0"/>')
};

/** Answers `/photos/<name>.svg` from here: `broken` is not found, and one in `held` waits until its function is called. */
export async function servePhotos(page: Page, held: Record<string, Promise<void>> = {}): Promise<void> {
	await page.route('**/photos/*.svg', async (route: Route) => {
		const name = /photos\/(\w+)\.svg/.exec(route.request().url())![1];
		await held[name];
		await (name in PHOTOS ? route.fulfill({ contentType: 'image/svg+xml', headers: { 'cache-control': 'max-age=3600' }, body: PHOTOS[name] }) : route.fulfill({ status: 404, body: '' }));
	});
}
