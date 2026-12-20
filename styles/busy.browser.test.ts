import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`the busy button (${theme})`, () => {
		it('keeps the fill, the height and the color of the button at rest', async () => {
			const page = await openFixture('BusyFixture', { theme });
			try {
				const rest = await page.style('#rest', ['backgroundColor', 'color', 'opacity', 'paddingLeft', 'paddingRight', 'borderTopColor']);
				const busy = await page.style('#busy', ['backgroundColor', 'color', 'opacity', 'paddingLeft', 'paddingRight', 'borderTopColor']);
				expect(busy).toEqual(rest);
				expect(Math.round((await page.rect('#busy')).height)).toBe(Math.round((await page.rect('#rest')).height));
				expect(Math.round((await page.rect('#busy')).width)).toBe(Math.round((await page.rect('#rest')).width));
			} finally {
				await page.close();
			}
		});

		it('draws the spin 20 px, 2 px border in currentColor, right side transparent, one turn in 800 ms', async () => {
			const page = await openFixture('BusyFixture', { theme });
			try {
				const spin = await page.style('.t-spin', ['width', 'height', 'borderTopWidth', 'borderTopColor', 'borderRightColor', 'animationName', 'animationDuration']);
				const color = (await page.style('#busy', ['color'])).color;
				expect(spin.width).toBe('20px');
				expect(spin.height).toBe('20px');
				expect(spin.borderTopWidth).toBe('2px');
				expect(spin.borderTopColor).toBe(color);
				expect(spin.borderRightColor).toBe('rgba(0, 0, 0, 0)');
				expect(spin.animationName).toBe('t-spin');
				expect(spin.animationDuration).toBe('0.8s');
			} finally {
				await page.close();
			}
		});

		it('stands still with reduced motion: nothing repeats', async () => {
			const page = await openFixture('BusyFixture', { theme, reducedMotion: true });
			try {
				const spin = await page.style('.t-spin', ['animationName']);
				expect(spin.animationName).toBe('none');
			} finally {
				await page.close();
			}
		});

		it('ignores the pointer and shows the default cursor', async () => {
			const page = await openFixture('BusyFixture', { theme });
			try {
				const busy = await page.style('#busy', ['pointerEvents', 'cursor']);
				expect(busy).toEqual({ pointerEvents: 'none', cursor: 'default' });
			} finally {
				await page.close();
			}
		});
	});
}

describe('the times of the loading pieces', () => {
	it('come from the motion tokens: a beat of the skeleton in --motion-pulse and a turn of the spin in --motion-spin', async () => {
		const page = await openFixture('BusyFixture');
		try {
			expect(await page.variable('.telar', '--motion-pulse')).toBe('1600ms');
			expect(await page.variable('.telar', '--motion-spin')).toBe('800ms');
			await page.raw.evaluate(() => {
				const telar = document.querySelector<HTMLElement>('.telar')!;
				telar.style.setProperty('--motion-pulse', '2s');
				telar.style.setProperty('--motion-spin', '1s');
			});
			expect((await page.style('#skel', ['animationDuration'])).animationDuration).toBe('2s');
			expect((await page.style('.t-spin', ['animationDuration'])).animationDuration).toBe('1s');
		} finally {
			await page.close();
		}
	});
});
