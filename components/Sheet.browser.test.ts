import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;
const closed = (page: Awaited<ReturnType<typeof openFixture>>) =>
	page.evaluate(() => (window as unknown as { __closed: boolean }).__closed);

describe('Sheet with a finger', () => {
	it('follows the finger from the handle', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			const grab = await page.rect('.t-sheet .grab');
			const at = { x: grab.left + grab.width / 2, y: grab.top + grab.height / 2 };
			const finger = await page.finger();
			await finger.down(at);
			await finger.move({ x: at.x, y: at.y + 40 });
			await finger.move({ x: at.x, y: at.y + 80 });
			await page.raw.waitForFunction(() => getComputedStyle(document.querySelector('.t-sheet')!).transform.endsWith(', 80)'));
			await finger.up();
		} finally {
			await page.close();
		}
	});

	it('closes when the finger drags the header down', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			const head = await page.rect('.t-sheet .t-sheet-head h4');
			await page.swipe({ x: head.left + head.width / 2, y: head.top + 4 }, { x: head.left + head.width / 2, y: head.top + 320 });
			expect(await closed(page)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('expands when the finger drags the header up', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			const head = await page.rect('.t-sheet .t-sheet-head h4');
			const x = head.left + head.width / 2;
			await page.swipe({ x, y: head.top + 4 }, { x, y: head.top - 140 });
			expect(await page.attribute('.t-sheet', 'class')).toContain('t-sheet--full');
		} finally {
			await page.close();
		}
	});

	it('scrolls its content with the finger instead of moving the sheet', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			const body = await page.rect('.t-sheet .body');
			const x = body.left + body.width / 2;
			await page.swipe({ x, y: body.top + body.height - 40 }, { x, y: body.top + 40 });
			expect(await page.evaluate(() => document.querySelector('.t-sheet .body')!.scrollTop)).toBeGreaterThan(100);
			expect(await closed(page)).toBe(false);
			expect((await page.style('.t-sheet', ['transform'])).transform).toBe('none');
		} finally {
			await page.close();
		}
	});

	it('drags the sheet when the finger pulls down on its content scrolled to the top', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			const body = await page.rect('.t-sheet .body');
			const x = body.left + body.width / 2;
			await page.swipe({ x, y: body.top + 20 }, { x, y: body.top + 360 });
			expect(await closed(page)).toBe(true);
		} finally {
			await page.close();
		}
	});
});

describe('a tall sheet on desktop', () => {
	it('fits inside the window, with the body scrolling and the close button in view', async () => {
		const page = await openFixture('SheetFixture', { width: 1280, height: 720 });
		try {
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			const sheet = await page.rect('.t-sheet');
			expect(sheet.height).toBeLessThanOrEqual(720 - 48 + 0.5);
			expect(sheet.top).toBeGreaterThanOrEqual(0);
			expect(sheet.bottom).toBeLessThanOrEqual(720);
			const close = await page.rect('.t-sheet-head .t-iconbtn');
			expect(close.top).toBeGreaterThanOrEqual(0);
			expect(close.bottom).toBeLessThanOrEqual(720);
			const body = await page.evaluate(() => {
				const element = document.querySelector('.t-sheet > .body') as HTMLElement;
				return { scrolls: element.scrollHeight > element.clientHeight, overflow: getComputedStyle(element).overflowY };
			});
			expect(body).toEqual({ scrolls: true, overflow: 'auto' });
		} finally {
			await page.close();
		}
	});
});
