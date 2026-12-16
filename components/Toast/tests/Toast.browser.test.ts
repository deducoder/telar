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

describe('Toast at rest', () => {
	// What the toast paints above its top edge, in px: the most any of its shadows rises (blur + spread - offset down). At 16 under the safe area,
	// anything that rises reaches the status bar, and Safari on an iPhone takes the color there as a blur over the toast
	const rise = `(() => {
		const shadow = getComputedStyle(document.querySelector('.t-toast')).boxShadow;
		if (shadow === 'none') return 0;
		return Math.max(...shadow.split(/,(?![^(]*\\))/).filter((layer) => !layer.includes('inset')).map((layer) => {
			const [, y = 0, blur = 0, spread = 0] = layer.replace(/(rgba?|color|oklch|lab)\\([^)]*\\)/g, '').trim().split(/\\s+/).map(parseFloat);
			return blur + spread - y;
		}));
	})()`;

	for (const theme of ['light', 'dark']) {
		it(`paints nothing above its top edge but its line, and is drawn by a hairline of the line color, in every tone (${theme})`, async () => {
			const page = await openFixture('ToastFixture', { theme, width: 360, height: 400 });
			try {
				await page.raw.waitForSelector('.t-toast');
				for (const tone of ['ok', 'info', 'error']) {
					await page.raw.evaluate(`(() => { const t = document.querySelector('.t-toast'); t.classList.remove('t-notice--ok', 't-notice--info', 't-notice--error'); t.classList.add('t-notice--${tone}'); })()`);
					// Only its sharp line of 1 px, nothing blurred
					expect(await page.raw.evaluate(rise), tone).toBeLessThanOrEqual(1);
					const { shadow, line } = await page.raw.evaluate(`(() => {
						const probe = document.createElement('i');
						probe.style.color = 'var(--line)';
						document.querySelector('.telar').append(probe);
						const line = getComputedStyle(probe).color;
						probe.remove();
						return { shadow: getComputedStyle(document.querySelector('.t-toast')).boxShadow, line };
					})()`);
					expect(shadow, tone).toBe(`${line} 0px 0px 0px 1px`);
				}
			} finally {
				await page.close();
			}
		});
	}
});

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
