import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';
import { curve } from '../../../tests/repo/browser/motion';

afterAll(closeHarness);

describe('Sortable with a finger', () => {
	it('moves an item down when the finger drags its handle, without scrolling the page', async () => {
		const page = await openFixture('SortableFixture', { width: 360, height: 760, touch: true });
		try {
			const grip = await page.rect('.t-sort .it:nth-of-type(1) .t-grip');
			const second = await page.rect('.t-sort .it:nth-of-type(2)');
			const at = { x: grip.left + grip.width / 2, y: grip.top + grip.height / 2 };
			await page.swipe(at, { x: at.x, y: second.top + second.height + 8 }, 12);
			expect(await page.evaluate(() => (window as unknown as { __order: string[] }).__order)).toEqual(['b', 'a', 'c']);
			expect(await page.evaluate(() => window.scrollY)).toBe(0);
		} finally {
			await page.close();
		}
	});
});

type Page = Awaited<ReturnType<typeof openFixture>>;

/** Takes the first row by its handle with the pointer and holds it `by` px lower, without letting it go. */
async function take(page: Page, by: number) {
	const grip = await page.rect('.t-sort .it:nth-of-type(1) .t-grip');
	const at = { x: grip.left + grip.width / 2, y: grip.top + grip.height / 2 };
	await page.raw.mouse.move(at.x, at.y);
	await page.raw.mouse.down();
	await page.raw.mouse.move(at.x, at.y + by, { steps: 12 });
}

/** Each row as it is meant to be drawn: the transform asked for, and the transition that takes it there. */
const rows = (page: Page) =>
	page.evaluate<{ transform: string; duration: string; easing: string; property: string }[]>(
		`[...document.querySelectorAll('.t-sort .it')].map((row) => { const style = getComputedStyle(row); return { transform: row.style.transform, duration: style.transitionDuration, easing: style.transitionTimingFunction, property: style.transitionProperty }; })`
	);

describe('Sortable makes room for the row being dragged', () => {
	it('moves the others up a row as it passes them, with --ease-out in --motion-base, and draws no line', async () => {
		const page = await openFixture('SortableFixture', { width: 360, height: 760 });
		try {
			const [one, two] = [await page.rect('.t-sort .it:nth-of-type(1)'), await page.rect('.t-sort .it:nth-of-type(2)')];
			const pitch = two.top - one.top;
			const ease = curve(await page.variable('.telar', '--ease-out'));
			// Past the middle of the second row only: the second goes up to make room, the third stays.
			await take(page, pitch * 1.25);
			let drawn = await rows(page);
			expect(drawn[1].transform).toBe(`translateY(${-pitch}px)`);
			expect(drawn[2].transform).toBe('');
			// Past the third too: both make room.
			const grip = await page.rect('.t-sort .it:nth-of-type(1) .t-grip');
			await page.raw.mouse.move(grip.left + grip.width / 2, one.top + one.height / 2 + pitch * 2.25, { steps: 6 });
			drawn = await rows(page);
			expect(drawn.slice(1).map((row) => row.transform)).toEqual([`translateY(${-pitch}px)`, `translateY(${-pitch}px)`]);
			for (const row of drawn.slice(1)) {
				expect(row.property).toBe('transform');
				expect(row.duration).toBe('0.2s');
				expect(curve(row.easing)).toBe(ease);
			}
			// The row in the hand follows it with no transition.
			expect(drawn[0].duration).toBe('0s');
			expect(await page.raw.locator('.t-sort .drop').count()).toBe(0);
			await page.raw.mouse.up();
		} finally {
			await page.close();
		}
	});
});

