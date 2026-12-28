import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { sectionsOfManual } from './manual/sections';

afterAll(closeHarness);

const index = sectionsOfManual();

describe('the sections the search of the manual knows', () => {
	it('are the ones every page draws, with the address and the title of each', async () => {
		const page = await openManual('start', { width: 1440, height: 900, reducedMotion: true });
		try {
			const base = new URL(page.raw.url());
			const wrong: Record<string, unknown> = {};
			const paths = Object.keys(index);
			expect(paths.length).toBeGreaterThan(30);
			for (const path of paths) {
				base.search = `?doc=${path}`;
				await page.raw.goto(base.href);
				await page.raw.waitForSelector('html[data-ready="1"]');
				const drawn = () =>
					page.raw.evaluate(() =>
						Array.from(document.querySelectorAll('main h2, main h3'))
							.filter((one) => !one.parentElement?.closest('[data-state], [data-theme], [data-demo], [data-stage]')?.closest('main'))
							.map((one) => {
								const clone = one.cloneNode(true) as HTMLElement;
								clone.querySelectorAll('a.anchor').forEach((anchor) => anchor.remove());
								return `${one.id} ${clone.textContent!.replace(/\s+/g, ' ').trim()}`;
							})
					);
				const wanted = index[path].map((one) => `${one.id} ${one.title}`);
				// The ids of a page are put once its headings are drawn
				await page.raw.waitForFunction(() => Array.from(document.querySelectorAll('main h2')).every((one) => one.closest('main [data-state], main [data-theme], main [data-demo], main [data-stage]') || one.id));
				const seen = await drawn();
				if (JSON.stringify(seen) !== JSON.stringify(wanted)) wrong[path] = { seen, wanted };
			}
			expect(wrong).toEqual({});
		} finally {
			await page.close();
		}
	}, 180000);

	for (const [name, size] of [['a desktop', { width: 1440, height: 900 }], ['a phone', { width: 390, height: 844, touch: true }]] as const) {
		for (const [text, path, id] of [
			['overprint', 'foundations/brand-palette', 'overprint-matrix'],
			['bar with progress', 'components/on-this-page', 'progress-bar']
		]) {
			it(`finds the section "${text}" by its name and opens its page there, on ${name}`, async () => {
				const page = await openManual('start', { ...size, reducedMotion: true });
				try {
					await page.raw.locator('header button[aria-label="Buscar"]').click();
					const palette = page.raw.locator('.t-palette');
					await palette.locator('input').fill(text);
					await palette.locator('a[role="option"]').first().click();
					await page.raw.waitForURL((url) => url.search.includes(`doc=${path}`) && url.hash === `#${id}`);
					await page.raw.waitForFunction((id) => {
						const box = document.getElementById(id)?.getBoundingClientRect();
						return box && box.top >= 0 && box.top < 200;
					}, id, { timeout: 10000 });
				} finally {
					await page.close();
				}
			}, 90000);
		}
	}

	it('opens a section of the page the person is already in', async () => {
		const page = await openManual('foundations/brand-palette', { width: 1440, height: 900, reducedMotion: true });
		try {
			await page.raw.locator('header button[aria-label="Buscar"]').click();
			await page.raw.locator('.t-palette input').fill('overprint');
			await page.raw.locator('.t-palette a[role="option"]').first().click();
			await page.raw.waitForFunction(() => {
				const box = document.getElementById('overprint-matrix')?.getBoundingClientRect();
				return location.hash === '#overprint-matrix' && box && box.top >= 0 && box.top < 200;
			}, undefined, { timeout: 10000 });
		} finally {
			await page.close();
		}
	}, 60000);
});
