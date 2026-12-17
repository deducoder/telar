import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/repo/browser/harness';
import { ALLOWED_KEYFRAME } from '../../../tests/repo/motion';
import { center, log, phone, settled, slide, top } from '../../../tests/repo/browser/toast';
import { easing, milliseconds } from '../../shared/motion';

afterAll(closeHarness);

interface Frame {
	count: number;
	translate: number;
	opacity: number;
	top: number;
	bottom: number;
	duration: number[];
	properties: string[];
}

/** Holds every animation the toast runs at `ms` and reads it there: the timeline of the document is never sampled in passing. */
async function hold(page: FixturePage, ms: number): Promise<Frame> {
	// Svelte starts the real animation of a transition when a first one, of no length, ends: the page clock does not tick it.
	await page.raw.waitForFunction(
		() => document.querySelector('.t-toast')!.getAnimations().some((animation) => Number((animation.effect as KeyframeEffect).getTiming().duration) > 0),
		undefined,
		{ polling: 20 }
	);
	return page.raw.evaluate((at) => {
		const toast = document.querySelector('.t-toast') as HTMLElement;
		const animations = toast.getAnimations();
		for (const animation of animations) {
			animation.pause();
			animation.currentTime = at;
		}
		const keys = new Set<string>();
		for (const animation of animations) {
			for (const frame of (animation.effect as KeyframeEffect).getKeyframes()) for (const key of Object.keys(frame)) keys.add(key);
		}
		for (const name of ['offset', 'computedOffset', 'easing', 'composite']) keys.delete(name);
		const style = getComputedStyle(toast);
		const box = toast.getBoundingClientRect();
		return {
			count: animations.length,
			translate: parseFloat(style.translate.split(' ')[1] ?? '0'),
			opacity: Number(style.opacity),
			top: box.top,
			bottom: box.bottom,
			duration: animations.map((animation) => Number((animation.effect as KeyframeEffect).getTiming().duration)),
			properties: [...keys]
		};
	}, ms);
}

/** Puts a finger on the toast and drags it up by each `steps` (px from where it was put down), without lifting it. */
async function drag(page: FixturePage, steps: number[]) {
	const at = await center(page);
	const finger = await page.finger();
	await finger.down(at);
	for (const step of steps) await slide(page, finger, { x: at.x, y: at.y - step });
	return finger;
}

describe('a toast taken away with the finger', () => {
	it('keeps going up from where it was let go and fades with the exit of motion: 260 ms, --ease-exit', async () => {
		const page = await phone();
		try {
			const finger = await drag(page, [20, 40]);
			expect(await top(page)).toBeCloseTo(16 - 40, 1);
			await finger.up();
			expect((await log(page)).dismissed).toEqual([1]);
			const start = await hold(page, 0);
			const token = milliseconds(await page.variable('.telar', '--motion-exit'));
			expect(token).toBe(260);
			expect(start.duration).toEqual([token]);
			// It leaves from where the finger let it go, whole and in view.
			expect(start.top).toBeCloseTo(16 - 40, 1);
			expect(start.opacity).toBe(1);
			const end = await hold(page, token);
			expect(end.opacity).toBe(0);
			// It went up until it is out of the screen.
			expect(end.bottom).toBeLessThanOrEqual(0.5);
			// Halfway it is where --ease-exit puts it, not where a straight line would.
			const curve = easing(await page.variable('.telar', '--ease-exit'));
			const half = await hold(page, token / 2);
			const progress = curve(0.5);
			expect(progress).not.toBeCloseTo(0.5, 1);
			expect(half.translate).toBeCloseTo(start.translate + (end.translate - start.translate) * progress, 0);
			expect(half.opacity).toBeCloseTo(1 - progress, 1);
			// Only transform, opacity and a clip: here, translate and opacity.
			expect(half.properties.every((name) => ALLOWED_KEYFRAME.includes(name))).toBe(true);
			expect(half.properties).toContain('translate');
			expect(half.properties).toContain('opacity');
		} finally {
			await page.close();
		}
	});

	it('goes too when it is let go faster than 0.5 px/ms upward, even if it went less than 32', async () => {
		const page = await phone();
		try {
			const at = await center(page);
			const finger = await page.finger();
			await finger.down(at);
			await slide(page, finger, { x: at.x, y: at.y - 10 });
			await page.raw.clock.runFor(8);
			await slide(page, finger, { x: at.x, y: at.y - 24 });
			await finger.up();
			// 14 px in 8 ms.
			expect((await log(page)).dismissed).toEqual([1]);
		} finally {
			await page.close();
		}
	});

	it('stays when it went less than 32 and is let go slowly, or when it went down fast', async () => {
		const slow = await phone();
		try {
			const at = await center(slow);
			const finger = await slow.finger();
			await finger.down(at);
			await slide(slow, finger, { x: at.x, y: at.y - 10 });
			await slow.raw.clock.runFor(8);
			await slide(slow, finger, { x: at.x, y: at.y - 24 });
			await slow.raw.clock.runFor(300);
			await finger.up();
			expect((await log(slow)).dismissed).toEqual([]);
		} finally {
			await slow.close();
		}
		const down = await phone();
		try {
			const at = await center(down);
			const finger = await down.finger();
			await finger.down(at);
			await slide(down, finger, { x: at.x, y: at.y + 20 });
			await down.raw.clock.runFor(2);
			await slide(down, finger, { x: at.x, y: at.y + 80 });
			await finger.up();
			expect((await log(down)).dismissed).toEqual([]);
		} finally {
			await down.close();
		}
	});
});

