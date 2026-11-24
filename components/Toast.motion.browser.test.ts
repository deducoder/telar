import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../tests/repo/browser/harness';
import { ALLOWED_KEYFRAME } from '../tests/repo/motion';
import { center, log, phone, slide, top } from '../tests/repo/browser/toast';
import { easing, milliseconds } from './motion';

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
