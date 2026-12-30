import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844, touch: true } as const;
const size = (box: { width: number; height: number }) => ({ width: Math.round(box.width), height: Math.round(box.height) });

for (const theme of behaviorThemes) {
	describe(`HeadPill (${theme})`, () => {
		it('measures as the pill written by hand, and so does each of its buttons', async () => {
			const page = await openFixture('HeadPillComponentFixture', { ...phone, theme });
			try {
				const pill = size(await page.rect('#own .t-headpill'));
				expect(pill).toEqual(size(await page.rect('#byhand .t-headpill')));
				expect(pill).toEqual({ width: 96, height: 44 });
				for (const nth of [1, 2]) {
					const action = size(await page.rect(`#own .t-headpill > :nth-child(${nth})`));
					expect(action).toEqual(size(await page.rect(`#byhand .t-headpill > :nth-child(${nth})`)));
					expect(action).toEqual({ width: 44, height: 44 });
				}
				// The pill ends at the same place of the head, to the right of its title
				expect(Math.round((await page.rect('#own .t-headpill')).right)).toBe(Math.round((await page.rect('#byhand .t-headpill')).right));
			} finally {
				await page.close();
			}
		});

		it('draws the Menu of the product as one more half, and tells which option was chosen', async () => {
			const page = await openFixture('HeadPillComponentFixture', { ...phone, theme });
			try {
				expect(size(await page.rect('#own-menu .t-headpill'))).toEqual({ width: 96, height: 44 });
				expect(size(await page.rect('#own-menu .t-headpill > * > .t-iconbtn'))).toEqual({ width: 44, height: 44 });
				expect(Math.round((await page.rect('#own-menu .t-headpill')).right)).toBe(Math.round((await page.rect('#byhand .t-headpill')).right));
				await page.raw.locator('#own-menu').getByRole('button', { name: 'Más opciones' }).tap();
				await page.raw.locator('#own-menu').getByRole('menuitem', { name: 'Duplicar' }).tap();
				await page.raw.waitForFunction(() => document.querySelector('#chosen')!.textContent === 'copy');
			} finally {
				await page.close();
			}
		});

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
