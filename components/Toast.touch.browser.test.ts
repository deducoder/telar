import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openFixture, type Finger, type FixturePage } from '../tests/repo/browser/harness';

afterAll(closeHarness);

/** A phone with a toast on it and a clock of the page that only moves when the test says so. */
async function phone(options: { undo?: string; tone?: string; reducedMotion?: boolean; theme?: 'light' | 'dark' } = {}) {
	const { undo, tone, ...rest } = options;
	const page = await openFixture('ToastGestureFixture', { touch: true, width: 360, height: 640, ...rest, props: { ...(undo && { undo }), ...(tone && { tone }) } });
	await page.raw.clock.install({ time: 0 });
	await page.raw.clock.pauseAt(1000);
	// The browser hands a touch to the page with the next frame, which the page clock holds back: the page counts what it gets.
	await page.raw.evaluate(() => {
		const holder = window as unknown as { __moves: number };
		holder.__moves = 0;
		document.addEventListener('pointermove', () => holder.__moves++, true);
		(document.querySelector('#show') as HTMLElement).click();
	});
	await page.raw.waitForSelector('.t-toast');
	// The entry of the toast (150 ms of the document's own timeline) ends before anything is pressed.
	await settled(page);
	return page;
}

/** Waits for the animations of the toast that run on the document's own timeline, which the page clock does not move. */
const settled = (page: FixturePage) => page.raw.waitForFunction(() => document.querySelector('.t-toast')!.getAnimations().length === 0, undefined, { polling: 50 });

/** Moves the finger and waits until the page has the move, so what is read next is what that move did. */
async function slide(page: FixturePage, finger: Finger, to: { x: number; y: number }) {
	const before = await page.raw.evaluate(() => (window as unknown as { __moves: number }).__moves);
	await finger.move(to);
	await page.raw.waitForFunction((count) => (window as unknown as { __moves: number }).__moves > count, before, { polling: 20 });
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

const top = async (page: FixturePage) => (await page.rect('.t-toast')).top;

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
