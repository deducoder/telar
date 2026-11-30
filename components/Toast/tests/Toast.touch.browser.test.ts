import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { closeHarness, nativeTouch } from '../../../tests/repo/browser/harness';
import { center, held, log, phone, settled, slide, top } from '../../../tests/repo/browser/toast';

afterAll(closeHarness);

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

	it('counts again what it had left once it is let go', async () => {
		const page = await phone();
		try {
			await page.raw.clock.runFor(1000);
			const finger = await page.finger();
			await finger.down(await center(page));
			await page.raw.clock.runFor(30_000);
			await finger.up();
			// 6 s with Deshacer, 1 s gone: 5 s are left.
			await page.raw.clock.runFor(4999);
			expect((await log(page)).dismissed).toEqual([]);
			await page.raw.clock.runFor(1);
			expect((await log(page)).dismissed).toEqual([1]);
		} finally {
			await page.close();
		}
	});

	it('never counts less than 2 s after it is let go, even if it had less left', async () => {
		const page = await phone();
		try {
			await page.raw.clock.runFor(5800);
			const finger = await page.finger();
			await finger.down(await center(page));
			await finger.up();
			// 200 ms were left: it gets 2 s.
			await page.raw.clock.runFor(1999);
			expect((await log(page)).dismissed).toEqual([]);
			await page.raw.clock.runFor(1);
			expect((await log(page)).dismissed).toEqual([1]);
		} finally {
			await page.close();
		}
	});
});

describe('a finger on a toast: a touch or a drag', () => {
	it('keeps the browser from taking the swipe for a scroll', async () => {
		const page = await phone();
		try {
			expect((await page.style('.t-toast', ['touchAction'])).touchAction).toBe('none');
		} finally {
			await page.close();
		}
	});

	it('is a touch below 8 px, so Deshacer still works, and a drag from there on', async () => {
		const page = await phone();
		try {
			const rest = await top(page);
			const undo = await center(page, '.t-toast button');
			// 12 px is a drag: it moves the toast and Deshacer is not pressed.
			const drag = await page.finger();
			await drag.down(undo);
			await slide(page, drag, { x: undo.x, y: undo.y - 12 });
			expect(await top(page)).toBeCloseTo(rest - 12, 1);
			await page.raw.clock.runFor(300);
			await drag.up();
			await settled(page);
			expect((await log(page)).undone).toBe(0);
			expect(await top(page)).toBe(rest);
			// 5 px is a hand that did not stay still: a touch.
			const finger = await page.finger();
			await finger.down(undo);
			await slide(page, finger, { x: undo.x, y: undo.y - 5 });
			expect(await top(page)).toBe(rest);
			await finger.up();
			// WebKit cannot send the tap a real finger makes after lifting; the touch itself is what it shows.
			if (nativeTouch()) {
				expect((await log(page)).undone).toBe(1);
				expect((await log(page)).dismissed).toEqual([1]);
			}
		} finally {
			await page.close();
		}
	});

	it('follows the finger one to one upward once it has moved more than 8 px', async () => {
		const page = await phone();
		try {
			const rest = await top(page);
			const at = await center(page);
			const finger = await page.finger();
			await finger.down(at);
			await slide(page, finger, { x: at.x, y: at.y - 8 });
			expect(await top(page)).toBe(rest);
			await slide(page, finger, { x: at.x, y: at.y - 9 });
			expect(await top(page)).toBeCloseTo(rest - 9, 1);
			await slide(page, finger, { x: at.x, y: at.y - 31 });
			expect(await top(page)).toBeCloseTo(rest - 31, 1);
			await slide(page, finger, { x: at.x, y: at.y - 9 });
			expect(await top(page)).toBeCloseTo(rest - 9, 1);
			await finger.up();
		} finally {
			await page.close();
		}
	});
});

describe('a toast dragged down', () => {
	it('resists: it goes a third of what the finger goes, 12 px at most', async () => {
		const page = await phone();
		try {
			const rest = await top(page);
			const at = await center(page);
			const finger = await page.finger();
			await finger.down(at);
			await slide(page, finger, { x: at.x, y: at.y + 9 });
			expect(await top(page)).toBeCloseTo(rest + 3, 1);
			await slide(page, finger, { x: at.x, y: at.y + 30 });
			expect(await top(page)).toBeCloseTo(rest + 10, 1);
			await slide(page, finger, { x: at.x, y: at.y + 36 });
			expect(await top(page)).toBeCloseTo(rest + 12, 1);
			await slide(page, finger, { x: at.x, y: at.y + 120 });
			expect(await top(page)).toBeCloseTo(rest + 12, 1);
			// Back up past where it was put down, it goes one to one again.
			await slide(page, finger, { x: at.x, y: at.y - 40 });
			expect(await top(page)).toBeCloseTo(rest - 40, 1);
			await finger.up();
		} finally {
			await page.close();
		}
	});
});

