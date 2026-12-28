import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`the place of a photo that is missing (${theme})`, () => {
		it('has the size and the corner of the photo, and the image icon of 32 in the secondary color at its center, on a soft fill', async () => {
			const page = await openFixture('PhotoEmptyFixture', { theme });
			try {
				const [empty, full, icon] = [await page.rect('#empty'), await page.rect('#full'), await page.rect('#empty .t-ico')];
				expect([Math.round(empty.width), Math.round(empty.height)]).toEqual([Math.round(full.width), Math.round(full.height)]);
				expect(await page.style('#empty', ['borderTopLeftRadius'])).toEqual(await page.style('#full', ['borderTopLeftRadius']));
				expect(Math.round(icon.width)).toBe(32);
				expect(Math.abs(icon.left + icon.width / 2 - (empty.left + empty.width / 2))).toBeLessThan(1);
				expect(Math.abs(icon.top + icon.height / 2 - (empty.top + empty.height / 2))).toBeLessThan(1);
				const want = await page.raw.evaluate(() => {
					const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
					probe.style.cssText = 'color:var(--text-muted);background:color-mix(in srgb,var(--text) 5%,transparent)';
					const { color, backgroundColor } = getComputedStyle(probe);
					const read = { color, backgroundColor };
					probe.remove();
					return read;
				});
				expect(await page.style('#empty', ['color', 'backgroundColor'])).toEqual(want);
			} finally {
				await page.close();
			}
		});

		it('is a thumb of 48, in a row or out of it, and the text starts on the same line with or without its photo', async () => {
			const page = await openFixture('PhotoEmptyFixture', { theme });
			try {
				for (const id of ['#loose', '#thumb', '#no-thumb']) {
					const thumb = await page.rect(id);
					expect([Math.round(thumb.width), Math.round(thumb.height)], id).toEqual([48, 48]);
				}
				expect((await page.rect('#without')).left).toBe((await page.rect('#with')).left);
			} finally {
				await page.close();
			}
		});
	});
}
