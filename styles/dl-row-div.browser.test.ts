import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

const LINE = ['borderTopWidth', 'backgroundImage', 'backgroundSize', 'backgroundPosition', 'paddingTop', 'flexWrap'] as const;

for (const theme of behaviorThemes) {
	describe(`a data row written as a div (${theme})`, () => {
		const open = () => openFixture('DataRowDivFixture', { theme, width: 390, height: 844 });

		it('draws one straight line above it, the same as a link row, with no border of a row of terms', async () => {
			const page = await open();
			try {
				const link = await page.style('#link2', [...LINE]);
				for (const id of ['div2', 'div3']) expect(await page.style(`#${id}`, [...LINE]), id).toEqual(link);
				expect((await page.style('#div1', ['borderTopWidth', 'backgroundImage'])), 'first row').toEqual({ borderTopWidth: '0px', backgroundImage: 'none' });
			} finally {
				await page.close();
			}
		});

		it('draws the line of the rows of terms and values where their text starts, with no border', async () => {
			const page = await open();
			try {
				const line = ['borderTopWidth', 'backgroundImage', 'backgroundSize', 'backgroundPosition', 'flexWrap'] as const;
				expect(await page.style('#term2', [...line])).toEqual({ borderTopWidth: '0px', backgroundImage: expect.stringContaining('linear-gradient('), backgroundSize: 'calc(100% - 16px) 1px', backgroundPosition: '8px 0px', flexWrap: 'wrap' });
				expect((await page.style('#term1', ['backgroundImage'])).backgroundImage, 'first row').toBe('none');
			} finally {
				await page.close();
			}
		});
	});
}
