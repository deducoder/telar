import { afterAll, describe, expect, it } from 'vitest';
import { chromiumWithout, closeHarness, currentEngine, openFixture } from '../../../tests/browser/harness';

chromiumWithout.push('--hide-scrollbars');
afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

const pieces = ['#page', '#summary', '#screen-summary', '#app-summary', '#tabs', '#action', '.t-toast'];

/** The two sides of the page and of each piece fixed to the screen, once nothing moves. */
const sides = async (page: Page) => {
	const found: Record<string, number[]> = {};
	for (const one of pieces) {
		const { left, right } = await page.rect(one);
		found[one] = [left, right].map((side) => Math.round(side * 100) / 100);
	}
	return found;
};
const barOf = (page: Page) => page.evaluate(() => window.innerWidth - document.documentElement.clientWidth);
const settled = (page: Page, layer: string) => page.raw.waitForFunction((layer) => document.querySelector(layer)?.getAnimations().length === 0, layer);

// WebKit opens as an iPhone, whose bar takes no width
describe.runIf(currentEngine() === 'chromium')('the page behind a layer, with a scroll bar that takes width', () => {
	// Wide, with the bars centered, and narrow, with the bars at their margin of 16
	for (const width of [1280, 420]) {
		for (const [button, layer] of [['#open-sheet', '.t-sheet'], ['#open-dialog', '.t-dialog']]) {
			it(`stays in its place, with what is fixed to the screen, when ${layer} opens and when it closes at ${width}`, async () => {
				const page = await openFixture('PageBarFixture', { width, height: 700 });
				try {
					await settled(page, '.t-toast');
					const before = await sides(page);
					expect(await barOf(page)).toBeGreaterThan(0);
					await page.raw.click(button);
					await settled(page, layer);
					expect(await barOf(page)).toBe(0);
					expect(await sides(page)).toEqual(before);
					// The veil covers the place of the bar too
					const veil = await page.rect('.t-veil');
					expect([veil.left, veil.right]).toEqual([0, width]);
					await page.raw.keyboard.press('Escape');
					await page.raw.waitForFunction(() => !document.querySelector('.t-veil'));
					expect(await barOf(page)).toBeGreaterThan(0);
					expect(await sides(page)).toEqual(before);
					expect(await page.evaluate(() => document.documentElement.style.getPropertyValue('--t-page-bar'))).toBe('');
				} finally {
					await page.close();
				}
			}, 30000);
		}
	}

	it('leaves the pieces inside the layer with no room for a bar', async () => {
		const page = await openFixture('PageBarFixture', { width: 420, height: 700 });
		try {
			await page.raw.click('#open-sheet');
			await settled(page, '.t-sheet');
			const [sheet, inside] = [await page.rect('.t-sheet'), await page.rect('#inside')];
			expect(inside.right).toBe(sheet.right);
		} finally {
			await page.close();
		}
	});

	it('leaves no room when the page has no bar to lose', async () => {
		const page = await openFixture('PageBarFixture', { width: 1280, height: 700, props: { height: '100px' } });
		try {
			const before = await sides(page);
			expect(await barOf(page)).toBe(0);
			await page.raw.click('#open-dialog');
			await settled(page, '.t-dialog');
			expect(await sides(page)).toEqual(before);
			expect(await page.evaluate(() => document.body.style.right)).toBe('0px');
		} finally {
			await page.close();
		}
	});
});
