import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';

afterAll(closeHarness);

const PHONE = { width: 390, height: 844, touch: true };

type Manual = Awaited<ReturnType<typeof openManual>>;

/** How strong the fade under the bars at the bottom is drawn in an example: 1 while content passes under them, 0 when it is off. */
const fade = async (page: Manual, demo: string) => {
	const body = page.raw.locator(`[data-demo="${demo}"] .t-screen-body`).first();
	await body.scrollIntoViewIfNeeded();
	await page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
	// It hangs from the highest bar of the screen
	return body.evaluate((one) => {
		const bar = [...one.parentElement!.querySelectorAll(':scope > :is(.t-tabbar-wrap, .t-sumbar-wrap, .t-actionbar)')].find(
			(each) => getComputedStyle(each, '::after').content !== 'none'
		);
		return bar ? Number(getComputedStyle(bar, '::after').opacity) : 0;
	});
};

const said = (page: Manual, section: string) =>
	page.raw.locator(`#${section}`).evaluate((heading) => heading.closest('section')?.textContent ?? heading.parentElement!.textContent!);

describe('the fade under the bars at the bottom in the manual', () => {
	it('shows it under the tab bar while the list passes under it and off at the end of the list, and says the rule', async () => {
		const page = await openManual('components/navigation', PHONE);
		try {
			expect(await fade(page, 'tab-screen')).toBe(1);
			expect(await fade(page, 'tab-screen-summary')).toBe(1);
			expect(await fade(page, 'tab-screen-end')).toBeCloseTo(0, 3);
			const text = await said(page, 'tab-screen');
			expect(text).toContain('se desvanece hacia el fondo de la página');
			expect(text).toContain('el desvanecido se apaga');
		} finally {
			await page.close();
		}
	}, 60000);

	it('shows it under the bottom action while the list passes under it and off at the end of the list, and says the rule', async () => {
		const page = await openManual('components/buttons', PHONE);
		try {
			expect(await fade(page, 'bottom-action-scroll')).toBe(1);
			expect(await fade(page, 'bottom-action-end')).toBeCloseTo(0, 3);
			const text = await said(page, 'bottom-action');
			expect(text).toContain('se desvanece hacia el fondo de la página');
			expect(text).toContain('el desvanecido se apaga');
		} finally {
			await page.close();
		}
	}, 60000);
});
