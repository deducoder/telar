import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { exampleBox } from './drawn';

afterAll(closeHarness);

const PHONE = { width: 390, height: 844, touch: true };

type Manual = Awaited<ReturnType<typeof openManual>>;

/** How strong the fade under the bars at the bottom is drawn in an example: 1 while content passes under them, 0 when it is off. */
const fade = async (page: Manual, demo: string) => {
	const body = (await exampleBox(page.raw, demo)).locator('.t-screen-body').first();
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
		const page = await openManual('components/tab-screen', PHONE);
		try {
			expect(await fade(page, 'tab-screen')).toBe(1);
			expect(await fade(page, 'tab-screen-summary')).toBe(1);
			expect(await fade(page, 'tab-screen-end')).toBeCloseTo(0, 3);
			// The sentence of each example is over it
			expect(await page.raw.locator('#at-the-end').evaluate((heading) => heading.closest('section, body')!.textContent)).toContain('el desvanecido se apaga');
			expect(await page.raw.locator('body').textContent()).toContain('se desvanece hacia el fondo de la página');
		} finally {
			await page.close();
		}
	}, 60000);

	it('shows it under the bottom action while the list passes under it and off at the end of the list, and says the rule', async () => {
		const page = await openManual('components/buttons', PHONE);
		try {
			expect(await fade(page, 'bottom-action-scroll')).toBe(1);
			expect(await fade(page, 'bottom-action-end')).toBeCloseTo(0, 3);
			expect(await said(page, 'bottom-action')).toContain('el desvanecido se apaga');
			await exampleBox(page.raw, 'bottom-action-scroll');
			expect(await said(page, 'bottom-action')).toContain('se desvanece hacia el fondo de la página');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the examples of the manual that open at the end of a list', () => {
	/** Grows the list of an example once it is drawn, as a late font or image does, and says how far its end is from the bottom of its box. */
	const grown = async (page: Manual, demo: string) => {
		const box = (await exampleBox(page.raw, demo)).locator('.scroll').first();
		await box.scrollIntoViewIfNeeded();
		await box.evaluate((one) => {
			const last = one.querySelector('.t-screen-body .t-row:last-child')!;
			last.after(last.cloneNode(true), last.cloneNode(true), last.cloneNode(true));
		});
		await page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
		return box.evaluate((one) => Math.round(one.scrollHeight - one.clientHeight - one.scrollTop));
	};

	it('stay at the end when their list grows after they are drawn', async () => {
		for (const [path, demo] of [
			['components/tab-screen', 'tab-screen-end'],
			['components/buttons', 'bottom-action-end']
		]) {
			const page = await openManual(path, PHONE);
			try {
				expect(await grown(page, demo), demo).toBe(0);
			} finally {
				await page.close();
			}
		}
	}, 60000);
});
