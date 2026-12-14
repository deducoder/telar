import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const type = ['fontSize', 'lineHeight', 'fontFamily', 'fontWeight', 'marginTop', 'marginBottom'];

for (const theme of behaviorThemes) {
	describe(`a section head (${theme})`, () => {
		const open = () => openFixture('SectionHeadFixture', { theme, width: 390, height: 600 });

		it('titles a section at the size of a section, with what is at its right aligned to the title', async () => {
			const page = await open();
			try {
				const title = await page.style('#section > h4', type);
				expect(title).toEqual(await page.style('#plain', type));
				expect(title).toMatchObject({ fontSize: '20px', lineHeight: '28px', marginTop: '0px', marginBottom: '0px' });
				const heading = await page.rect('#section > h4');
				const button = await page.rect('#section > .t-iconbtn');
				expect(Math.abs(button.top + button.height / 2 - (heading.top + heading.height / 2))).toBeLessThanOrEqual(1);
				expect(button.height).toBe(44);
			} finally {
				await page.close();
			}
		});

		it('titles a page at the size it had', async () => {
			const page = await open();
			try {
				expect(await page.style('#page > h3', type)).toMatchObject({ fontSize: '28px', lineHeight: '36px', marginTop: '0px' });
				expect((await page.rect('#page')).height).toBe(44);
			} finally {
				await page.close();
			}
		});
	});
}
