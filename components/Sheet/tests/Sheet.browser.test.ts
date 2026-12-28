import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openFixture, behaviorThemes } from '../../../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;
const closed = (page: Awaited<ReturnType<typeof openFixture>>) =>
	page.evaluate(() => (window as unknown as { __closed: boolean }).__closed);

describe('Sheet without a straight cut', () => {
	const below = () => {
		const s = getComputedStyle(document.querySelector('.t-sheet')!, '::after');
		return { content: s.content, top: s.top, height: s.height, background: s.backgroundColor, shadow: s.boxShadow };
	};

	it('carries its own surface from 1 px above its bottom edge on a phone and in a wide window', async () => {
		const phoneSheet = await openFixture('SheetFixture', phone);
		try {
			const sheet = await phoneSheet.rect('.t-sheet');
			const after = await phoneSheet.evaluate(below);
			expect(after.content).not.toBe('none');
			expect(parseFloat(after.top)).toBeCloseTo(sheet.height - 1, 0);
			expect(parseFloat(after.height)).toBeCloseTo(sheet.height, 0);
			expect(after.background).not.toBe('rgba(0, 0, 0, 0)');
		} finally {
			await phoneSheet.close();
		}
		const desktop = await openFixture('SheetFixture', { width: 1280, height: 800 });
		try {
			const after = await desktop.evaluate(below);
			expect(after.content).not.toBe('none');
			expect(after.background).not.toBe('rgba(0, 0, 0, 0)');
		} finally {
			await desktop.close();
		}
	});

	it('in dark has no lines on its sides: the veil already separates it', async () => {
		const page = await openFixture('SheetFixture', { ...phone, theme: 'dark' });
		try {
			const { shadow } = await page.evaluate(below);
			expect(shadow).toBe('none');
		} finally {
			await page.close();
		}
	});
});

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
			// A medium sheet sits a third of the screen less 24 down, and follows the finger from there.
			await page.raw.waitForFunction(() => Math.abs(parseFloat(getComputedStyle(document.querySelector('.t-sheet')!).transform.split(', ')[5]) - (760 / 3 - 24 + 80)) < 1);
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

	it.skipIf(!nativeTouch())('scrolls its content with the finger instead of moving an expanded sheet', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			const head = await page.rect('.t-sheet .t-sheet-head h4');
			await page.swipe({ x: head.left + head.width / 2, y: head.top + 4 }, { x: head.left + head.width / 2, y: head.top - 140 });
			await page.raw.waitForFunction(() => {
				const sheet = document.querySelector('.t-sheet')!;
				return sheet.getAnimations().length === 0 && Math.abs(sheet.getBoundingClientRect().top - 24) < 1;
			});
			const body = await page.rect('.t-sheet .body');
			const x = body.left + body.width / 2;
			await page.swipe({ x, y: body.top + 300 }, { x, y: body.top + 40 });
			expect(await page.evaluate(() => document.querySelector('.t-sheet .body')!.scrollTop)).toBeGreaterThan(100);
			expect(await closed(page)).toBe(false);
			expect((await page.style('.t-sheet', ['transform'])).transform).toBe('matrix(1, 0, 0, 1, 0, 0)');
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

describe('a tall sheet in a wide window', () => {
	it('fits inside the window, with the body scrolling and the close button in view', async () => {
		const page = await openFixture('SheetFixture', { width: 1280, height: 720 });
		try {
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			const sheet = await page.rect('.t-sheet');
			expect(Math.round(sheet.top)).toBe(240);
			await expect.poll(async () => Math.round((await page.rect('.t-sheet')).bottom)).toBe(720);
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

describe('Sheet with the form of the product and its button in the head', () => {
	it('submits with Enter in a single-line field, as it does when the button is pressed', async () => {
		const page = await openFixture('SheetFormFixture', { width: 390, height: 700 });
		try {
			const submitted = () => page.evaluate(() => (window as unknown as { __submitted: number }).__submitted);
			await page.raw.click('#name');
			await page.raw.keyboard.type('Ana');
			await page.raw.keyboard.press('Enter');
			expect(await submitted()).toBe(1);
			await page.raw.click('.t-sheet-head .t-iconbtn--primary');
			expect(await submitted()).toBe(2);
		} finally {
			await page.close();
		}
	});

	it('keeps the body as wide as the sheet, with the form of the product in it', async () => {
		const page = await openFixture('SheetFormFixture', { width: 390, height: 700 });
		try {
			expect(await page.raw.locator('.t-sheet > .body > form').count()).toBe(1);
			const body = await page.rect('.t-sheet .body');
			const sheet = await page.rect('.t-sheet');
			expect(Math.round(body.width)).toBe(Math.round(sheet.width));
		} finally {
			await page.close();
		}
	});

	for (const theme of behaviorThemes) {
		it(`draws the button over the accent with no shadow, and no fixed action, in ${theme}`, async () => {
			const page = await openFixture('SheetFormFixture', { theme, width: 390, height: 700 });
			try {
				const check = await page.style('.t-sheet-head .t-iconbtn--primary', ['backgroundColor', 'boxShadow', 'width', 'height']);
				expect(check.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
				expect(check.boxShadow).toBe('none');
				expect([check.width, check.height]).toEqual(['44px', '44px']);
				expect(await page.evaluate<number>(`document.querySelectorAll('.t-sheet .t-btn').length`)).toBe(0);
			} finally {
				await page.close();
			}
		});

		it(`reserves no room under the body for an action, as a sheet without a form, in ${theme}`, async () => {
			const withCheck = await openFixture('SheetFormFixture', { theme, width: 390, height: 700, touch: true });
			const without = await openFixture('SheetFixture', { theme, width: 390, height: 700, touch: true });
			try {
				const padding = (page: typeof withCheck) => page.style('.t-sheet .body', ['paddingBottom', 'marginBottom']);
				expect(await padding(withCheck)).toEqual(await padding(without));
			} finally {
				await withCheck.close();
				await without.close();
			}
		});
	}
});

describe('Sheet that is saving', () => {
	it('does not submit again with Enter while it is busy', async () => {
		const page = await openFixture('SheetFormFixture', { width: 390, height: 700, props: { busy: true } });
		try {
			await page.raw.click('#name');
			await page.raw.keyboard.press('Enter');
			await page.raw.click('.t-sheet-head .t-iconbtn--primary', { force: true });
			expect(await page.evaluate(() => (window as unknown as { __submitted: number }).__submitted)).toBe(0);
		} finally {
			await page.close();
		}
	});
});
