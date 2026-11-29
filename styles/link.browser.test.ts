import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

/** Reads a computed color (`rgb()` or `color(srgb …)`) as [r, g, b, a] in 0..1. */
const toRgba = `(css) => {
	const numbers = css.match(/[\\d.]+/g).map(Number);
	const srgb = css.startsWith('color(');
	const [r, g, b] = srgb ? numbers.slice(0, 3) : numbers.slice(0, 3).map((n) => n / 255);
	const a = numbers.length > 3 ? numbers[3] : 1;
	return [r, g, b, a];
}`;

const measure = `(() => {
	const toRgba = ${toRgba};
	const light = (c) => {
		const f = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
		return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
	};
	const undo = document.querySelector('.t-toast button');
	const style = getComputedStyle(undo);
	const back = toRgba(getComputedStyle(document.querySelector('.t-toast')).backgroundColor);
	const text = toRgba(style.color);
	const [hi, lo] = [light(text), light(back)].sort((a, b) => b - a);
	return {
		background: style.backgroundColor,
		border: style.borderTopColor,
		underline: style.textDecorationLine,
		underlineColor: style.textDecorationColor,
		contrast: (hi + 0.05) / (lo + 0.05)
	};
})()`;

describe('the undo action of the toast', () => {
	for (const theme of behaviorThemes) {
		it(`is underlined text with no button chrome and a readable contrast (${theme})`, async () => {
			const page = await openFixture('ToastFixture', { theme });
			try {
				await page.raw.waitForSelector('.t-toast button');
				const undo = (await page.raw.evaluate(measure)) as {
					background: string;
					border: string;
					underline: string;
					underlineColor: string;
					contrast: number;
				};
				expect(undo.background).toBe('rgba(0, 0, 0, 0)');
				expect(undo.border).toBe('rgba(0, 0, 0, 0)');
				expect(undo.underline).toBe('underline');
				expect(undo.underlineColor).not.toBe('rgba(0, 0, 0, 0)');
				expect(undo.contrast).toBeGreaterThanOrEqual(4.5);
			} finally {
				await page.close();
			}
		});
	}

	it('makes any button with .t-link look like a link', async () => {
		const page = await openFixture('ToastFixture');
		try {
			const bare = await page.raw.evaluate(() => {
				const style = getComputedStyle(document.querySelector('#bare')!);
				return { background: style.backgroundColor, border: style.borderTopWidth, cursor: style.cursor };
			});
			expect(bare).toEqual({ background: 'rgba(0, 0, 0, 0)', border: '0px', cursor: 'pointer' });
		} finally {
			await page.close();
		}
	});
});
