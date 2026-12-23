import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness } from '../../../tests/browser/harness';
import { center, phone, settled, slide } from '../../../tests/browser/toast';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof phone>>;

/** How the toast is laid out right now: whether it is fixed, and where its box is on the screen, its scale aside. */
const where = (page: Page) =>
	page.raw.evaluate(() => {
		const toast = document.querySelector<HTMLElement>('.t-toast')!;
		const box = toast.getBoundingClientRect();
		const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
		return { position: getComputedStyle(toast).position, top: y - toast.offsetHeight / 2, left: x - toast.offsetWidth / 2, width: toast.offsetWidth };
	});

/**
 * Safari of an iPhone paints its status bar with what a fixed piece draws when it reaches the top edge, and keeps it while the piece
 * is on the screen. So the toast is not fixed while a finger holds it, drags it, lets it come back or takes it away: it stays on the
 * same point of the screen, where the finger takes it, and goes back to being fixed once it is at rest.
 */
async function check(page: Page) {
	const still = await where(page);
	expect(still.position).toBe('fixed');
	const at = await center(page);
	const finger = await page.finger();
	await finger.down(at);
	const pressed = await where(page);
	expect(pressed.position).not.toBe('fixed');
	expect(pressed.top).toBeCloseTo(still.top, 0);
	expect(pressed.left).toBeCloseTo(still.left, 0);
	expect(pressed.width).toBeCloseTo(still.width, 0);
	await slide(page, finger, { x: at.x, y: at.y - 10 });
	await slide(page, finger, { x: at.x, y: at.y - 24 });
	const dragged = await where(page);
	expect(dragged.position).not.toBe('fixed');
	// Up it goes half of what the finger goes.
	expect(dragged.top).toBeCloseTo(still.top - 12, 0);
	expect(dragged.left).toBeCloseTo(still.left, 0);
	// Back down past its place and let go: it does not leave, it comes back to its place, and only then is fixed again.
	await slide(page, finger, { x: at.x, y: at.y - 8 });
	await slide(page, finger, { x: at.x, y: at.y + 9 });
	await finger.up();
	await settled(page);
	const rest = await where(page);
	expect(rest.position).toBe('fixed');
	expect(rest.top).toBeCloseTo(still.top, 0);
	expect(rest.left).toBeCloseTo(still.left, 0);
}

describe('a toast dragged up on a phone', () => {
	for (const tone of ['success', 'info', 'warning', 'danger']) {
		it(`is not fixed while a finger has it and goes where the finger takes it (${tone})`, async () => {
			const page = await phone({ tone });
			try {
				await check(page);
			} finally {
				await page.close();
			}
		});
	}

	it('goes where the finger takes it with the page scrolled', async () => {
		const page = await phone({ tall: true });
		try {
			await page.raw.evaluate(() => window.scrollTo(0, 600));
			await page.raw.waitForFunction(() => window.scrollY === 600);
			await check(page);
		} finally {
			await page.close();
		}
	});

	it('goes where the finger takes it inside a box of the product that is positioned and transformed', async () => {
		const page = await phone({ frame: true });
		try {
			await check(page);
		} finally {
			await page.close();
		}
	});

	it('goes where the finger takes it with a sheet open', async () => {
		const page = await phone({ sheet: true });
		try {
			await check(page);
		} finally {
			await page.close();
		}
	});

	it('is not fixed while it is taken away', async () => {
		const page = await phone();
		try {
			const at = await center(page);
			const finger = await page.finger();
			await finger.down(at);
			for (const y of [20, 60, 120, 200]) await slide(page, finger, { x: at.x, y: at.y - y });
			await finger.up();
			// The exit runs on the document's own timeline: what is read is the toast on its way out.
			const leaving = await page.raw.evaluate(() => {
				const toast = document.querySelector<HTMLElement>('.t-toast');
				return toast ? getComputedStyle(toast).position : 'gone';
			});
			expect(leaving).not.toBe('fixed');
		} finally {
			await page.close();
		}
	});
});

describe('a toast a finger takes', () => {
	/** Whether all of its text is seen, with no ellipsis, and how wide its box is, its scale aside. */
	const text = (page: Page) =>
		page.raw.evaluate(() => {
			const toast = document.querySelector<HTMLElement>('.t-toast')!;
			const span = toast.querySelector('span')!;
			return { whole: span.scrollWidth <= span.clientWidth, width: toast.offsetWidth };
		});

	it('keeps all of its text and its width, even while it is still growing in', async () => {
		const page = await phone({ entering: true });
		try {
			// Held at 50 ms of its entry, still smaller than its size.
			await page.raw.waitForFunction(() => document.querySelector('.t-toast')!.getAnimations().some((animation) => Number((animation.effect as KeyframeEffect).getTiming().duration) > 0), undefined, { polling: 20 });
			await page.raw.evaluate(() => {
				for (const animation of document.querySelector('.t-toast')!.getAnimations({ subtree: true })) {
					animation.pause();
					animation.currentTime = 50;
				}
			});
			const rest = await text(page);
			expect(rest.whole).toBe(true);
			const finger = await page.finger();
			await finger.down(await center(page));
			expect(await text(page)).toEqual(rest);
			await finger.up();
		} finally {
			await page.close();
		}
	});

	it('is as wide as its text while it is held, not as wide as it was measured on the screen', async () => {
		const page = await phone({ tone: 'info' });
		try {
			const finger = await page.finger();
			await finger.down(await center(page));
			// A box measured on a screen with a fraction of a pixel less than its text would show it cut.
			const { width, maxWidth } = await page.style('.t-toast', ['width', 'maxWidth']);
			expect(parseFloat(maxWidth)).toBeGreaterThan(parseFloat(width));
			expect((await text(page)).whole).toBe(true);
			await finger.up();
		} finally {
			await page.close();
		}
	});
});