describe('Sortable makes room as tall as the row being dragged', () => {
	it('moves the others by the height of that row and the gap, when it is taller than the first', async () => {
		const page = await openFixture('SortableFixture', { width: 360, height: 760, props: { detail: 'A detail long enough to take three lines under its label in a list as narrow as a phone' } });
		try {
			const [two, three] = [await page.rect('.t-sort .it:nth-of-type(2)'), await page.rect('.t-sort .it:nth-of-type(3)')];
			const first = await page.rect('.t-sort .it:nth-of-type(1)');
			expect(three.height).toBeGreaterThan(first.height);
			const grip = await page.rect('.t-sort .it:nth-of-type(3) .t-grip');
			const at = { x: grip.left + grip.width / 2, y: grip.top + grip.height / 2 };
			await page.raw.mouse.move(at.x, at.y);
			await page.raw.mouse.down();
			// Up past the middle of the second row: it goes down by the height of the third and the gap between them.
			await page.raw.mouse.move(at.x, two.top + two.height / 2 - 4, { steps: 12 });
			const room = three.height + (three.top - (two.top + two.height));
			expect((await rows(page))[1].transform).toBe(`translateY(${room}px)`);
			await page.raw.mouse.up();
		} finally {
			await page.close();
		}
	});

	it('knows where it drops after the page scrolls under the finger', async () => {
		const page = await openFixture('SortableFixture', { width: 360, height: 760 });
		try {
			const [one, two] = [await page.rect('.t-sort .it:nth-of-type(1)'), await page.rect('.t-sort .it:nth-of-type(2)')];
			const pitch = two.top - one.top;
			await take(page, pitch * 0.3);
			expect((await rows(page))[1].transform).toBe('');
			// The page goes up a row under a finger that stays: the finger is now past the middle of the second row.
			await page.raw.evaluate((by) => window.scrollBy(0, by), pitch);
			const grip = await page.rect('.t-sort .it.is-lifted .t-grip');
			await page.raw.mouse.move(grip.left + grip.width / 2, one.top + one.height / 2 + pitch * 0.3 + 1);
			expect((await rows(page))[1].transform).toBe(`translateY(${-pitch}px)`);
			await page.raw.mouse.up();
		} finally {
			await page.close();
		}
	});
});

describe('Sortable lets go of the row being dragged', () => {
	/** The animations on each row, as their keyframes of transform, length and curve. */
	/** From now on, every animation a row is given is written down as it is made: a machine that paints few frames may end it before it is read. */
	const record = (page: Page) =>
		page.raw.evaluate(() => {
			const made: Animation[] = ((window as unknown as { __made: Animation[] }).__made = []);
			const animate = Element.prototype.animate;
			Element.prototype.animate = function (...args: Parameters<Element['animate']>) {
				const animation = animate.apply(this, args);
				if (this.matches('.t-sort .it')) made.push(animation);
				return animation;
			};
		});
	const moving = (page: Page) =>
		page.evaluate<{ label: string; frames: string[]; duration: number; easing: string }[]>(
			`window.__made.map((a) => ({ label: a.effect.target.textContent.trim(), frames: a.effect.getKeyframes().map((f) => f.transform), duration: a.effect.getTiming().duration, easing: a.effect.getTiming().easing }))`
		);
	/** Waits until the row in the hand has caught up with it: the same place two frames in a row. */
	const caughtUp = (page: Page) =>
		page.raw.evaluate(async () => {
			const top = () => document.querySelector('.t-sort .it.is-lifted')!.getBoundingClientRect().top;
			let [last, still] = [top(), 0];
			while (still < 2) {
				await new Promise((resolve) => requestAnimationFrame(resolve));
				const now = top();
				still = now === last ? still + 1 : 0;
				last = now;
			}
		});

	for (const [where, by, order] of [
		['in its room', 1.25, ['b', 'a', 'c']],
		['where it was', 0.3, ['a', 'b', 'c']]
	] as const) {
		// A loaded machine paints few frames, far apart: the others are read once they have made room, not after a fixed time
		it.each([0, 250])(`brings it ${where} with the spring in --motion-slide, from where it was let go, and the others stay, busy %i ms a frame`, async (busy) => {
			const page = await openFixture('SortableFixture', { width: 360, height: 760, busy });
			try {
				const [one, two] = [await page.rect('.t-sort .it:nth-of-type(1)'), await page.rect('.t-sort .it:nth-of-type(2)')];
				const pitch = two.top - one.top;
				await take(page, pitch * by);
				// The others have finished making room.
				await page.raw.waitForFunction(() => [...document.querySelectorAll('.t-sort .it:not(.is-lifted)')].every((row) => row.getAnimations().length === 0));
				await caughtUp(page);
				await record(page);
				const held = await page.rect('.t-sort .it.is-lifted');
				const others = await page.evaluate<number[]>(`[...document.querySelectorAll('.t-sort .it:not(.is-lifted)')].map((row) => row.getBoundingClientRect().top)`);
				await page.raw.mouse.up();
				expect(await page.evaluate(() => (window as unknown as { __order: string[] }).__order)).toEqual(order);
				const runs = await moving(page);
				expect(runs).toHaveLength(1);
				const [run] = runs;
				expect(run.label).toContain('Item a');
				expect(run.duration).toBe(400);
				// WebKit writes the heights of a linear() back with two decimals.
				const heights = (written: string) => curve(written).replace(/^linear\(|\)$/g, '').split(',').map(Number);
				const spring = heights(await page.variable('.telar', '--spring'));
				expect(heights(run.easing)).toHaveLength(spring.length);
				heights(run.easing).forEach((height, i) => expect(height).toBeCloseTo(spring[i], 1));
				expect(run.frames[1]).toBe('none');
				// It starts where the hand left it.
				await page.raw.evaluate(() => (window as unknown as { __made: Animation[] }).__made.forEach((a) => {
						a.pause();
						a.currentTime = 0;
					}));
				const index = order.indexOf('a') + 1;
				expect(Math.abs((await page.rect(`.t-sort .it:nth-of-type(${index})`)).top - held.top)).toBeLessThan(1);
				// The others are where they made room: nothing jumps when the order is kept.
				const now = await page.evaluate<number[]>(`[...document.querySelectorAll('.t-sort .it')].filter((_, i) => i !== ${index - 1}).map((row) => row.getBoundingClientRect().top)`);
				expect(now.map(Math.round)).toEqual(others.map(Math.round));
			} finally {
				await page.close();
			}
		});
	}
});