/** The `linear(...)` of --spring as its list of heights, evenly spaced on the time of the animation. */
function heights(easing: string): number[] {
	return easing
		.replace(/^linear\(|\)$/g, '')
		.split(',')
		.map((point) => parseFloat(point));
}

/** What a curve of evenly spaced heights gives at `time` (0 to 1). */
function at(list: number[], time: number): number {
	const place = time * (list.length - 1);
	const low = Math.floor(place);
	return list[low] + (list[Math.min(low + 1, list.length - 1)] - list[low]) * (place - low);
}

describe('a toast let go before it is taken away', () => {
	it('goes back to its place with --spring in 400 ms, as what the hand moved does', async () => {
		const page = await phone();
		try {
			const finger = await drag(page, [10, 20]);
			await page.raw.clock.runFor(300);
			await finger.up();
			expect((await log(page)).dismissed).toEqual([]);
			const start = await hold(page, 0);
			expect(start.top).toBeCloseTo(16 - 20, 1);
			const slide = milliseconds(await page.variable('.telar', '--motion-slide'));
			expect(slide).toBe(400);
			expect(start.duration).toEqual([slide]);
			const spring = heights(await page.variable('.telar', '--spring'));
			expect(spring.length).toBeGreaterThan(10);
			// The easing of the animation is the token.
			const used = await page.raw.evaluate(() => (document.querySelector('.t-toast')!.getAnimations()[0].effect as KeyframeEffect).getTiming().easing);
			// WebKit writes the heights back with two decimals.
			expect(heights(used)).toHaveLength(spring.length);
			heights(used).forEach((height, index) => expect(height).toBeCloseTo(spring[index], 1));
			// At each moment it is where the spring puts it, between -20 and its place, and it goes past its place a little: the rebound.
			for (const time of [0.25, 0.5, 0.75, 0.999]) {
				const frame = await hold(page, slide * time);
				expect(frame.translate).toBeCloseTo(-20 * (1 - at(spring, time)), 0);
			}
			expect(Math.max(...spring)).toBeGreaterThan(1);
			expect((await hold(page, slide * 0.5)).translate).toBeGreaterThan(0);
			expect((await hold(page, 100)).properties).toEqual(['translate']);
			// Not held at the very end: an animation that has ended is no longer an animation of the page.
			expect((await hold(page, slide - 0.1)).top).toBeCloseTo(16, 0);
		} finally {
			await page.close();
		}
	});

	it('counts again with what it had left, 2 s at least', async () => {
		const page = await phone();
		try {
			// 4 s; 3.9 s gone, so 100 ms were left.
			await page.raw.clock.runFor(3900);
			const finger = await drag(page, [10, 20]);
			await page.raw.clock.runFor(300);
			await finger.up();
			await page.raw.clock.runFor(1999);
			expect((await log(page)).dismissed).toEqual([]);
			await page.raw.clock.runFor(1);
			expect((await log(page)).dismissed).toEqual([1]);
		} finally {
			await page.close();
		}
	});

	it('can be caught again on its way back and goes on from where it is', async () => {
		const page = await phone();
		try {
			const first = await drag(page, [10, 20]);
			await page.raw.clock.runFor(300);
			await first.up();
			const halfway = await hold(page, 100);
			const where = await top(page);
			expect(where).toBeGreaterThan(16 - 20);
			expect(where).toBeLessThan(16);
			// The finger lands on it: it stops there, it does not jump to its place or to where it was let go.
			const finger = await page.finger();
			const spot = await center(page);
			await finger.down(spot);
			expect(await top(page)).toBeCloseTo(where, 0);
			expect(halfway.count).toBeGreaterThan(0);
			await slide(page, finger, { x: spot.x, y: spot.y - 30 });
			expect(await top(page)).toBeCloseTo(where - 30, 0);
			await finger.up();
		} finally {
			await page.close();
		}
	});
});

