import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

/** Milliseconds from the start of `begin` until the tip can be seen, or -1 after two seconds. */
const timeToShow = (selector: string) => `(async (selector) => {
	const tip = document.querySelector(selector + ' .t-tip');
	const start = performance.now();
	while (performance.now() - start < 2000) {
		const style = getComputedStyle(tip);
		if (style.visibility === 'visible' && Number(style.opacity) > 0.99) return performance.now() - start;
		await new Promise((resolve) => requestAnimationFrame(resolve));
	}
	return -1;
})`;

describe('tooltip delay', () => {
	it('shows at 500 ms with a pointer, not a second later', async () => {
		const page = await openFixture('TooltipFixture');
		try {
			const waiting = page.raw.evaluate(`${timeToShow('#component')}('#component')`) as Promise<number>;
			await page.raw.hover('#component button');
			const shown = await waiting;
			expect(shown).toBeGreaterThan(450);
			expect(shown).toBeLessThan(800);
		} finally {
			await page.close();
		}
	});

	it('keeps the CSS rule of the form without the component, with its own wait', async () => {
		const page = await openFixture('TooltipFixture');
		try {
			const waiting = page.raw.evaluate(`${timeToShow('#plain')}('#plain')`) as Promise<number>;
			await page.raw.hover('#plain button');
			expect(await waiting).toBeGreaterThan(450);
		} finally {
			await page.close();
		}
	});

	it('shows at 500 ms when held with a finger', async () => {
		const page = await openFixture('TooltipFixture', { touch: true });
		try {
			const waiting = page.raw.evaluate(`${timeToShow('#component')}('#component')`) as Promise<number>;
			const box = await page.rect('#component button');
			const finger = await page.finger();
			await finger.down({ x: box.left + box.width / 2, y: box.top + box.height / 2 });
			const shown = await waiting;
			await finger.up();
			expect(shown).toBeGreaterThan(450);
			expect(shown).toBeLessThan(800);
		} finally {
			await page.close();
		}
	});
});
