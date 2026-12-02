import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;
type Page = Awaited<ReturnType<typeof openFixture>>;
const MEDIUM = 760 / 3; // a sheet at medium height shows its top at one third of the screen
const EXTENDED = 24;
const top = async (page: Page) => (await page.rect('.t-sheet')).top;
const full = async (page: Page) => (await page.attribute('.t-sheet', 'class'))?.includes('t-sheet--full') ?? false;
const settleAt = (page: Page, at: number) =>
	page.raw.waitForFunction((to) => Math.abs(document.querySelector('.t-sheet')!.getBoundingClientRect().top - to) < 1 && document.querySelector('.t-sheet')!.getAnimations().length === 0, at);
// No animation of the sheet running, wherever it ended.
const settle = (page: Page) => page.raw.waitForFunction(() => document.querySelector('.t-sheet')?.getAnimations().length === 0);
const closed = (page: Page) => page.evaluate(() => (window as unknown as { __closed: boolean }).__closed);

/** A finger slides the content of the sheet up from near the bottom of what is seen. */
async function slideContentUp(page: Page) {
	const body = await page.rect('.t-sheet .body');
	const x = body.left + body.width / 2;
	const from = Math.min(body.bottom, 760) - 40;
	await page.swipe({ x, y: from }, { x, y: from - 260 });
}

describe('the content of a half-height sheet', () => {
	it('slides up without the sheet changing its height', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			await settleAt(page, MEDIUM);
			const before = await page.rect('.t-sheet');
			await slideContentUp(page);
			await settle(page);
			expect(await top(page)).toBeCloseTo(MEDIUM, 0);
			expect(await full(page)).toBe(false);
			expect(await page.rect('.t-sheet')).toEqual(before);
			expect(await closed(page)).toBe(false);
		} finally {
			await page.close();
		}
	});

	it.skipIf(!nativeTouch())('scrolls to its end with the finger while the sheet stays at half height', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			await settleAt(page, MEDIUM);
			for (let slide = 0; slide < 8; slide++) await slideContentUp(page);
			const { scrollTop, end } = await page.evaluate(() => {
				const body = document.querySelector('.t-sheet .body')!;
				return { scrollTop: body.scrollTop, end: body.scrollHeight - body.clientHeight };
			});
			expect(end).toBeGreaterThan(0);
			expect(scrollTop).toBeCloseTo(end, 0);
			await settle(page);
			expect(await top(page)).toBeCloseTo(MEDIUM, 0);
			expect(await full(page)).toBe(false);
		} finally {
			await page.close();
		}
	});

	it('slides up without the sheet changing its height when it fits whole', async () => {
		const page = await openFixture('SheetFixture', { ...phone, props: { lines: 3 } });
		try {
			await settleAt(page, MEDIUM);
			const before = await page.rect('.t-sheet');
			await slideContentUp(page);
			await settle(page);
			expect(await top(page)).toBeCloseTo(MEDIUM, 0);
			expect(await full(page)).toBe(false);
			expect(await page.rect('.t-sheet')).toEqual(before);
		} finally {
			await page.close();
		}
	});

	it('is dragged up with a mouse without the sheet changing its height', async () => {
		const page = await openFixture('SheetFixture', { width: 360, height: 760 });
		try {
			await settleAt(page, MEDIUM);
			const body = await page.rect('.t-sheet .body');
			const x = body.left + body.width / 2;
			await page.raw.mouse.move(x, body.top + 60);
			await page.raw.mouse.down();
			await page.raw.mouse.move(x, body.top - 100, { steps: 8 });
			await page.raw.mouse.up();
			await settle(page);
			expect(await top(page)).toBeCloseTo(MEDIUM, 0);
			expect(await full(page)).toBe(false);
		} finally {
			await page.close();
		}
	});

	it('still expands when its handle is pulled up', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			await settleAt(page, MEDIUM);
			const grab = await page.rect('.t-sheet .grab');
			const x = grab.left + grab.width / 2;
			const y = grab.top + grab.height / 2;
			await page.swipe({ x, y }, { x, y: y - 160 });
			await settleAt(page, EXTENDED);
			expect(await full(page)).toBe(true);
			expect(await top(page)).toBeCloseTo(EXTENDED, 0);
		} finally {
			await page.close();
		}
	});
});
