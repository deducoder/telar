import { afterAll, describe, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** Where everything is in each place, from the corner of the place: its own size, its texts and its buttons, without what shows the name. */
const measured = (page: FixturePage, way: string) =>
	page.raw.evaluate((way) => {
		const places = [...document.querySelectorAll<HTMLElement>(`#${way} [data-place]`)];
		return Object.fromEntries(
			places.map((place) => {
				const from = place.getBoundingClientRect();
				const parts = [...place.querySelectorAll<HTMLElement>('*')].filter((one) => !one.closest('.t-tip, svg') && !one.matches('.t-tipwrap, .t-tipped') && one.getClientRects().length);
				const at = (one: Element) => {
					const { left, top, width, height } = one.getBoundingClientRect();
					return [one.tagName, left - from.left, top - from.top, width, height].map((side) => (typeof side === 'number' ? Math.round(side * 10) / 10 : side));
				};
				const styled = [...place.querySelectorAll('.t-iconbtn')].map((one) => {
					const { position, zIndex, padding, backgroundColor } = getComputedStyle(one);
					return [padding, backgroundColor, place.matches('.t-row--open') && [position, zIndex]];
				});
				return [place.dataset.place!, { size: [from.width, from.height].map(Math.round), parts: parts.map(at), styled }];
			})
		);
	}, way);

for (const theme of behaviorThemes) {
	describe(`an icon button in the pieces that arrange it (${theme})`, () => {
		it.each(['own', 'wrapped', 'wrapped-own'])('is as the one written by hand in each of them: %s', async (way) => {
			const page = await openFixture('IconButtonPlacesFixture', { theme, width: 390, height: 900 });
			try {
				const [byhand, own] = [await measured(page, 'byhand'), await measured(page, way)];
				expect(Object.keys(byhand).length).toBeGreaterThan(10);
				for (const place of Object.keys(byhand)) expect(own[place], place).toEqual(byhand[place]);
			} finally {
				await page.close();
			}
		});

		it('looks the same as a button and as a link in each form, 44 or 48 when it is large', async () => {
			const page = await openFixture('IconButtonPlacesFixture', { theme, width: 390, height: 900 });
			try {
				const forms = await page.raw.evaluate(() =>
					[...document.querySelectorAll('#forms .t-iconbtn')].map((one) => {
						const { left, top, width, height } = one.getBoundingClientRect();
						const icon = one.querySelector('svg')!.getBoundingClientRect();
						const { display, margin, padding, border, borderRadius, backgroundColor, color, boxShadow, opacity, cursor, textDecorationLine, outlineStyle } = getComputedStyle(one);
						return { tag: one.tagName, looks: { size: [width, height], icon: [icon.left - left, icon.top - top, icon.width, icon.height], display, margin, padding, border, borderRadius, backgroundColor, color, boxShadow, opacity, cursor, textDecorationLine, outlineStyle } };
					})
				);
				expect(forms.length).toBe(14);
				for (let at = 0; at < forms.length; at += 2) {
					expect([forms[at].tag, forms[at + 1].tag]).toEqual(['BUTTON', 'A']);
					expect(forms[at + 1].looks).toEqual(forms[at].looks);
					expect(forms[at].looks.size).toEqual(at === 12 ? [48, 48] : [44, 44]);
				}
			} finally {
				await page.close();
			}
		});

		it('is touched over the row that opens its item', async () => {
			const page = await openFixture('IconButtonPlacesFixture', { theme, width: 390, height: 900 });
			try {
				for (const way of ['own', 'wrapped', 'wrapped-own']) await page.raw.locator(`#${way} [data-place="row that opens"] .t-iconbtn`).click();
				expect(await page.attribute('.telar', 'data-touched')).toBe('own wrapped wrapped-own');
			} finally {
				await page.close();
			}
		});
	});
}
