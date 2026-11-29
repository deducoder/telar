import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

/** Whether the tip of `selector` is shown: the page sets visibility and opacity at the moment the wait ends, whatever the fade takes. */
const isShown = (page: FixturePage, selector: string) =>
	page.raw.evaluate((selector) => {
		const tip = document.querySelector<HTMLElement>(selector + ' .t-tip')!;
		return tip.style.visibility === 'visible' && tip.style.opacity === '1';
	}, selector);

/** Takes the timers of the page into the test's hands: nothing waits for real time, `runFor` moves it. */
async function controlTime(page: FixturePage) {
	await page.raw.clock.install({ time: 0 });
	await page.raw.clock.pauseAt(1000);
}

describe('tooltip delay', () => {
	it('shows at 500 ms with a pointer, not a second later', async () => {
		const page = await openFixture('TooltipFixture');
		try {
			await controlTime(page);
			await page.raw.hover('#component button');
			await page.raw.clock.runFor(499);
			expect(await isShown(page, '#component')).toBe(false);
			await page.raw.clock.runFor(1);
			expect(await isShown(page, '#component')).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('keeps the CSS rule of the form without the component, with its own wait', async () => {
		const page = await openFixture('TooltipFixture');
		try {
			await page.raw.hover('#plain button');
			// The CSS-only form waits with a transition delay, not a timer: pause it and move it to 499 ms and to 500 ms.
			const visibility = (at: number) =>
				page.raw.evaluate((at) => {
					const tip = document.querySelector('#plain .t-tip')!;
					const running = tip.getAnimations();
					for (const animation of running) {
						animation.pause();
						animation.currentTime = at;
					}
					return { count: running.length, visibility: getComputedStyle(tip).visibility };
				}, at);
			expect((await visibility(499)).visibility).toBe('hidden');
			expect((await visibility(500)).visibility).toBe('visible');
		} finally {
			await page.close();
		}
	});

	it('shows at 500 ms when held with a finger', async () => {
		const page = await openFixture('TooltipFixture', { touch: true });
		try {
			await controlTime(page);
			const box = await page.rect('#component button');
			const finger = await page.finger();
			await finger.down({ x: box.left + box.width / 2, y: box.top + box.height / 2 });
			await page.raw.clock.runFor(499);
			expect(await isShown(page, '#component')).toBe(false);
			await page.raw.clock.runFor(1);
			expect(await isShown(page, '#component')).toBe(true);
			await finger.up();
		} finally {
			await page.close();
		}
	});
});
