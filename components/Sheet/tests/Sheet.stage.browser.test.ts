import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;
type Page = Awaited<ReturnType<typeof openFixture>>;
const MEDIUM = 760 / 3; // a sheet at medium height shows its top at one third of the screen
const EXTENDED = 24;
const closed = (page: Page) => page.evaluate(() => (window as unknown as { __closed: boolean }).__closed);
const top = async (page: Page) => (await page.rect('.t-sheet')).top;
const settle = (page: Page) => page.raw.waitForFunction(() => document.querySelector('.t-sheet')?.getAnimations().length === 0);
const settleAt = (page: Page, at: number) =>
	page.raw.waitForFunction((to) => Math.abs(document.querySelector('.t-sheet')!.getBoundingClientRect().top - to) < 1 && document.querySelector('.t-sheet')!.getAnimations().length === 0, at);

async function dragHead(page: Page, by: number, finish = true) {
	const head = await page.rect('.t-sheet .t-sheet-head h4');
	const x = head.left + head.width / 2;
	const y = head.top + 4;
	const finger = await page.finger();
	await finger.down({ x, y });
	for (let step = 1; step <= 6; step++) await finger.move({ x, y: y + (by * step) / 6 });
	if (finish) await finger.up();
	return finger;
}

describe('a sheet on a phone', () => {
	it('opens at two thirds of the screen with a lot of content', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			expect(await top(page)).toBeCloseTo(MEDIUM, 0);
		} finally {
			await page.close();
		}
	});

	it('opens at the same height with a little content', async () => {
		const page = await openFixture('SheetMotionFixture', phone);
		try {
			await page.raw.click('#open');
			await settle(page);
			expect(await top(page)).toBeCloseTo(MEDIUM, 0);
		} finally {
			await page.close();
		}
	});

	it('expands to 24 from the top when its header is pulled up, without changing its height', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			// The box a hand moves at medium is as tall as an expanded sheet; at rest a medium one stops at the bottom edge (Sheet.rest)
			const finger = await dragHead(page, -140, false);
			const height = (await page.rect('.t-sheet')).height;
			await finger.up();
			await settleAt(page, EXTENDED);
			expect((await page.rect('.t-sheet')).height).toBeCloseTo(height, 0);
			expect(await closed(page)).toBe(false);
		} finally {
			await page.close();
		}
	});

	it('goes back to medium, and does not close, when an extended sheet is pulled down', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			await dragHead(page, -140);
			await settleAt(page, EXTENDED);
			await dragHead(page, 200);
			await settleAt(page, MEDIUM);
			expect(await closed(page)).toBe(false);
		} finally {
			await page.close();
		}
	});

	it('returns to medium when it is let go near, and closes when it is let go far', async () => {
		const near = await openFixture('SheetFixture', phone);
		try {
			await dragHead(near, 40);
			await settleAt(near, MEDIUM);
			expect(await closed(near)).toBe(false);
		} finally {
			await near.close();
		}
		const far = await openFixture('SheetFixture', phone);
		try {
			await dragHead(far, 300);
			expect(await closed(far)).toBe(true);
		} finally {
			await far.close();
		}
	});

	it('resists when an extended sheet is pulled further up, and returns to extended', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			await dragHead(page, -140);
			await settleAt(page, EXTENDED);
			const finger = await dragHead(page, -120, false);
			expect(await top(page)).toBeGreaterThan(EXTENDED - 120 / 2);
			expect(await top(page)).toBeLessThan(EXTENDED);
			await finger.up();
			await settleAt(page, EXTENDED);
		} finally {
			await page.close();
		}
	});

	it('moves only with transform: no height animates and the height is the same at medium and extended', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			const finger = await dragHead(page, -140, false);
			const during = await page.raw.evaluate(`document.querySelector('.t-sheet').getAnimations().map((one) => one.transitionProperty ?? one.effect.getKeyframes().map((k) => Object.keys(k).join()).join())`);
			expect(JSON.stringify(during)).not.toMatch(/height|max-height|top/);
			const held = (await page.rect('.t-sheet')).height;
			await finger.up();
			await settleAt(page, EXTENDED);
			expect((await page.rect('.t-sheet')).height).toBeCloseTo(held, 0);
		} finally {
			await page.close();
		}
	});

	it('keeps the button of the product in the head, which moves with the sheet, at medium and extended', async () => {
		const page = await openFixture('SheetFormFixture', phone);
		try {
			const check = async () => page.rect('.t-sheet-head .t-iconbtn--primary');
			const head = async () => page.rect('.t-sheet-head');
			const medium = await check();
			expect(medium.top).toBeGreaterThanOrEqual((await head()).top);
			expect(medium.bottom).toBeLessThanOrEqual((await head()).bottom);
			await dragHead(page, -140);
			await settleAt(page, EXTENDED);
			const extended = await check();
			expect(extended.top).toBeLessThan(medium.top - 100);
			expect(extended.bottom).toBeLessThanOrEqual((await head()).bottom);
		} finally {
			await page.close();
		}
	});

	it('closes with one tap right after it was let go', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			await dragHead(page, 40);
			await page.raw.tap('.t-sheet-head button');
			await page.raw.waitForFunction(() => !document.querySelector('.t-sheet'));
			expect(await closed(page)).toBe(true);
		} finally {
			await page.close();
		}
	});
});

describe('a sheet dragged with a mouse', () => {
	it('keeps following the pointer after it leaves the header, until it is let go', async () => {
		const page = await openFixture('SheetFixture', { width: 360, height: 760 });
		try {
			const head = await page.rect('.t-sheet .t-sheet-head h4');
			const x = head.left + head.width / 2;
			await page.raw.mouse.move(x, head.top + 4);
			await page.raw.mouse.down();
			await page.raw.mouse.move(x, head.top + 40, { steps: 4 });
			await page.raw.mouse.move(x, head.top + 300, { steps: 6 });
			expect(await top(page)).toBeGreaterThan(MEDIUM + 250);
			await page.raw.mouse.up();
		} finally {
			await page.close();
		}
	});
});
