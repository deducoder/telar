import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/repo/browser/harness';
import { ALLOWED_KEYFRAME } from '../../../tests/repo/motion';
import { center, log, phone, settled, slide, top } from '../../../tests/repo/browser/toast';
import { curve } from '../../../tests/repo/browser/motion';
import { easing, milliseconds } from '../../shared/motion';

afterAll(closeHarness);

interface Frame {
	count: number;
	translate: number;
	scale: number;
	opacity: number;
	/** Where the top of its box is, its scale aside. */
	top: number;
	/** How many animations run on what is inside it. */
	inner: number;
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
			scale: style.scale === 'none' ? 1 : parseFloat(style.scale),
			opacity: Number(style.opacity),
			top: box.top + box.height / 2 - toast.offsetHeight / 2,
			inner: toast.getAnimations({ subtree: true }).length - animations.length,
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
	it('fades 8 above where it was let go, accelerating, without shrinking: 200 ms, --ease-in', async () => {
		const page = await phone();
		try {
			const finger = await drag(page, [20, 40]);
			// Half of what the finger went.
			expect(await top(page)).toBeCloseTo(16 - 20, 1);
			await finger.up();
			expect((await log(page)).dismissed).toEqual([1]);
			const base = milliseconds(await page.variable('.telar', '--motion-base'));
			expect(base).toBe(200);
			// It leaves from where the finger let it go, as faint as it was and at its size.
			const start = await hold(page, 0);
			expect(start.duration).toEqual([base]);
			const p = 40 / 96;
			expect(start.translate).toBeCloseTo(-20, 1);
			expect(start.scale).toBe(1);
			expect(start.opacity).toBeCloseTo(1 - 0.5 * p, 2);
			// Nothing inside moves on its own.
			expect(start.inner).toBe(0);
			// Only 8 more: it is gone near where it was let go, short of the band an installed app blurs at the top.
			const end = await hold(page, base - 0.1);
			expect(end.translate).toBeCloseTo(-20 - 8, 0);
			expect(end.scale).toBe(1);
			expect(end.opacity).toBeLessThan(0.01);
			// Halfway it is where --ease-in puts it: it has gone less than half, because it accelerates.
			const curve = easing(await page.variable('.telar', '--ease-in'));
			expect(curve(0.5)).toBeLessThan(0.5);
			const half = await hold(page, base / 2);
			expect(half.translate).toBeCloseTo(-20 - 8 * curve(0.5), 0);
			expect(half.scale).toBe(1);
			// Only translate and opacity: it never shrinks.
			expect(half.properties.every((name) => ALLOWED_KEYFRAME.includes(name))).toBe(true);
			expect(half.properties.sort()).toEqual(['opacity', 'translate']);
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
			expect(start.top).toBeCloseTo(16 - 10, 1);
			const slide = milliseconds(await page.variable('.telar', '--motion-slide'));
			expect(slide).toBe(400);
			// Its place with the spring, and apart, without a bounce, how faint it got: in --motion-fast with --ease-out.
			const fast = milliseconds(await page.variable('.telar', '--motion-fast'));
			expect(start.duration).toEqual([slide, fast]);
			// Only its place bounces: its opacity comes back with --ease-out and never goes past 1, and it never changes size.
			const out = await page.raw.evaluate(() => (document.querySelector('.t-toast')!.getAnimations()[1].effect as KeyframeEffect).getTiming().easing);
			expect(curve(out)).toBe(curve(await page.variable('.telar', '--ease-out')));
			expect(start.properties.sort()).toEqual(['opacity', 'translate']);
			expect(start.scale).toBe(1);
			const spring = heights(await page.variable('.telar', '--spring'));
			expect(spring.length).toBeGreaterThan(10);
			// The easing of the animation is the token.
			const used = await page.raw.evaluate(() => (document.querySelector('.t-toast')!.getAnimations()[0].effect as KeyframeEffect).getTiming().easing);
			// WebKit writes the heights back with two decimals.
			expect(heights(used)).toHaveLength(spring.length);
			heights(used).forEach((height, index) => expect(height).toBeCloseTo(spring[index], 1));
			// At each moment it is where the spring puts it, between -10 and its place, and it goes past its place a little: the rebound.
			for (const time of [0.25, 0.5, 0.75, 0.999]) {
				const frame = await hold(page, slide * time);
				expect(frame.translate).toBeCloseTo(-10 * (1 - at(spring, time)), 0);
			}
			expect(Math.max(...spring)).toBeGreaterThan(1);
			expect((await hold(page, slide * 0.5)).translate).toBeGreaterThan(0);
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
			expect(where).toBeGreaterThan(16 - 10);
			expect(where).toBeLessThan(16);
			// The finger lands on it: it stops there, it does not jump to its place or to where it was let go.
			const finger = await page.finger();
			const spot = await center(page);
			await finger.down(spot);
			expect(await top(page)).toBeCloseTo(where, 0);
			expect(halfway.count).toBeGreaterThan(0);
			await slide(page, finger, { x: spot.x, y: spot.y - 30 });
			expect(await top(page)).toBeCloseTo(where - 15, 0);
			await finger.up();
		} finally {
			await page.close();
		}
	});
});