describe('with reduced motion', () => {
	it('follows the finger, which is the person moving it', async () => {
		const page = await phone({ reducedMotion: true });
		try {
			const finger = await drag(page, [20, 31]);
			expect(await top(page)).toBeCloseTo(16 - 31, 1);
			await finger.up();
		} finally {
			await page.close();
		}
	});

	it('is taken away by only fading, in 120 ms, where it was let go', async () => {
		const page = await phone({ reducedMotion: true });
		try {
			const finger = await drag(page, [20, 40]);
			await finger.up();
			expect((await log(page)).dismissed).toEqual([1]);
			const start = await hold(page, 0);
			expect(start.duration).toEqual([120]);
			expect(start.properties).toEqual(['opacity']);
			const curve = easing(await page.variable('.telar', '--ease-exit'));
			const half = await hold(page, 60);
			expect(half.opacity).toBeCloseTo(1 - curve(0.5), 1);
			expect(half.top).toBeCloseTo(16 - 40, 1);
			expect((await hold(page, 119.9)).top).toBeCloseTo(16 - 40, 1);
		} finally {
			await page.close();
		}
	});

	it('goes back to its place without a rebound, in 120 ms', async () => {
		const page = await phone({ reducedMotion: true });
		try {
			const finger = await drag(page, [10, 20]);
			await page.raw.clock.runFor(300);
			await finger.up();
			const start = await hold(page, 0);
			expect(start.duration).toEqual([120]);
			expect(start.properties).toEqual(['translate']);
			const curve = easing(await page.variable('.telar', '--ease-out'));
			for (const time of [0.2, 0.4, 0.6, 0.8, 0.999]) {
				const frame = await hold(page, 120 * time);
				// Never past its place: with the spring it would be below it.
				expect(frame.translate).toBeLessThanOrEqual(0.01);
				expect(frame.translate).toBeCloseTo(-20 * (1 - curve(time)), 0);
			}
		} finally {
			await page.close();
		}
	});
});

describe('a toast caught on its way back', () => {
	it('is taken away by where it is, not by how far the new finger went', async () => {
		const page = await phone();
		try {
			const first = await drag(page, [10, 30]);
			await page.raw.clock.runFor(300);
			await first.up();
			// Caught at once, 30 above its place.
			await hold(page, 0);
			expect(await top(page)).toBeCloseTo(16 - 30, 1);
			const finger = await page.finger();
			const spot = await center(page);
			await finger.down(spot);
			await slide(page, finger, { x: spot.x, y: spot.y - 20 });
			// It shows past 32 above its place, though this finger moved 20.
			expect(await top(page)).toBeLessThan(16 - 32);
			await page.raw.clock.runFor(300);
			await finger.up();
			expect((await log(page)).dismissed).toEqual([1]);
		} finally {
			await page.close();
		}
	});
});

describe('a toast taken away that the page keeps', () => {
	it('does not stay shifted with its time stopped: it goes back to its place and counts again', async () => {
		const page = await phone({ keep: true });
		try {
			await page.raw.clock.runFor(3800);
			const finger = await drag(page, [20, 50]);
			await finger.up();
			expect((await log(page)).dismissed).toEqual([1]);
			await settled(page);
			expect(await top(page)).toBeCloseTo(16, 1);
			expect(await page.raw.locator('.t-toast').count()).toBe(1);
			expect((await page.style('.t-toast', ['translate'])).translate).toBe('none');
			// Its time runs again, 2 s at least: the page hears of it a second time.
			await page.raw.clock.runFor(1999);
			expect((await log(page)).dismissed).toEqual([1]);
			await page.raw.clock.runFor(1);
			expect((await log(page)).dismissed).toEqual([1, 1]);
		} finally {
			await page.close();
		}
	});
});

