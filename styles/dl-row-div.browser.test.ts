import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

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

		it('leaves the rows of terms and values with their border, as before', async () => {
			const page = await open();
			try {
				expect(await page.style('#term2', ['borderTopWidth', 'flexWrap'])).toEqual({ borderTopWidth: '1px', flexWrap: 'wrap' });
			} finally {
				await page.close();
			}
		});
	});
}