describe('Sortable with less motion', () => {
	const animated = (page: Page) => page.evaluate<number>(`[...document.querySelectorAll('.t-sort .it')].flatMap((row) => row.getAnimations()).length`);

	it('changes the places of the others without sliding them, and lets go of a row with no spring', async () => {
		const page = await openFixture('SortableFixture', { width: 360, height: 760, reducedMotion: true });
		try {
			const [one, two] = [await page.rect('.t-sort .it:nth-of-type(1)'), await page.rect('.t-sort .it:nth-of-type(2)')];
			await take(page, (two.top - one.top) * 1.25);
			const drawn = await rows(page);
			expect(drawn[1].transform).not.toBe('');
			expect(drawn.map((row) => row.duration)).toEqual(['0s', '0s', '0s']);
			await page.raw.mouse.up();
			expect(await animated(page)).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('moves a row with the keyboard without sliding the rows', async () => {
		const page = await openFixture('SortableFixture', { reducedMotion: true });
		try {
			await page.raw.locator('.t-grip').first().focus();
			await page.raw.keyboard.press('Space');
			await page.raw.keyboard.press('ArrowDown');
			expect(await animated(page)).toBe(0);
			await page.raw.keyboard.press('Escape');
			expect(await animated(page)).toBe(0);
		} finally {
			await page.close();
		}
	});
});

describe('Sortable keeps a dragged row inside its list', () => {
	for (const touch of [true, false]) {
		it(`stops the row at the top of the first row and the bottom of the last, dragged with ${touch ? 'a finger' : 'the pointer'}`, async () => {
			const page = await openFixture('SortableFixture', { width: 360, height: 760, touch });
			try {
				const rows = '.t-sort .it';
				const first = await page.rect(`${rows}:nth-of-type(1)`);
				const last = await page.rect(`${rows}:nth-of-type(3)`);
				const grip = await page.rect(`${rows}:nth-of-type(2) .t-grip`);
				const at = { x: grip.left + grip.width / 2, y: grip.top + grip.height / 2 };
				const hold = async (to: number) => {
					if (touch) {
						const finger = await page.finger();
						await finger.down(at);
						for (let i = 1; i <= 12; i++) await finger.move({ x: at.x, y: at.y + ((to - at.y) * i) / 12 });
						return async () => finger.up();
					}
					await page.raw.mouse.move(at.x, at.y);
					await page.raw.mouse.down();
					await page.raw.mouse.move(at.x, to, { steps: 12 });
					return () => page.raw.mouse.up();
				};
				const up = await hold(2);
				expect((await page.rect(`${rows}.is-lifted`)).top).toBeGreaterThanOrEqual(first.top - 0.5);
				await up();
				const down = await hold(740);
				const lifted = await page.rect(`${rows}.is-lifted`);
				expect(lifted.top + lifted.height).toBeLessThanOrEqual(last.top + last.height + 0.5);
				await down();
			} finally {
				await page.close();
			}
		});
	}
});

describe('Sortable with the keyboard', () => {
	const order = (page: Awaited<ReturnType<typeof openFixture>>) => page.evaluate(() => (window as unknown as { __order: string[] }).__order);

	it('lifts with Space, moves with the arrows keeping the focus on the handle, and drops with Enter', async () => {
		const page = await openFixture('SortableFixture');
		try {
			await page.raw.locator('.t-grip').first().focus();
			await page.raw.keyboard.press('Space');
			await page.raw.keyboard.press('ArrowDown');
			await page.raw.keyboard.press('ArrowDown');
			expect(await order(page)).toEqual(['b', 'c', 'a']);
			expect(await page.raw.evaluate(() => document.activeElement === document.querySelectorAll('.t-grip')[2])).toBe(true);
			expect(await page.raw.locator('.t-grip[aria-pressed="true"]').count()).toBe(1);
			await page.raw.keyboard.press('Enter');
			expect(await page.raw.locator('.t-grip[aria-pressed="true"]').count()).toBe(0);
			expect(await order(page)).toEqual(['b', 'c', 'a']);
		} finally {
			await page.close();
		}
	});

	/** What each row runs after a key: from how far it slides, in how long and with which curve. */
	const slides = (page: Page) =>
		page.evaluate<{ label: string; from: string; to: string; duration: number; easing: string }[]>(
			`[...document.querySelectorAll('.t-sort .it')].flatMap((row) => row.getAnimations().filter((a) => !(a instanceof CSSTransition)).map((a) => { const frames = a.effect.getKeyframes(); return { label: row.querySelector('span').textContent, from: frames[0].translate, to: frames[1].translate, duration: a.effect.getTiming().duration, easing: a.effect.getTiming().easing }; }))`
		);

	for (const key of ['ArrowDown', 'Escape'] as const) {
		it(`slides the rows that change place with ${key === 'Escape' ? 'Escape' : 'an arrow'}, in --motion-base with --ease-out, instead of swapping them at once`, async () => {
			const page = await openFixture('SortableFixture');
			try {
				const [one, two] = [await page.rect('.t-sort .it:nth-of-type(1)'), await page.rect('.t-sort .it:nth-of-type(2)')];
				const pitch = two.top - one.top;
				await page.raw.locator('.t-grip').first().focus();
				await page.raw.keyboard.press('Space');
				await page.raw.keyboard.press('ArrowDown');
				if (key === 'Escape') {
					await page.raw.evaluate(() => document.querySelectorAll('.t-sort .it').forEach((row) => row.getAnimations().forEach((a) => a.finish())));
					await page.raw.keyboard.press('Escape');
				}
				const runs = await slides(page);
				const ease = curve(await page.variable('.telar', '--ease-out'));
				// The one that moved comes from a row above, the one it passed from a row below; back with Escape, the other way.
				const sign = key === 'Escape' ? -1 : 1;
				expect(runs.map((run) => [run.label, run.from]).sort()).toEqual([
					['Item a', `0px ${-pitch * sign}px`],
					['Item b', `0px ${pitch * sign}px`]
				]);
				for (const run of runs) {
					expect(run.to).toBe('none');
					expect(run.duration).toBe(200);
					expect(curve(run.easing)).toBe(ease);
				}
			} finally {
				await page.close();
			}
		});
	}

	it('puts the item back with Escape', async () => {
		const page = await openFixture('SortableFixture');
		try {
			await page.raw.locator('.t-grip').nth(1).focus();
			await page.raw.keyboard.press('Space');
			await page.raw.keyboard.press('ArrowUp');
			expect(await order(page)).toEqual(['b', 'a', 'c']);
			await page.raw.keyboard.press('Escape');
			expect(await order(page)).toEqual(['a', 'b', 'c']);
			expect(await page.raw.evaluate(() => document.activeElement === document.querySelectorAll('.t-grip')[1])).toBe(true);
		} finally {
			await page.close();
		}
	});
});

describe('Sortable when its list goes away during a drag', () => {
	it('does not throw when the finger keeps moving and lifts', async () => {
		const page = await openFixture('SortableFixture', { touch: true });
		const errors: string[] = [];
		page.raw.on('pageerror', (error) => errors.push(error.message));
		try {
			const grip = await page.rect('.t-sort .it:nth-of-type(2) .t-grip');
			const at = { x: grip.left + grip.width / 2, y: grip.top + grip.height / 2 };
			const finger = await page.finger();
			await finger.down(at);
			await finger.move({ x: at.x, y: at.y + 10 });
			await page.evaluate(() => (window as unknown as { __hide: () => void }).__hide());
			await finger.move({ x: at.x, y: at.y + 30 });
			await finger.move({ x: at.x, y: at.y + 50 });
			await finger.up();
			await page.raw.waitForTimeout(50);
			expect(errors).toEqual([]);
		} finally {
			await page.close();
		}
	});
});
