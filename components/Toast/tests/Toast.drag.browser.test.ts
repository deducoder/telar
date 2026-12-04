import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness } from '../../../tests/repo/browser/harness';
import { center, phone, settled, slide } from '../../../tests/repo/browser/toast';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof phone>>;

/** How the toast is laid out right now: whether it is fixed, and where it is on the screen. */
const where = (page: Page) =>
	page.raw.evaluate(() => {
		const toast = document.querySelector<HTMLElement>('.t-toast')!;
		const box = toast.getBoundingClientRect();
		return { position: getComputedStyle(toast).position, top: box.top, left: box.left, width: box.width };
	});

/**
 * Safari of an iPhone paints its status bar with what a fixed piece draws when it reaches the top edge, and keeps it while the piece
 * is on the screen. So the toast is not fixed while a finger holds it, drags it, lets it come back or takes it away: it stays on the
 * same point of the screen, under the finger, and goes back to being fixed once it is at rest.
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
	expect(dragged.top).toBeCloseTo(still.top - 24, 0);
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
	for (const tone of ['ok', 'info', 'error']) {
		it(`is not fixed while a finger has it and keeps under the finger (${tone})`, async () => {
			const page = await phone({ tone });
			try {
				await check(page);
			} finally {
				await page.close();
			}
		});
	}

	it('keeps under the finger with the page scrolled', async () => {
		const page = await phone({ tall: true });
		try {
			await page.raw.evaluate(() => window.scrollTo(0, 600));
			await page.raw.waitForFunction(() => window.scrollY === 600);
			await check(page);
		} finally {
			await page.close();
		}
	});

	it('keeps under the finger inside a box of the product that is positioned and transformed', async () => {
		const page = await phone({ frame: true });
		try {
			await check(page);
		} finally {
			await page.close();
		}
	});

	it('keeps under the finger with a sheet open', async () => {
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
