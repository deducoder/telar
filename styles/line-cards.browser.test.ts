import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844 } as const;

/** What a line of a list of cards looks like: its background, its corners, its padding, the line on top and where it sits. */
const card = (id: string) => {
	const line = document.getElementById(id)!;
	const style = getComputedStyle(line);
	const probe = document.createElement('div');
	probe.style.cssText = 'background:var(--surface-alt);border-radius:var(--radius-card)';
	line.parentElement!.append(probe);
	const want = getComputedStyle(probe);
	const expected = { background: want.backgroundColor, radius: want.borderTopLeftRadius };
	probe.remove();
	const box = line.getBoundingClientRect();
	return {
		background: style.backgroundColor,
		radius: style.borderTopLeftRadius,
		expected,
		padding: [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft],
		border: style.borderTopWidth,
		lineImage: style.backgroundImage,
		top: box.top,
		bottom: box.bottom,
		height: box.height
	};
};

for (const theme of ['light', 'dark'] as const) {
	describe(`the lines of an order that is adjusted, each a card of its own (${theme})`, () => {
		it('draws each line with its background and its corners, 8 apart, with no line between them', async () => {
			const page = await openFixture('LineCardsFixture', { ...phone, theme });
			try {
				const [one, two] = [await page.raw.evaluate(card, 'one'), await page.raw.evaluate(card, 'two')];
				for (const line of [one, two]) {
					expect([line.background, line.radius]).toEqual([line.expected.background, line.expected.radius]);
					expect(line.padding).toEqual(['12px', '16px', '12px', '16px']);
					expect([line.border, line.lineImage]).toEqual(['0px', 'none']);
				}
				expect(two.top - one.bottom).toBe(8);
				// The list itself has no background of its own: only its cards do
				expect(await page.raw.evaluate(() => getComputedStyle(document.getElementById('cards')!).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
			} finally {
				await page.close();
			}
		});

		it('keeps a line that ran out as tall as a line with its stepper, on its own card', async () => {
			const page = await openFixture('LineCardsFixture', { ...phone, theme });
			try {
				const [on, off] = [await page.raw.evaluate(card, 'one'), await page.raw.evaluate(card, 'off')];
				expect(off.background).toBe(off.expected.background);
				expect(Math.abs(on.height - off.height)).toBeLessThanOrEqual(0.5);
			} finally {
				await page.close();
			}
		});
	});
}