describe('a browser that cannot animate with linear()', () => {
	it('still counts again when it is let go, and the toast goes back with the curve of --ease-out', async () => {
		const page = await phone();
		try {
			// Safari before 17.2 throws on the easing of --spring.
			await page.raw.evaluate(() => {
				const animate = Element.prototype.animate;
				Element.prototype.animate = function (this: Element, frames: Keyframe[] | PropertyIndexedKeyframes | null, options?: number | KeyframeAnimationOptions) {
					if (typeof options === 'object' && String(options.easing).startsWith('linear(')) throw new TypeError('linear() is not supported');
					return animate.call(this, frames, options);
				};
			});
			await page.raw.clock.runFor(3800);
			const finger = await drag(page, [10, 20]);
			await page.raw.clock.runFor(300);
			await finger.up();
			const start = await hold(page, 0);
			expect(start.duration).toEqual([400]);
			const curve = easing(await page.variable('.telar', '--ease-out'));
			expect((await hold(page, 200)).translate).toBeCloseTo(-20 * (1 - curve(0.5)), 0);
			await page.raw.clock.runFor(1999);
			expect((await log(page)).dismissed).toEqual([]);
			await page.raw.clock.runFor(1);
			expect((await log(page)).dismissed).toEqual([1]);
		} finally {
			await page.close();
		}
	});
});

describe('a toast that is leaving', () => {
	it('takes no touch, and the next toast is not held or shifted by it', async () => {
		const page = await phone();
		try {
			const finger = await drag(page, [20, 50]);
			await finger.up();
			expect((await log(page)).dismissed).toEqual([1]);
			// It is still on the screen, held in the middle of its exit.
			await hold(page, 100);
			await page.raw.evaluate(() => (document.querySelector('#show') as HTMLElement).click());
			await page.raw.waitForFunction(() => document.querySelectorAll('.t-toast').length === 2, undefined, { polling: 20 });
			await page.raw.evaluate(() => {
				const old = document.querySelector('.t-toast')!;
				const send = (type: string, y: number) => old.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'touch', clientX: 100, clientY: y, bubbles: true }));
				send('pointerdown', 60);
				send('pointermove', 20);
				send('pointermove', 5);
			});
			const next = await page.raw.evaluate(() => {
				const toast = [...document.querySelectorAll('.t-toast')][1] as HTMLElement;
				return { held: toast.classList.contains('is-held'), translate: getComputedStyle(toast).translate };
			});
			expect(next).toEqual({ held: false, translate: 'none' });
			// Its own time was not stopped either.
			await page.raw.clock.runFor(6000);
			expect((await log(page)).dismissed).toEqual([1, 2]);
		} finally {
			await page.close();
		}
	});
});

describe('a toast taken away inside a box that is transformed', () => {
	it('goes up by its own height and place, not by where the box is on the screen', async () => {
		const page = await phone({ frame: true });
		try {
			const finger = await drag(page, [20, 40]);
			await finger.up();
			const start = await hold(page, 0);
			const end = await hold(page, 259.9);
			// Its place is 16 below the top of the box and it is 48 tall: it leaves the box and no more.
			expect(start.translate).toBeCloseTo(-40, 1);
			expect(end.translate).toBeCloseTo(-(16 + 48), 0);
		} finally {
			await page.close();
		}
	});
});

/** Holds every animation of the page at `ms` and reads the box of the toast and of what is around it there. */
async function around(page: FixturePage, ms: number) {
	return page.raw.evaluate((at) => {
		for (const animation of document.getAnimations()) {
			animation.pause();
			animation.currentTime = at;
		}
		const toast = document.querySelector('.t-toast') as HTMLElement;
		const show = document.querySelector('#show')!.getBoundingClientRect();
		return { width: toast.offsetWidth, height: toast.offsetHeight, show: { top: show.top, left: show.left } };
	}, ms);
}

/** Waits until the toast runs an animation of some length: Svelte starts it after a first one of none. */
const moving = (page: FixturePage) =>
	page.raw.waitForFunction(() => document.querySelector('.t-toast')?.getAnimations({ subtree: true }).some((animation) => Number((animation.effect as KeyframeEffect).getTiming().duration) > 0), undefined, { polling: 20 });

describe('what is around a toast', () => {
	it('does not move, and the toast keeps its size, while it leaves by itself and while it arrives', async () => {
		const page = await phone();
		try {
			const rest = await around(page, 0);
			// Its 4 s end and it leaves by itself.
			await page.raw.clock.runFor(4000);
			await moving(page);
			for (const ms of [0, 60, 120, 200, 280, 379]) expect(await around(page, ms)).toEqual(rest);
			await page.raw.evaluate(() => document.getAnimations().forEach((animation) => animation.finish()));
			await page.raw.waitForFunction(() => !document.querySelector('.t-toast'), undefined, { polling: 20 });
			// The next one arrives.
			await page.raw.evaluate(() => (document.querySelector('#show') as HTMLElement).click());
			await page.raw.waitForSelector('.t-toast');
			for (const ms of [0, 75, 150, 250, 349]) expect(await around(page, ms)).toEqual(rest);
		} finally {
			await page.close();
		}
	});
});
