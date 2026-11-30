import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`Toast with Deshacer (${theme})`, () => {
		it('draws the action as an underlined text button with the rule of 07 Feedback', async () => {
			const page = await openFixture('ToastFixture', { theme, width: 360, height: 400 });
			try {
				await page.raw.waitForSelector('.t-toast button');
				const undo = await page.style('.t-toast button', ['paddingLeft', 'paddingRight', 'marginRight', 'textDecorationLine', 'textDecorationThickness', 'textUnderlineOffset']);
				expect(undo).toEqual({
					paddingLeft: '12px',
					paddingRight: '12px',
					marginRight: '-12px',
					textDecorationLine: 'underline',
					textDecorationThickness: '1px',
					textUnderlineOffset: '4px'
				});
				expect(await page.raw.locator('.t-toast button.t-btn.t-btn--text').count()).toBe(1);
				expect(Math.round((await page.rect('.t-toast button')).height)).toBe(44);
			} finally {
				await page.close();
			}
		});
	});
}

describe('toast level', () => {
	const levels = `(() => {
		const z = (selector) => getComputedStyle(document.querySelector(selector)).zIndex;
		return { toast: z('.t-toast'), veil: z('.t-veil'), sheet: z('.t-sheet') };
	})()`;

	it('is above an open sheet and its veil', async () => {
		const page = await openFixture('LayersFixture', { width: 360, height: 760 });
		try {
			await page.raw.click('#open-sheet');
			await page.raw.evaluate(`document.querySelector('#show-toast').click()`);
			await page.raw.waitForSelector('.t-toast');
			const { toast, veil, sheet } = await page.raw.evaluate(levels);
			expect(Number(toast)).toBeGreaterThan(Number(sheet));
			expect(Number(toast)).toBeGreaterThan(Number(veil));
		} finally {
			await page.close();
		}
	});

	it('follows --z-toast, so a product changes the level without !important', async () => {
		const page = await openFixture('LayersFixture', { width: 360, height: 760 });
		try {
			await page.raw.evaluate(`document.documentElement.style.setProperty('--z-toast', '9')`);
			await page.raw.click('#show-toast');
			await page.raw.waitForSelector('.t-toast');
			expect((await page.style('.t-toast', ['zIndex'])).zIndex).toBe('9');
		} finally {
			await page.close();
		}
	});
});
