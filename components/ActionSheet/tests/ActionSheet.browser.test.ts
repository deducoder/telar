import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

describe('ActionSheet with a finger', () => {
	it('closes when the finger drags it down', async () => {
		const page = await openFixture('ActionSheetFixture', { width: 360, height: 760, touch: true });
		try {
			expect(await page.evaluate(() => !!document.querySelector('[role="dialog"]'))).toBe(true);
			const head = await page.rect('.t-actsheet .t-sheet-head');
			const x = head.left + head.width / 2;
			await page.swipe({ x, y: head.top + 4 }, { x, y: head.top + 300 });
			// It goes down for 200 ms before it leaves the page.
			await page.raw.waitForFunction(() => !document.querySelector('[role="dialog"]'));
		} finally {
			await page.close();
		}
	});
});

describe('the action sheet let go', () => {
	/** Drags its head down `by` px and lets go, and says how it goes back: the curve and length of its transform. */
	async function letGo(reducedMotion: boolean, by = 40) {
		const page = await openFixture('ActionSheetFixture', { width: 360, height: 760, reducedMotion });
		await page.raw.waitForTimeout(500);
		const head = await page.rect('.t-actsheet .t-sheet-head');
		const x = head.left + head.width / 2;
		await page.raw.mouse.move(x, head.top + 4);
		await page.raw.mouse.down();
		await page.raw.mouse.move(x, head.top + 4 + by, { steps: 4 });
		// Held still for a moment, so letting go is slow and short: it stays open.
		await page.raw.waitForTimeout(300);
		const held = await page.evaluate<string>(`getComputedStyle(document.querySelector('.t-actsheet')).transform`);
		await page.raw.mouse.up();
		await page.raw.evaluate(() => new Promise(requestAnimationFrame));
		const back = await page.evaluate<{ easing: string; duration: string; spring: string; out: string; slide: string }>(`(() => {
			const sheet = getComputedStyle(document.querySelector('.t-actsheet'));
			const root = getComputedStyle(document.querySelector('.telar'));
			return { easing: sheet.transitionTimingFunction, duration: sheet.transitionDuration, spring: root.getPropertyValue('--spring').trim(), out: root.getPropertyValue('--ease-out').trim(), slide: root.getPropertyValue('--motion-slide').trim() };
		})()`);
		return { page, held, back };
	}
	/** A curve as the token writes it: the browser writes the stops of a linear() it computes, and spaces and leading zeros. */
	const flat = (curve: string) => curve.replace(/\s[\d.]+%/g, '').replace(/\s/g, '').replaceAll('0.', '.');

	it('goes back with the spring in --motion-slide when it does not close, as a sheet', async () => {
		const { page, held, back } = await letGo(false);
		try {
			expect(held).not.toBe('none');
			expect(flat(back.easing)).toBe(flat(back.spring));
			expect(back.duration).toBe(back.slide.endsWith('ms') ? `${parseFloat(back.slide) / 1000}s` : back.slide);
			expect(await page.evaluate(() => !!document.querySelector('[role="dialog"]'))).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('does not move dragged up', async () => {
		const { page, held } = await letGo(false, -40);
		try {
			expect(held).toBe('none');
		} finally {
			await page.close();
		}
	});

	it('goes back without a bounce with less motion', async () => {
		const { page, back } = await letGo(true);
		try {
			expect(flat(back.easing)).toBe(flat(back.out));
		} finally {
			await page.close();
		}
	});
});

describe('the option chosen in the action sheet', () => {
	const SECOND = '.t-actsheet>button:nth-of-type(2)';
	type Page = Awaited<ReturnType<typeof openFixture>>;

	/** A sheet whose exit lasts long enough to look at it while it leaves. */
	async function slow(props: Record<string, unknown> = {}) {
		const page = await openFixture('ActionSheetFixture', { width: 360, height: 760, touch: true, props: { states: true, ...props } });
		await page.raw.waitForSelector(SECOND);
		await page.raw.waitForTimeout(500);
		await page.evaluate(`document.querySelector('.telar').style.setProperty('--motion-exit', '1500ms')`);
		return page;
	}
	const marked = (page: Page) =>
		page.evaluate<string[]>(`[...document.querySelectorAll('.t-actsheet>button')].filter((b) => getComputedStyle(b).backgroundColor !== 'rgba(0, 0, 0, 0)').map((b) => b.textContent)`);
	const gone = (page: Page) => page.raw.waitForFunction(() => !document.querySelector('[role="dialog"]'));

	it('stays marked until the sheet is gone, and the action does not wait for it', async () => {
		const page = await slow();
		try {
			await page.raw.tap(SECOND);
			expect(await page.evaluate(`document.querySelector('#chosen').textContent`)).toBe('b');
			expect(await marked(page)).toEqual(['Second']);
			await page.raw.waitForTimeout(600);
			expect(await marked(page)).toEqual(['Second']);
			await gone(page);
		} finally {
			await page.close();
		}
	});

	it('is not marked when the sheet is opened again', async () => {
		const page = await slow();
		try {
			await page.raw.tap(SECOND);
			await gone(page);
			await page.raw.tap('#again');
			await page.raw.waitForSelector(SECOND);
			expect(await marked(page)).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('is not marked when the sheet is opened again while it is leaving', async () => {
		const page = await slow();
		try {
			await page.raw.tap(SECOND);
			await page.raw.waitForTimeout(200);
			// The veil that is leaving is over the button of the product, as a script of the product would not care.
			await page.evaluate(`document.querySelector('#again').click()`);
			await page.raw.waitForTimeout(100);
			expect(await page.evaluate(`!!document.querySelector('[role="dialog"]')`)).toBe(true);
			expect(await marked(page)).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('is not marked when the product keeps the sheet open', async () => {
		const page = await slow({ reopen: true });
		try {
			await page.raw.tap(SECOND);
			await page.raw.waitForTimeout(200);
			expect(await page.evaluate(`!!document.querySelector('[role="dialog"]')`)).toBe(true);
			expect(await marked(page)).toEqual([]);
		} finally {
			await page.close();
		}
	});
});
