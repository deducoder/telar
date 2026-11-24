import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../tests/repo/browser/harness';

afterAll(closeHarness);

/** A phone with a toast on it and a clock of the page that only moves when the test says so. */
async function phone(options: { undo?: string; tone?: string; reducedMotion?: boolean; theme?: 'light' | 'dark' } = {}) {
	const { undo, tone, ...rest } = options;
	const page = await openFixture('ToastGestureFixture', { touch: true, width: 360, height: 640, ...rest, props: { ...(undo && { undo }), ...(tone && { tone }) } });
	await page.raw.clock.install({ time: 0 });
	await page.raw.clock.pauseAt(1000);
	await page.raw.evaluate(() => (document.querySelector('#show') as HTMLElement).click());
	await page.raw.waitForSelector('.t-toast');
	// The entry of the toast (150 ms of the document's own timeline) ends before anything is pressed.
	await page.raw.waitForFunction(() => document.querySelector('.t-toast')!.getAnimations().length === 0, undefined, { polling: 50 });
	return page;
}

const log = (page: FixturePage) => page.raw.evaluate(() => (window as unknown as { __toast: { dismissed: number[]; undone: number } }).__toast);
const center = async (page: FixturePage, selector = '.t-toast > span') => {
	const box = await page.rect(selector);
	return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};
const held = (page: FixturePage) => page.raw.evaluate(() => document.querySelector('.t-toast')!.classList.contains('is-held'));

describe('a toast held with a finger', () => {
	it('stops its time and shows the held state while the finger is on it', async () => {
		const page = await phone();
		try {
			expect(await held(page)).toBe(false);
			const finger = await page.finger();
			await finger.down(await center(page));
			expect(await held(page)).toBe(true);
			// Far past its 6 s with Deshacer: it is still here.
			await page.raw.clock.runFor(20_000);
			expect((await log(page)).dismissed).toEqual([]);
			expect(await page.raw.locator('.t-toast').count()).toBe(1);
			await finger.up();
			expect(await held(page)).toBe(false);
		} finally {
			await page.close();
		}
	});
});
