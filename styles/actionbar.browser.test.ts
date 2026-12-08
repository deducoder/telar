import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

// The bottom action (`t-actionbar`): the one primary of a screen, fixed at its foot
const phone = { width: 390, height: 844, touch: true } as const;

for (const theme of behaviorThemes) {
	describe(`the bottom action (${theme})`, () => {
		it('is a block primary of 56, centered up to 432, resting 24 from the bottom on the line of the tab bar', async () => {
			for (const width of [390, 1024]) {
				const page = await openFixture('ActionBarFixture', { ...phone, width, theme });
				try {
					const action = await page.rect('#action');
					expect(Math.round(action.height)).toBe(56);
					expect(Math.round(action.width)).toBe(Math.min(432, width - 32));
					expect(Math.abs(action.left + action.width / 2 - width / 2)).toBeLessThanOrEqual(1);
					expect(Math.round(844 - action.bottom)).toBe(24);
				} finally {
					await page.close();
				}
			}
			const tabs = await openFixture('TabScreenFixture', { ...phone, theme });
			try {
				expect(Math.round(844 - (await tabs.rect('.t-tabbar-wrap')).bottom)).toBe(24);
			} finally {
				await tabs.close();
			}
		});

		it('carries its shadow, and the last element of a long list stops 24 above it', async () => {
			const page = await openFixture('ActionBarFixture', { ...phone, theme });
			try {
				const look = await page.style('#action', ['boxShadow']);
				if (theme === 'light') expect(look.boxShadow).not.toBe('none');
				await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
				await page.raw.waitForTimeout(100);
				const last = await page.rect('#list > :last-child');
				const action = await page.rect('#action');
				expect(Math.round(action.top - last.bottom)).toBe(24);
			} finally {
				await page.close();
			}
		});

		it('looks half and without shadow when quiet, and still responds to a tap', async () => {
			const page = await openFixture('ActionBarFixture', { ...phone, theme, props: { mode: 'quiet' } });
			try {
				const look = await page.style('#action', ['opacity', 'boxShadow']);
				expect(look.opacity).toBe('0.5');
				expect(look.boxShadow).toBe('none');
				await page.raw.locator('#action').click();
				expect(await page.raw.textContent('#taps')).toBe('1');
			} finally {
				await page.close();
			}
		});

		it('looks half and without shadow when disabled, and does not respond', async () => {
			const page = await openFixture('ActionBarFixture', { ...phone, theme, props: { mode: 'disabled' } });
			try {
				const look = await page.style('#action', ['opacity', 'boxShadow']);
				expect(look.opacity).toBe('0.5');
				expect(look.boxShadow).toBe('none');
				await page.raw.locator('#action').click({ force: true });
				expect(await page.raw.textContent('#taps')).toBe('0');
			} finally {
				await page.close();
			}
		});
	});
}
