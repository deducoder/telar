import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`HeadPill (${theme})`, () => {
		// A Menu and an IconButton wrap their button in a box of their own, at either end of the pill
		for (const width of [390, 1280]) {
			it(`measures the same with the buttons of the product at ${width} wide, also inside a Menu or an IconButton`, async () => {
				const page = await openFixture('HeadPillComponentFixture', { width, height: 844, theme });
				try {
					const read = (id: string) =>
						page.raw.locator(`${id} .t-headpill`).evaluate((pill) => {
							const box = pill.getBoundingClientRect();
							return {
								pill: [box.right, box.width, box.height].map(Math.round),
								buttons: [...pill.querySelectorAll('.t-iconbtn')].map((one) => {
									const [at, style] = [one.getBoundingClientRect(), getComputedStyle(one)];
									return [...[at.left - box.left, at.top - box.top, at.width, at.height].map(Math.round), style.paddingLeft, style.paddingRight];
								})
							};
						});
					const byhand = await read('#byhand');
					const one = width < 1024 ? 44 : 40;
					expect(byhand).toEqual({ pill: [width - 16, 2 * one + 8, one], buttons: [[0, 0, one, one, '0px', '0px'], [one + 8, 0, one, one, '0px', '0px']] });
					for (const id of ['#own', '#own-menu', '#own-menu-first', '#own-tip', '#own-tip-first']) expect(await read(id), id).toEqual(byhand);
				} finally {
					await page.close();
				}
			});

			it(`opens the Menu of the product under its button at ${width} wide, and tells which option was chosen`, async () => {
				const page = await openFixture('HeadPillComponentFixture', { width, height: 844, theme });
				try {
					await page.raw.locator('#own-menu').getByRole('button', { name: 'Más opciones' }).click();
					expect(await page.raw.getByRole('dialog').count()).toBe(0);
					await page.raw.locator('#own-menu').getByRole('menuitem', { name: 'Compartir' }).click();
					await page.raw.waitForFunction(() => document.querySelector('#chosen')!.textContent === 'share');
				} finally {
					await page.close();
				}
			});
		}
	});
}
