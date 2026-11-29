import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openPiece } from '../browser/harness';
import { serveFonts } from './fonts';

afterAll(closeHarness);

describe('the families of the captures', () => {
	it('come from the repo: a piece draws IBM Plex with Google out of reach', async () => {
		const missing: string[] = [];
		const page = await openPiece('CodeDisplay', {
			prepare: async (raw) => {
				// Whatever the repo does not serve never leaves the machine: the routes added last answer first
				await raw.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
				await serveFonts(raw, (url) => missing.push(url));
			}
		});
		try {
			const loaded = await page.evaluate(() =>
				[...document.fonts].filter((face) => face.status === 'loaded').map((face) => face.family.replaceAll('"', ''))
			);
			expect(loaded).toContain('IBM Plex Sans');
			expect(loaded).toContain('IBM Plex Mono');
			expect(missing).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('tells of a family or a weight it does not keep, instead of drawing the page without it', async () => {
		const asked = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@700&display=swap';
		const missing: string[] = [];
		const page = await openPiece('CodeDisplay', { prepare: (raw) => serveFonts(raw, (url) => missing.push(url)) });
		try {
			await page.raw.evaluate((href) => {
				const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href });
				return new Promise((resolve) => {
					link.onload = link.onerror = resolve;
					document.head.append(link);
				});
			}, asked);
			expect(missing).toEqual([asked]);
		} finally {
			await page.close();
		}
	});
});
