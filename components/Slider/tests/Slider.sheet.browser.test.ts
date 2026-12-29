import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const texts = async (page: FixturePage) => Promise.all(['#open', '#one', '#both'].map((one) => page.raw.locator(one).textContent()));
const inside = async (page: FixturePage) => {
	await page.raw.locator('.t-slider').first().waitFor();
	await page.settled();
	return page.raw.locator('.t-slider-bar').evaluateAll((all) => all.map((one) => one.getBoundingClientRect().toJSON() as DOMRect));
};

describe.runIf(nativeTouch())('Slider in a sheet', () => {
	it.each([['one circle', 0], ['two', 1]] as const)('moves with a finger that goes sideways and a little down, and the sheet stays: %s', async (_, which) => {
		const page = await openFixture('SliderSheetFixture', { width: 390, height: 844, touch: true });
		try {
			const bar = (await inside(page))[which];
			const x = (at: number) => bar.left + 12 + (bar.width - 24) * at;
			const y = bar.top + 22;
			const finger = await page.finger();
			await finger.down({ x: x(0.2), y });
			for (let step = 1; step <= 10; step++) await finger.move({ x: x(0.2 + (0.4 * step) / 10), y: y + step * 6 });
			expect((await inside(page))[which].top).toBe(bar.top);
			await finger.up();
			await page.settled();
			expect((await inside(page))[which].top).toBe(bar.top);
			const [open, one, both] = await texts(page);
			expect(open).toBe('true');
			// The browser gives the way from where it knows that it is a drag
			const moved = Number(which ? both!.split(' ')[0] : one);
			expect(moved).toBeGreaterThan(50);
			expect(moved).toBeLessThanOrEqual(61);
		} finally {
			await page.close();
		}
	});

	it('lets a finger that goes down on it close the sheet, and does not move', async () => {
		const page = await openFixture('SliderSheetFixture', { width: 390, height: 844, touch: true });
		try {
			const bar = (await inside(page))[1];
			await page.swipe({ x: bar.left + 200, y: bar.top + 22 }, { x: bar.left + 203, y: bar.top + 422 });
			await expect.poll(async () => (await texts(page))[0]).toBe('false');
			expect((await texts(page))[2]).toBe('20 80');
		} finally {
			await page.close();
		}
	});
});
