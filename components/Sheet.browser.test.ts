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
