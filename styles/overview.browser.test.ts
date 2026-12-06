import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 1200 } as const;

for (const theme of behaviorThemes) {
	describe(`the overview card (${theme})`, () => {
		it('names the thing in sans and puts its three figures in three equal columns, each under its label', async () => {
			const page = await openFixture('OverviewFixture', { ...phone, theme });
			try {
				expect(await page.style('#active h4', ['fontWeight', 'fontSize', 'lineHeight'])).toMatchObject({ fontWeight: '500', fontSize: '16px', lineHeight: '22px' });
				const figures = await page.raw.locator('#active .t-figs > div').evaluateAll((cells) =>
					cells.map((cell) => {
						const box = cell.getBoundingClientRect();
						const label = cell.querySelector('dt')!;
						const value = cell.querySelector('dd')!;
						const [l, v] = [getComputedStyle(label), getComputedStyle(value)];
						return {
							left: box.left,
							width: Math.round(box.width),
							above: label.getBoundingClientRect().bottom <= value.getBoundingClientRect().top,
							label: `${l.fontSize}/${l.lineHeight}`,
							value: `${v.fontWeight} ${v.fontSize}/${v.lineHeight}`
						};
					})
				);
				expect(figures).toHaveLength(3);
				for (const figure of figures) expect(figure).toMatchObject({ width: figures[0].width, above: true, label: '13px/18px', value: '500 24px/32px' });
				expect(figures[1].left - figures[0].left - figures[0].width).toBeCloseTo(16, 0);
				const card = await page.rect('#active');
				const head = await page.rect('#active .t-card-head');
				const figs = await page.rect('#active .t-figs');
				expect(Math.round(figs.top - head.bottom)).toBe(20);
				expect(Math.round(card.bottom - figs.bottom)).toBe(20);
			} finally {
				await page.close();
			}
		});

		it('keeps the settings at the end of the head, 40 and plain, and gives a scheduled one a line instead of figures', async () => {
			const page = await openFixture('OverviewFixture', { ...phone, theme });
			try {
				for (const id of ['active', 'paused', 'scheduled', 'finished', 'long']) {
					const head = await page.rect(`#${id} .t-card-head`);
					const button = await page.rect(`#${id} .t-card-head > .t-iconbtn`);
					expect([Math.round(button.width), Math.round(button.height)], id).toEqual([40, 40]);
					expect(Math.round(head.right - button.right), id).toBe(-10);
				}
				expect(await page.raw.locator('#scheduled .t-figs').count()).toBe(0);
				const line = await page.style('#scheduled .t-card-sum', ['fontSize', 'lineHeight', 'color']);
				expect(line).toMatchObject({ fontSize: '15px', lineHeight: '22px', color: (await page.style('#active .t-figs dd', ['color'])).color });
			} finally {
				await page.close();
			}
		});

		it('takes a long name to two lines that end before the settings', async () => {
			const page = await openFixture('OverviewFixture', { ...phone, theme });
			try {
				const title = await page.rect('#long h4');
				const button = await page.rect('#long .t-card-head > .t-iconbtn');
				expect(Math.round(title.height)).toBe(44);
				expect(title.right).toBeLessThanOrEqual(button.left);
			} finally {
				await page.close();
			}
		});
	});
}