describe('a toast with Deshacer taken away with the finger', () => {
	it('accepts what was done, like its time running out: only its button undoes', async () => {
		const page = await phone();
		try {
			const at = await center(page);
			const finger = await page.finger();
			await finger.down(at);
			await slide(page, finger, { x: at.x, y: at.y - 20 });
			await slide(page, finger, { x: at.x, y: at.y - 50 });
			await finger.up();
			expect(await log(page)).toEqual({ dismissed: [1], undone: 0 });
		} finally {
			await page.close();
		}
	});

	it('gives the same answer as its time running out', async () => {
		const page = await phone();
		try {
			await page.raw.clock.runFor(6000);
			expect(await log(page)).toEqual({ dismissed: [1], undone: 0 });
		} finally {
			await page.close();
		}
	});
});

describe('a toast on a desktop or with a screen reader', () => {
	it('has no gestures with the mouse: pressing and dragging it does nothing', async () => {
		const page = await phone({ touch: false, width: 1280 });
		try {
			const rest = await top(page);
			const at = await center(page);
			await page.raw.mouse.move(at.x, at.y);
			await page.raw.mouse.down();
			expect(await held(page)).toBe(false);
			await page.raw.mouse.move(at.x, at.y - 60, { steps: 6 });
			expect(await top(page)).toBe(rest);
			await page.raw.mouse.up();
			expect(await log(page)).toEqual({ dismissed: [], undone: 0 });
			expect(await page.raw.locator('.t-toast').count()).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('stops with the pointer over it and goes on when it leaves, with what it had left', async () => {
		const page = await phone({ touch: false, width: 1280 });
		try {
			const at = await center(page);
			await page.raw.clock.runFor(5800);
			await page.raw.mouse.move(at.x, at.y);
			await page.raw.clock.runFor(30_000);
			expect((await log(page)).dismissed).toEqual([]);
			await page.raw.mouse.move(at.x, 500);
			await page.raw.clock.runFor(199);
			expect((await log(page)).dismissed).toEqual([]);
			await page.raw.clock.runFor(1);
			expect((await log(page)).dismissed).toEqual([1]);
		} finally {
			await page.close();
		}
	});

	it('stops with the focus on it, is announced as a status and reaches Deshacer with the keyboard', async () => {
		const page = await phone({ touch: false, width: 1280 });
		try {
			expect(await page.attribute('.t-toast', 'role')).toBe('status');
			// The toast is the first thing of the page, so the first Tab goes to Deshacer.
			await page.raw.keyboard.press('Tab');
			expect(await page.raw.evaluate(() => document.activeElement?.textContent)).toBe('Deshacer');
			await page.raw.clock.runFor(30_000);
			expect((await log(page)).dismissed).toEqual([]);
			await page.raw.keyboard.press('Enter');
			expect(await log(page)).toEqual({ dismissed: [1], undone: 1 });
		} finally {
			await page.close();
		}
	});
});

describe('after a drag', () => {
	it('lets the next click on Deshacer through: the cancelled one is only the click the drag leaves', async () => {
		const page = await phone();
		try {
			const undo = await center(page, '.t-toast button');
			const finger = await page.finger();
			await finger.down(undo);
			await slide(page, finger, { x: undo.x, y: undo.y - 20 });
			await page.raw.clock.runFor(300);
			await finger.up();
			await settled(page);
			expect((await log(page)).undone).toBe(0);
			// The browser sent no click for that drag; the keyboard does press Deshacer.
			await page.raw.keyboard.press('Tab');
			await page.raw.keyboard.press('Enter');
			expect(await log(page)).toEqual({ dismissed: [1], undone: 1 });
		} finally {
			await page.close();
		}
	});
});

describe('a second finger on a toast', () => {
	it('is ignored: the first finger keeps the toast and its lift is the one that ends the hold', async () => {
		const page = await phone();
		try {
			const rest = await top(page);
			const at = await center(page);
			const finger = await page.finger();
			await finger.down(at);
			await slide(page, finger, { x: at.x, y: at.y - 20 });
			const other = (type: string, y: number) =>
				page.raw.evaluate(
					([name, clientY]) => {
						const toast = document.querySelector('.t-toast')!;
						toast.dispatchEvent(new PointerEvent(name as string, { pointerId: 99, pointerType: 'touch', isPrimary: false, clientX: 100, clientY: clientY as number, bubbles: true }));
					},
					[type, y]
				);
			await other('pointerdown', at.y + 100);
			await other('pointermove', at.y + 300);
			expect(await top(page)).toBeCloseTo(rest - 20, 1);
			await other('pointerup', at.y + 300);
			expect(await held(page)).toBe(true);
			expect(await top(page)).toBeCloseTo(rest - 20, 1);
			await slide(page, finger, { x: at.x, y: at.y - 25 });
			await expect.poll(() => top(page)).toBeCloseTo(rest - 25, 1);
			await page.raw.clock.runFor(300);
			await finger.up();
			await expect.poll(() => held(page)).toBe(false);
		} finally {
			await page.close();
		}
	});
});

describe('on a page that scrolls', () => {
	/** Sends the touch events a finger makes, where it was put down, and tells whether the page could not scroll for each move. */
	const events = (page: Parameters<typeof held>[0], steps: string[]) =>
		page.raw.evaluate((list) => {
			const target = document.querySelector('.t-toast > span')!;
			return list.map((type) => {
				const event = new Event(type, { bubbles: true, cancelable: true });
				target.dispatchEvent(event);
				return event.defaultPrevented;
			});
		}, steps);

	it('cancels the scroll of the page from the first move of a finger put down on the toast, not its start', async () => {
		const page = await phone({ tall: true });
		try {
			// touchstart is not cancelled: that would kill the tap on Deshacer.
			expect(await events(page, ['touchstart', 'touchmove', 'touchmove', 'touchend'])).toEqual([false, true, true, false]);
			// A move of a finger that was not put down on the toast is the page's.
			expect(await events(page, ['touchmove'])).toEqual([false]);
		} finally {
			await page.close();
		}
	});

	it.skipIf(!nativeTouch())('does not scroll the page behind when the toast is dragged up, and Deshacer still takes a tap', async () => {
		const page = await phone({ tall: true });
		try {
			const at = await center(page);
			await page.swipe({ x: at.x, y: at.y }, { x: at.x, y: at.y - 80 });
			expect(await page.raw.evaluate(() => window.scrollY)).toBe(0);
			await page.raw.evaluate(() => (document.querySelector('#show') as HTMLElement).click());
			await page.raw.waitForSelector('.t-toast');
			await settled(page);
			const undo = await center(page, '.t-toast button');
			const finger = await page.finger();
			await finger.down(undo);
			await finger.up();
			expect((await log(page)).undone).toBe(1);
		} finally {
			await page.close();
		}
	});
});

describe('a long press on a phone', () => {
	it('does not select the text or open the callout of iOS, and Deshacer still takes its touch', async () => {
		const page = await phone();
		try {
			const style = await page.style('.t-toast', ['userSelect', 'webkitUserSelect']);
			expect(style.userSelect).toBe('none');
			expect(style.webkitUserSelect).toBe('none');
			// Only iOS reads the callout: Chromium drops it, so it is read where it is written.
			const css = readFileSync(fileURLToPath(new URL('../../../styles/telar.css', import.meta.url)), 'utf8');
			expect(css).toMatch(/\.t-toast\{[^}]*-webkit-touch-callout:none/);
		} finally {
			await page.close();
		}
	});

	it('goes on counting when the browser cancels the hold, as when it is let go', async () => {
		const page = await phone();
		try {
			const at = await center(page);
			await page.raw.clock.runFor(5900);
			await page.raw.evaluate(() => document.addEventListener('pointerdown', (event) => ((window as unknown as { __id: number }).__id = event.pointerId), true));
			const finger = await page.finger();
			await finger.down(at);
			await expect.poll(() => held(page)).toBe(true);
			await page.raw.evaluate(() => {
				const id = (window as unknown as { __id: number }).__id;
				document.querySelector('.t-toast')!.dispatchEvent(new PointerEvent('pointercancel', { pointerId: id, pointerType: 'touch', bubbles: true }));
			});
			expect(await held(page)).toBe(false);
			// 100 ms were left: it counts 2 s.
			await page.raw.clock.runFor(1999);
			expect((await log(page)).dismissed).toEqual([]);
			await page.raw.clock.runFor(1);
			expect((await log(page)).dismissed).toEqual([1]);
		} finally {
			await page.close();
		}
	});
});
