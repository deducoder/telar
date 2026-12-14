import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844 } as const;

/** The places and colors of the row and its dots, with the colors of the text and of its veil for comparison. */
const read = () => {
	// What is seen of a dot: its box, with its move, less the right edge of its clip
	const seen = (span: Element) => {
		const box = span.getBoundingClientRect();
		const [, right = 0] = getComputedStyle(span).clipPath.replace(/^inset\(|round.*$|\)$/g, '').trim().split(/\s+/).map(parseFloat);
		return { left: box.left, right: box.right - right, width: box.width - right, height: box.height };
	};
	const resolve = (css: string) => {
		const probe = document.createElement('i');
		probe.style.backgroundColor = css;
		document.querySelector('.telar')!.append(probe);
		const value = getComputedStyle(probe).backgroundColor;
		probe.remove();
		return value;
	};
	const rect = (el: Element) => el.getBoundingClientRect();
	const row = document.getElementById('row')!;
	const dots = document.getElementById('dots')!;
	const spans = [...dots.children];
	return {
		row: { width: rect(row).width - parseFloat(getComputedStyle(row).paddingLeft) - parseFloat(getComputedStyle(row).paddingRight), bottom: rect(row).bottom, center: (rect(row).left + rect(row).right) / 2 },
		cards: [...row.children].map((card) => rect(card).width),
		snap: getComputedStyle(row).scrollSnapStop,
		dots: { top: rect(dots).top, center: (seen(spans[0]).left + seen(spans.at(-1)!).right) / 2, gaps: spans.slice(1).map((span, at) => seen(span).left - seen(spans[at]).right) },
		spans: spans.map((span) => ({ width: seen(span).width, height: seen(span).height, color: getComputedStyle(span).backgroundColor, transition: getComputedStyle(span).transitionDuration })),
		text: resolve('var(--text)'),
		veil: resolve('color-mix(in srgb,var(--text) 24%,transparent)')
	};
};

for (const theme of behaviorThemes) {
	describe(`a full-width row with its position dots (${theme})`, () => {
		it('slides one card at a time, each as wide as the row, and stops at every card', async () => {
			const page = await openFixture('DotsStyleFixture', { ...phone, theme });
			try {
				const { row, cards, snap } = await page.raw.evaluate(read);
				for (const width of cards) expect(Math.round(width)).toBe(Math.round(row.width));
				expect(snap).toBe('always');
			} finally {
				await page.close();
			}
		});

		it('puts one dot per card centered 12 under the row: the current one 20 long in the color of the text, the others 8 in its veil', async () => {
			const page = await openFixture('DotsStyleFixture', { ...phone, theme });
			try {
				const { row, dots, spans, text, veil } = await page.raw.evaluate(read);
				expect(Math.round(dots.top - row.bottom)).toBe(12);
				expect(Math.abs(dots.center - row.center)).toBeLessThanOrEqual(1);
				expect(dots.gaps.map(Math.round)).toEqual([8, 8]);
				expect(spans.map(({ width, height, color }) => [Math.round(width), Math.round(height), color])).toEqual([
					[20, 8, text],
					[8, 8, veil],
					[8, 8, veil]
				]);
				expect(spans[0].transition).not.toBe('0s');
			} finally {
				await page.close();
			}
		});

		it('changes the current dot with no motion when motion is reduced', async () => {
			const page = await openFixture('DotsStyleFixture', { ...phone, theme, reducedMotion: true });
			try {
				const { spans } = await page.raw.evaluate(read);
				expect(spans.map((span) => span.transition)).toEqual(['0s', '0s', '0s']);
			} finally {
				await page.close();
			}
		});
	});
}
