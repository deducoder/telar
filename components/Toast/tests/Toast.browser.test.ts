import { afterAll, describe, expect, it } from 'vitest';
import type { Page } from 'playwright';
import { atRest, closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

describe('Toast at rest', () => {
	// An app installed on the home screen of an iPhone blurs a band at the top of its page, under the status bar, with or without a safe area:
	// at 16 the top edge of the toast was blurred there, at 40 it was sharp. In Safari, outside the app, it was sharp at 16. Neither engine
	// runs a page as installed, so the test answers the query for the display mode as an installed app does
	const installed = (page: Page) =>
		page.addInitScript(() => {
			const ask = window.matchMedia.bind(window);
			window.matchMedia = (query: string) => {
				const answer = ask(query);
				if (!/display-mode:\s*standalone/.test(query)) return answer;
				return { matches: true, media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false } as unknown as MediaQueryList;
			};
		});

	it('rests at 40 under the safe area in an app installed on the home screen, clear of the band iOS blurs under the status bar', async () => {
		const page = await openFixture('ToastFixture', { width: 390, height: 844, prepare: installed });
		try {
			await page.raw.waitForSelector('.t-toast');
			await page.raw.waitForFunction(atRest);
			expect(Math.round((await page.rect('.t-toast')).top)).toBe(40);
		} finally {
			await page.close();
		}
	});

	it('rests at 40 in an app opened from the home screen of an iPhone without a manifest, which iOS marks with navigator.standalone', async () => {
		const page = await openFixture('ToastFixture', {
			width: 390,
			height: 844,
			prepare: (raw) => raw.addInitScript(() => Object.defineProperty(navigator, 'standalone', { configurable: true, value: true }))
		});
		try {
			await page.raw.waitForSelector('.t-toast');
			await page.raw.waitForFunction(atRest);
			expect(Math.round((await page.rect('.t-toast')).top)).toBe(40);
		} finally {
			await page.close();
		}
	});

	for (const width of [390, 1280]) {
		it(`is as wide as its content and centered, and never wider than the screen less 16 on each side (${width})`, async () => {
			const page = await openFixture('ToastFixture', { width, height: 844 });
			try {
				await page.raw.waitForSelector('.t-toast');
				await page.raw.waitForFunction(atRest);
				const short = await page.rect('.t-toast');
				expect(short.width).toBeLessThan(300);
				expect(Math.abs(short.left + short.width / 2 - width / 2)).toBeLessThanOrEqual(0.5);
				await page.raw.evaluate(() => (document.querySelector('.t-toast span')!.textContent = 'Un aviso tan largo que no cabe en el ancho de la pantalla de un teléfono'));
				const long = await page.rect('.t-toast');
				expect(long.width).toBe(Math.min(width - 32, 432));
				expect(Math.abs(long.left + long.width / 2 - width / 2)).toBeLessThanOrEqual(0.5);
			} finally {
				await page.close();
			}
		});
	}

	it('rests at 16 under the safe area in the browser, where Safari draws no band over the page', async () => {
		const page = await openFixture('ToastFixture', { width: 390, height: 844 });
		try {
			await page.raw.waitForSelector('.t-toast');
			await page.raw.waitForFunction(atRest);
			expect(Math.round((await page.rect('.t-toast')).top)).toBe(16);
		} finally {
			await page.close();
		}
	});
});