describe('with reduced motion', () => {
	it('goes half of what the finger goes, which is the person moving it', async () => {
		const page = await phone({ reducedMotion: true });
		try {
			const finger = await drag(page, [20, 31]);
			expect(await top(page)).toBeCloseTo(16 - 15.5, 1);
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
			expect(half.top).toBeCloseTo(16 - 20, 1);
			expect((await hold(page, 119.9)).top).toBeCloseTo(16 - 20, 1);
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
				expect(frame.translate).toBeCloseTo(-10 * (1 - curve(time)), 0);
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
			// Caught at once, 15 above its place: where a finger 30 above leaves it.
			await hold(page, 0);
			expect(await top(page)).toBeCloseTo(16 - 15, 1);
			const finger = await page.finger();
			const spot = await center(page);
			await finger.down(spot);
			await slide(page, finger, { x: spot.x, y: spot.y - 20 });
			// It goes on from there: past where a finger 32 above leaves it, though this finger moved 20.
			expect(await top(page)).toBeCloseTo(16 - 25, 1);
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
			// Its place in 400, and how faint it got apart, in 150.
			expect(start.duration).toEqual([400, 150]);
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
	it('goes up by 8 from where it was let go, not by where the box is on the screen', async () => {
		const page = await phone({ frame: true });
		try {
			const finger = await drag(page, [20, 40]);
			await finger.up();
			const start = await hold(page, 0);
			const end = await hold(page, 199.9);
			expect(start.translate).toBeCloseTo(-20, 1);
			expect(end.translate).toBeCloseTo(-20 - 8, 0);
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

interface Look {
	/** How wide it is seen, its line included, in its own size (its scale aside): from the outer edge of one half of its circle to
	 * the other while it moves, its whole box and line at rest. */
	seen: number;
	width: number;
	opacity: number;
	scale: number;
	/** How far the center of the icon is from the center of the toast. */
	off: number;
	iconScale: number;
	text: number;
	duration: number;
	/** How far in each half of its circle has gone, as its translate puts it. */
	ends: number[];
	/** The share of its stretch between the halves that is left. */
	stretch: number;
	moving: boolean;
}

/** Holds every animation of the toast and of what is in it at `ms` of each, and reads how much of it is seen there. */
async function look(page: FixturePage, ms: number): Promise<Look> {
	// Svelte starts its transition after a first animation of no length; the fold is there from the start.
	await page.raw.waitForFunction(
		() =>
			document
				.querySelector('.t-toast')!
				.getAnimations()
				.some((animation) => Number((animation.effect as KeyframeEffect).getTiming().duration) > 0 && !(animation.effect as KeyframeEffect).getKeyframes().some((frame) => '--t-toast-fold' in frame)),
		undefined,
		{ polling: 20 }
	);
	return page.raw.evaluate((at) => {
		const toast = document.querySelector('.t-toast') as HTMLElement;
		for (const animation of toast.getAnimations({ subtree: true })) {
			animation.pause();
			animation.currentTime = at;
		}
		const style = getComputedStyle(toast);
		const width = toast.offsetWidth;
		const box = toast.getBoundingClientRect();
		const own = (x: number) => (x / box.width) * width;
		const moving = toast.classList.contains('is-moving');
		const [start, mid, last] = [...toast.querySelectorAll('.t-toast-end, .t-toast-mid')] as HTMLElement[];
		const icon = toast.querySelector('.t-ico') as SVGElement;
		const mark = icon.getBoundingClientRect();
		// How long it lasts: the longest of what runs on it, its fold being one of them.
		const lasts = Math.max(0, ...toast.getAnimations().map((animation) => Number((animation.effect as KeyframeEffect).getTiming().duration)));
		const moved = (one: Element) => parseFloat(getComputedStyle(one).translate.split(' ')[0]) || 0;
		// What is cut from each side of the stretch: inset(0px <cut>).
		const cut = parseFloat(getComputedStyle(mid).clipPath.match(/inset\(\S+ ([\d.]+)px/)?.[1] ?? '0');
		return {
			seen: moving ? own(last.getBoundingClientRect().right - start.getBoundingClientRect().left) : width + 2,
			width,
			opacity: Number(style.opacity),
			scale: style.scale === 'none' ? 1 : parseFloat(style.scale),
			off: own(mark.left + mark.width / 2 - (box.left + box.width / 2)),
			iconScale: getComputedStyle(icon).scale === 'none' ? 1 : parseFloat(getComputedStyle(icon).scale),
			text: Number(getComputedStyle(toast.querySelector('span')!).opacity),
			duration: lasts,
			ends: [moved(start), -moved(last)],
			stretch: (width - 46 - 2 * cut) / (width - 46),
			moving
		};
	}, ms);
}

/** Its surface is whole around what is seen: both halves went in alike, and the stretch between them goes 1 px under each one. */
function closed(one: Look) {
	one.ends.forEach((end) => expect(end).toBeCloseTo((one.width + 2 - one.seen) / 2, 0));
	expect(one.stretch * (one.width - 46)).toBeCloseTo(one.seen - 48, 0);
}

describe('a toast that arrives', () => {
	it('is first its icon in a circle of 48 that appears in 200 with --ease-out, the icon growing without a bounce and nothing scaled', async () => {
		const page = await phone({ entering: true });
		try {
			const out = easing(await page.variable('.telar', '--ease-out'));
			const early = await look(page, 50);
			// It opens after --motion-stagger in --motion-base, and its text comes in once it is open, in --motion-fast
			expect(early.duration).toBe(80 + 200 + 150);
			// A circle with its line of 1 px all around, the icon at its center and no text.
			expect(early.moving).toBe(true);
			expect(early.seen).toBeCloseTo(50, 0);
			closed(early);
			expect(Math.abs(early.off)).toBeLessThan(1);
			expect(early.text).toBe(0);
			expect(early.opacity).toBeCloseTo(out(50 / 200), 1);
			expect(early.scale).toBe(1);
			expect(early.iconScale).toBeLessThan(1);
			// Still a circle until --motion-stagger has passed.
			expect((await look(page, 79)).seen).toBeCloseTo(50, 0);
			// The icon grows to its size and never past it.
			for (const ms of [120, 160, 199, 260]) {
				const one = await look(page, ms);
				expect(one.iconScale, `${ms}`).toBeLessThanOrEqual(1.0001);
				expect(one.scale, `${ms}`).toBe(1);
			}
		} finally {
			await page.close();
		}
	});

	it('moves its halves, its stretch and its icon on one clock: one animation of --t-toast-fold on the toast, none of their own', async () => {
		const page = await phone({ entering: true });
		try {
			await look(page, 0);
			const clocks = await page.raw.evaluate(() => {
				const toast = document.querySelector('.t-toast') as HTMLElement;
				const own = (one: Element) => one.getAnimations().flatMap((animation) => (animation.effect as KeyframeEffect).getKeyframes().flatMap((frame) => Object.keys(frame).filter((key) => ['translate', 'scale', '--t-toast-fold'].includes(key))));
				return {
					toast: own(toast).filter((key) => key === '--t-toast-fold').length,
					pieces: [...toast.querySelectorAll('.t-toast-end, .t-toast-mid')].flatMap(own),
					// The icon only bounces on its own; where it goes comes from the fold.
					icon: own(toast.querySelector('.t-ico')!).filter((key) => key !== 'scale')
				};
			});
			expect(clocks).toEqual({ toast: 2, pieces: [], icon: [] });
		} finally {
			await page.close();
		}
	});

	it('opens to its width from 80 in 200 with --ease-out, and its text comes in once it is open, in 150', async () => {
		const page = await phone({ entering: true });
		try {
			const out = easing(await page.variable('.telar', '--ease-out'));
			const opening = await look(page, 180);
			const width = opening.width;
			expect(opening.seen).toBeCloseTo(50 + (width + 2 - 50) * out(0.5), 0);
			closed(opening);
			expect(opening.off).toBeLessThan(-1);
			expect(opening.text).toBe(0);
			const open = await look(page, 279.9);
			expect(open.seen).toBeCloseTo(width + 2, 0);
			closed(open);
			expect(open.text).toBeLessThan(0.02);
			await page.raw.evaluate(() => document.querySelector('.t-toast')!.getAnimations({ subtree: true }).forEach((animation) => animation.finish()));
			await settled(page);
			// Open, it draws its own surface again.
			const rest = await page.raw.evaluate(() => {
				const toast = document.querySelector('.t-toast') as HTMLElement;
				return {
					moving: toast.classList.contains('is-moving'),
					fill: getComputedStyle(toast).backgroundColor !== 'rgba(0, 0, 0, 0)',
					text: getComputedStyle(toast.querySelector('span')!).opacity,
					icon: getComputedStyle(toast.querySelector('.t-ico')!).translate
				};
			});
			expect(rest).toEqual({ moving: false, fill: true, text: '1', icon: 'none' });
		} finally {
			await page.close();
		}
	});

	it('shows its text once it is open, in 150 with --ease-out', async () => {
		const page = await phone({ entering: true });
		try {
			const out = easing(await page.variable('.telar', '--ease-out'));
			expect((await look(page, 355)).text).toBeCloseTo(out(0.5), 1);
			expect((await look(page, 429.9)).text).toBeGreaterThan(0.95);
		} finally {
			await page.close();
		}
	});

	it('only appears, in 120, with less motion', async () => {
		const page = await phone({ entering: true, reducedMotion: true });
		try {
			const half = await look(page, 60);
			expect(half.duration).toBe(120);
			expect(half.opacity).toBeCloseTo(0.5, 1);
			expect(half.moving).toBe(false);
			expect(half.scale).toBe(1);
			expect(half.text).toBe(1);
		} finally {
			await page.close();
		}
	});
});

describe('a toast cut short while it opens', () => {
	/** Holds every animation of the page at `ms` of the entry of the toast. */
	const opening = async (page: FixturePage, ms: number) => {
		await look(page, ms);
		return page.raw.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.t-toast')!).getPropertyValue('--t-toast-fold')));
	};

	it('folds from where it was when the next toast takes its place, with its text as unseen as it was, into its icon', async () => {
		const page = await phone({ entering: true });
		try {
			const at = await opening(page, 110);
			expect(at).toBeGreaterThan(0.2);
			await page.raw.evaluate(() => (document.querySelector('#show') as HTMLElement).click());
			await page.raw.waitForFunction(() => document.querySelectorAll('.t-toast').length === 2, undefined, { polling: 20 });
			// The one that leaves is the first: it does not open before it folds, and its text does not flash.
			const start = await look(page, 0);
			expect(start.text).toBeLessThan(0.05);
			expect(start.seen).toBeCloseTo(start.width + 2 - (start.width - 48) * at, 0);
			const shut = await look(page, 379.9);
			expect(shut.seen).toBeCloseTo(50, 0);
			closed(shut);
			expect(Math.abs(shut.off)).toBeLessThan(1);
		} finally {
			await page.close();
		}
	});

	it('is open at once when a finger takes it, and lightens with the finger from there without shrinking', async () => {
		const page = await phone({ entering: true });
		try {
			await opening(page, 150);
			const finger = await page.finger();
			await finger.down(await center(page, '.t-toast'));
			// Open, drawing its own surface, so what the hand does to it is seen whole.
			expect(await shape(page)).toEqual({ scale: 1, opacity: 1, text: 1, icon: 'none', moving: false });
			const from = await center(page, '.t-toast');
			await slide(page, finger, { x: from.x, y: from.y - 20 });
			await slide(page, finger, { x: from.x, y: from.y - 96 });
			const up = await shape(page);
			expect(up.scale).toBe(1);
			expect(up.opacity).toBeCloseTo(0.5, 2);
			await finger.up();
		} finally {
			await page.close();
		}
	});
});

describe('a toast with no tokens of Telar around it yet', () => {
	it('is just there, drawn as at rest, with nothing thrown', async () => {
		const page = await phone({ entering: true, bare: true });
		try {
			const thrown: string[] = [];
			page.raw.on('pageerror', (error) => thrown.push(error.message));
			await settled(page);
			const rest = await page.raw.evaluate(() => {
				const toast = document.querySelector('.t-toast') as HTMLElement;
				return { moving: toast.classList.contains('is-moving'), line: getComputedStyle(toast).boxShadow !== 'none', opacity: getComputedStyle(toast).opacity };
			});
			expect(rest).toEqual({ moving: false, line: true, opacity: '1' });
			expect(thrown).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('is just gone when its time runs out, with nothing thrown', async () => {
		const page = await phone({ bare: true });
		try {
			const thrown: string[] = [];
			page.raw.on('pageerror', (error) => thrown.push(error.message));
			await page.raw.clock.runFor(4000);
			await page.raw.waitForFunction(() => !document.querySelector('.t-toast'), undefined, { polling: 20 });
			expect((await log(page)).dismissed).toEqual([1]);
			expect(thrown).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('is just gone when it is taken away with the finger, with nothing thrown', async () => {
		const page = await phone({ bare: true });
		try {
			const thrown: string[] = [];
			page.raw.on('pageerror', (error) => thrown.push(error.message));
			const finger = await drag(page, [20, 40]);
			await finger.up();
			await page.raw.waitForFunction(() => !document.querySelector('.t-toast'), undefined, { polling: 20 });
			expect((await log(page)).dismissed).toEqual([1]);
			expect(thrown).toEqual([]);
		} finally {
			await page.close();
		}
	});
});

describe('a toast that leaves by itself', () => {
	it('loses its text in 80, and then closes into the circle of its icon in 150 with --ease-in, faster than it opened', async () => {
		const page = await phone();
		try {
			await page.raw.clock.runFor(4000);
			const start = await look(page, 0);
			expect(start.duration).toBe(80 + 150 + 150);
			const width = start.width;
			expect(start.seen).toBeCloseTo(width + 2, 0);
			expect(start.text).toBe(1);
			// The text goes first, with the pill whole.
			const going = await look(page, 40);
			expect(going.text).toBeGreaterThan(0);
			expect(going.text).toBeLessThan(1);
			expect(going.seen).toBeCloseTo(width + 2, 0);
			const ease = easing(await page.variable('.telar', '--ease-in'));
			const half = await look(page, 155);
			expect(half.text).toBe(0);
			expect(half.seen).toBeCloseTo(width + 2 - (width - 48) * ease(0.5), 0);
			closed(half);
			const shut = await look(page, 230.1);
			expect(shut.seen).toBeCloseTo(50, 0);
			closed(shut);
			expect(Math.abs(shut.off)).toBeLessThan(1);
		} finally {
			await page.close();
		}
	});

	it('stays seen until it is its circle, and then fades in 150 with --ease-in', async () => {
		const page = await phone();
		try {
			await page.raw.clock.runFor(4000);
			const ease = easing(await page.variable('.telar', '--ease-in'));
			for (const ms of [100, 229]) expect((await look(page, ms)).opacity, `${ms}`).toBeCloseTo(1, 3);
			// Svelte draws its transition in frames of its own, so it is read within 0.015
			for (const ms of [260, 305, 350]) expect(Math.abs((await look(page, ms)).opacity - (1 - ease((ms - 230) / 150))), `${ms}`).toBeLessThan(0.015);
			expect((await look(page, 379.9)).opacity).toBeLessThan(0.02);
		} finally {
			await page.close();
		}
	});

	it('only fades, in 120, with less motion', async () => {
		const page = await phone({ reducedMotion: true });
		try {
			await page.raw.clock.runFor(4000);
			const half = await look(page, 60);
			expect(half.duration).toBe(120);
			expect(half.opacity).toBeCloseTo(0.5, 1);
			expect(half.seen).toBeCloseTo(half.width + 2, 0);
			expect(half.text).toBe(1);
		} finally {
			await page.close();
		}
	});
});

/** How the toast is drawn now, with no animation held: while a finger drags it. */
async function shape(page: FixturePage) {
	return page.raw.evaluate(() => {
		const toast = document.querySelector('.t-toast') as HTMLElement;
		const style = getComputedStyle(toast);
		return {
			scale: style.scale === 'none' ? 1 : parseFloat(style.scale),
			opacity: Number(style.opacity),
			text: Number(getComputedStyle(toast.querySelector('span')!).opacity),
			icon: getComputedStyle(toast.querySelector('.t-ico')!).translate,
			moving: toast.classList.contains('is-moving')
		};
	});
}

describe('a toast swiped up', () => {
	it('does not shrink it or its text, and only lightens it, to 50 % when the finger has gone 96', async () => {
		const page = await phone();
		try {
			const rest = await shape(page);
			expect(rest).toEqual({ scale: 1, opacity: 1, text: 1, icon: 'none', moving: false });
			const at = await center(page);
			const finger = await page.finger();
			await finger.down(at);
			await slide(page, finger, { x: at.x, y: at.y - 20 });
			await slide(page, finger, { x: at.x, y: at.y - 48 });
			// Nothing inside it moves on its own: it is the same toast, lighter.
			expect(await shape(page)).toEqual({ scale: 1, opacity: 0.75, text: 1, icon: 'none', moving: false });
			await slide(page, finger, { x: at.x, y: at.y - 96 });
			expect(await shape(page)).toEqual({ scale: 1, opacity: 0.5, text: 1, icon: 'none', moving: false });
			// No lighter than that while it is held.
			await slide(page, finger, { x: at.x, y: at.y - 140 });
			expect(await shape(page)).toMatchObject({ scale: 1, opacity: 0.5 });
			await finger.up();
		} finally {
			await page.close();
		}
	});

	it('goes back to its place and its full color when it is let go short of the way out', async () => {
		const page = await phone();
		try {
			const finger = await drag(page, [10, 20]);
			await page.raw.clock.runFor(300);
			await finger.up();
			const start = await hold(page, 0);
			expect(start.duration).toEqual([400, 150]);
			expect(start.scale).toBe(1);
			expect(start.opacity).toBeCloseTo(1 - 0.5 * (20 / 96), 2);
			await page.raw.evaluate(() => document.querySelector('.t-toast')!.getAnimations({ subtree: true }).forEach((animation) => animation.finish()));
			await settled(page);
			expect(await shape(page)).toEqual({ scale: 1, opacity: 1, text: 1, icon: 'none', moving: false });
		} finally {
			await page.close();
		}
	});

	it('does not lighten going down', async () => {
		const page = await phone();
		try {
			const rest = await shape(page);
			const at = await center(page);
			const finger = await page.finger();
			await finger.down(at);
			await slide(page, finger, { x: at.x, y: at.y + 20 });
			await slide(page, finger, { x: at.x, y: at.y + 60 });
			expect(await shape(page)).toEqual(rest);
			await finger.up();
		} finally {
			await page.close();
		}
	});

	it('goes half of the finger without lightening with less motion', async () => {
		const page = await phone({ reducedMotion: true });
		try {
			const rest = await shape(page);
			const finger = await drag(page, [20, 60]);
			expect(await shape(page)).toEqual(rest);
			expect(await top(page)).toBeCloseTo(16 - 30, 1);
			await finger.up();
		} finally {
			await page.close();
		}
	});
});
