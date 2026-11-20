import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

interface Playing {
	layer: string;
	duration: number;
	frames: string[];
}

/** Runs `act` in the page, lets one frame pass and reads every animation playing on the veils and sheets. */
const playing = (act: string) => `(async () => {
	(${act})();
	await new Promise((resolve) => requestAnimationFrame(resolve));
	return [...document.querySelectorAll('.t-veil, .t-sheet')].flatMap((node) =>
		node.getAnimations().map((animation) => ({
			layer: node.className + (node.getAttribute('data-from') ? ' from-' + node.getAttribute('data-from') : ''),
			duration: animation.effect.getTiming().duration,
			frames: animation.effect.getKeyframes().map((frame) => frame.transform ?? 'none')
		}))
	);
})()`;

const phone = { width: 360, height: 760 } as const;
const sheetOf = (all: Playing[]) => all.find((one) => one.layer.includes('t-sheet') && !one.layer.includes('from-'));
const veilOf = (all: Playing[]) => all.find((one) => one.layer.includes('t-veil'));

describe('Sheet subtitle', () => {
	it('shows the subtitle under the title', async () => {
		const page = await openFixture('SheetMotionFixture', phone);
		try {
			await page.raw.click('#open');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')?.getAnimations().length === 0);
			const title = await page.rect('.t-sheet-head h4');
			const subtitle = await page.rect('.t-sheet-head div > span');
			expect(subtitle.top).toBeGreaterThanOrEqual(title.bottom);
			expect(await page.evaluate(() => document.querySelector('.t-sheet-head div > span')!.textContent)).toBe('Subtitle');
		} finally {
			await page.close();
		}
	});
});

describe('Sheet movement of the canvas', () => {
	it('opens by rising from below in 400 ms while the veil appears', async () => {
		const page = await openFixture('SheetMotionFixture', phone);
		try {
			const all = (await page.raw.evaluate(playing(`() => document.querySelector('#open').click()`))) as Playing[];
			expect(sheetOf(all)).toMatchObject({ duration: 400 });
			expect(sheetOf(all)!.frames.join(' ')).toContain('translateY');
			expect(veilOf(all)?.duration).toBe(400);
		} finally {
			await page.close();
		}
	});

	it('closes by going down in 200 ms while the veil leaves', async () => {
		const page = await openFixture('SheetMotionFixture', phone);
		try {
			await page.raw.click('#open');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			const all = (await page.raw.evaluate(playing(`() => document.querySelector('.t-sheet-head button').click()`))) as Playing[];
			expect(sheetOf(all)).toMatchObject({ duration: 200 });
			expect(sheetOf(all)!.frames.join(' ')).toContain('translateY');
			expect(veilOf(all)?.duration).toBe(200);
		} finally {
			await page.close();
		}
	});

	it('enters a section from the right in 400 ms, the sheet leaves to the left and the veil stays', async () => {
		const page = await openFixture('SheetMotionFixture', phone);
		try {
			await page.raw.click('#open');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			const all = (await page.raw.evaluate(playing(`() => document.querySelector('#open-section').click()`))) as Playing[];
			const entering = all.find((one) => one.layer.includes('from-right'));
			expect(entering).toMatchObject({ duration: 400 });
			expect(entering!.frames.join(' ')).toContain('translateX');
			expect(all.filter((one) => one.layer.includes('t-veil'))).toEqual([]);
			await page.raw.waitForFunction(() => {
				const first = document.querySelector('.t-sheet:not([data-from])') as HTMLElement;
				return first.getBoundingClientRect().right <= 0;
			});
		} finally {
			await page.close();
		}
	});

	it('lets go with the same 400 ms ease, not with a jump', async () => {
		const page = await openFixture('SheetMotionFixture', { ...phone, touch: true });
		try {
			await page.raw.click('#open');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			const grab = await page.rect('.t-sheet .grab');
			const finger = await page.finger();
			await finger.down({ x: grab.left + grab.width / 2, y: grab.top + 2 });
			await finger.move({ x: grab.left + grab.width / 2, y: grab.top + 12 });
			await finger.move({ x: grab.left + grab.width / 2, y: grab.top + 22 });
			await page.raw.waitForTimeout(200);
			const dragging = await page.evaluate(() => getComputedStyle(document.querySelector('.t-sheet')!).transitionProperty);
			await finger.up();
			const after = await page.evaluate(() => {
				const style = getComputedStyle(document.querySelector('.t-sheet')!);
				return `${style.transitionProperty} ${style.transitionDuration}`;
			});
			expect(dragging).not.toContain('transform');
			expect(after).toBe('transform 0.4s');
		} finally {
			await page.close();
		}
	});

	it('grows upward in 400 ms when it expands', async () => {
		const page = await openFixture('SheetMotionFixture', { ...phone, touch: true });
		try {
			await page.raw.click('#open');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			const head = await page.rect('.t-sheet .t-sheet-head h4');
			const x = head.left + head.width / 2;
			const finger = await page.finger();
			await finger.down({ x, y: head.top + 4 });
			await finger.move({ x, y: head.top - 40 });
			await finger.move({ x, y: head.top - 120 });
			const growing = page.raw.evaluate(`(async () => {
				await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
				return [...document.querySelector('.t-sheet').getAnimations()].map((a) => a.effect.getTiming().duration);
			})()`);
			await finger.up();
			expect(await growing).toContain(400);
		} finally {
			await page.close();
		}
	});

	it('only fades, in 150 ms, when the person asks for less motion', async () => {
		const page = await openFixture('SheetMotionFixture', { ...phone, reducedMotion: true });
		try {
			const all = (await page.raw.evaluate(playing(`() => document.querySelector('#open').click()`))) as Playing[];
			expect(sheetOf(all)).toMatchObject({ duration: 150 });
			expect(sheetOf(all)!.frames.join(' ')).not.toContain('translate');
		} finally {
			await page.close();
		}
	});
});
