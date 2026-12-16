import { afterAll, describe, expect, it } from 'vitest';
import type { Page } from 'playwright';
import { atRest, closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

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

	// An app installed on the home screen of an iPhone blurs a band at the top of its page, under the status bar, with or without a safe area:
	// at 16 the top edge of the toast was blurred there, at 40 it was sharp. In Safari, outside the app, it was sharp at 16. Neither engine
	// runs a page as installed, so the test answers the query for the display mode as an installed app does
	const installed = (page: Page) =>
		page.addInitScript(() => {
			const ask = window.matchMedia.bind(window);
			window.matchMedia = (query: string) => {
				const answer = ask(query);
				if (!/display-mode:\s*standalone/.test(query)) return answer;
				return { matches: true, media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false } as unknown as MediaQueryList;
			};
		});

	it('rests at 40 under the safe area in an app installed on the home screen, clear of the band iOS blurs under the status bar', async () => {
		const page = await openFixture('ToastFixture', { width: 390, height: 844, prepare: installed });
		try {
			await page.raw.waitForSelector('.t-toast');
			await page.raw.waitForFunction(atRest);
			expect(Math.round((await page.rect('.t-toast')).top)).toBe(40);
		} finally {
			await page.close();
		}
	});

	it('rests at 40 in an app opened from the home screen of an iPhone without a manifest, which iOS marks with navigator.standalone', async () => {
		const page = await openFixture('ToastFixture', {
			width: 390,
			height: 844,
			prepare: (raw) => raw.addInitScript(() => Object.defineProperty(navigator, 'standalone', { configurable: true, value: true }))
		});
		try {
			await page.raw.waitForSelector('.t-toast');
			await page.raw.waitForFunction(atRest);
			expect(Math.round((await page.rect('.t-toast')).top)).toBe(40);
		} finally {
			await page.close();
		}
	});

	it('rests at 16 under the safe area in the browser, where Safari draws no band over the page', async () => {
		const page = await openFixture('ToastFixture', { width: 390, height: 844 });
		try {
			await page.raw.waitForSelector('.t-toast');
			await page.raw.waitForFunction(atRest);
			expect(Math.round((await page.rect('.t-toast')).top)).toBe(16);
		} finally {
			await page.close();
		}
	});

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
