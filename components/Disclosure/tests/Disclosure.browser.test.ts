import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

interface Frame {
	at: number;
	after: number;
	second: number;
	clip: string;
	opacity: string;
	top: number;
	bottom: number;
	inset: number;
}
interface Run {
	frames: Frame[];
	animations: { target: string; duration: number; easing: string; properties: string[] }[];
}

/** Clicks the head, then reads every frame for `ms`: where what follows is, what the body shows and what runs. */
const sample = (clicks: number[], ms: number) => `(async () => {
	const head = document.querySelector('.t-disc');
	const body = document.querySelector('.t-disc-body');
	const after = document.querySelector('#after-one');
	const second = document.querySelector('#after-two');
	const start = performance.now();
	const frames = [];
	const animations = [];
	const seen = new Set();
	const read = () => {
		for (const node of [body, after, second]) {
			for (const animation of node.getAnimations()) {
				if (seen.has(animation)) continue;
				seen.add(animation);
				const timing = animation.effect.getTiming();
				const properties = new Set();
				for (const frame of animation.effect.getKeyframes()) {
					for (const key of Object.keys(frame)) if (!['offset', 'computedOffset', 'easing', 'composite'].includes(key)) properties.add(key);
				}
				animations.push({ target: node === body ? 'body' : node.id, duration: timing.duration, easing: timing.easing, properties: [...properties] });
			}
		}
		frames.push({
			at: performance.now() - start,
			after: after.getBoundingClientRect().top,
			second: second.getBoundingClientRect().top,
			clip: getComputedStyle(body).clipPath,
			opacity: getComputedStyle(body).opacity,
			top: body.getBoundingClientRect().top,
			bottom: body.getBoundingClientRect().bottom,
			inset: getComputedStyle(body).clipPath === 'none' ? 0 : parseFloat(getComputedStyle(body).clipPath.split(' ')[2])
		});
	};
	const clicks = ${JSON.stringify(clicks)};
	let next = 0;
	head.click();
	await new Promise((resolve) => {
		const step = () => {
			read();
			const now = performance.now() - start;
			if (next < clicks.length && now >= clicks[next]) { next++; head.click(); }
			if (now < ${ms}) requestAnimationFrame(step); else resolve();
		};
		requestAnimationFrame(step);
	});
	return { frames, animations };
})()`;

const tops = (page: FixturePage) =>
	page.raw.evaluate(() => ({
		after: document.querySelector('#after-one')!.getBoundingClientRect().top,
		second: document.querySelector('#after-two')!.getBoundingClientRect().top,
		outside: document.querySelector('#outside')!.getBoundingClientRect().top
	}));
const run = (page: FixturePage, clicks: number[] = [], ms = 400) => page.raw.evaluate(sample(clicks, ms)) as Promise<Run>;
const allowed = new Set(['transform', 'clipPath', 'opacity']);
/** A curve as the token writes it: no spaces and no leading zeros. */
const curveOf = (easing: string) => easing.replace(/\s/g, '').replaceAll('0.', '.');
/** How many things the body holds: each one comes in on its own once the edge has passed. */
const held = (page: FixturePage) => page.raw.evaluate(() => document.querySelector('.t-disc-body')!.children.length);
/** What runs on each thing the body holds: its keyframes, its length, its delay and its curve. */
const content = (page: FixturePage) =>
	page.raw.evaluate(() =>
		[...document.querySelector('.t-disc-body')!.children].flatMap((child) =>
			child.getAnimations().map((animation) => {
				const effect = animation.effect as KeyframeEffect;
				const timing = effect.getTiming();
				return { frames: effect.getKeyframes().map((frame) => ({ opacity: Number(frame.opacity), translate: frame.translate ?? 'none' })), duration: timing.duration, delay: timing.delay, easing: timing.easing };
			})
		)
	);

/** A clock of our own: the fold is held at an exact time and its geometry is read there, so no frame arrives late. */
const LAB = `window.lab = (() => {
	const head = document.querySelector('.t-disc');
	const body = document.querySelector('.t-disc-body');
	const after = document.querySelector('#after-one');
	const folding = () => document.getAnimations().filter((animation) => !(animation instanceof CSSTransition));
	const lab = {
		/** Clicks the head and, as soon as the fold has made its animations, holds them at 0. The page stays busy for a stall in ms after the click. */
		async toggle(stall = 0) {
			const previous = new Set(folding());
			head.click();
			if (stall) setTimeout(() => { const until = performance.now() + stall; while (performance.now() < until); }, 0);
			for (let turn = 0; turn < 200 && !folding().some((animation) => !previous.has(animation)); turn++) await Promise.resolve();
			if (!folding().some((animation) => !previous.has(animation))) await new Promise((resolve) => setTimeout(resolve, 20));
			return lab.hold(0);
		},
		/** Holds every running fold at \`ms\`. */
		async hold(ms) {
			const list = folding();
			for (const animation of list) {
				animation.pause();
				animation.currentTime = ms;
			}
			await Promise.all(list.map((animation) => animation.ready));
			return list.length;
		},
		/** What runs on the body and on what follows, with its timing and what it animates. */
		describe() {
			return [body, after, document.querySelector('#after-two')].flatMap((node) => node.getAnimations().map((animation) => {
				const timing = animation.effect.getTiming();
				const properties = new Set();
				for (const frame of animation.effect.getKeyframes()) {
					for (const key of Object.keys(frame)) if (!['offset', 'computedOffset', 'easing', 'composite'].includes(key)) properties.add(key);
				}
				return { target: node === body ? 'body' : node.id, duration: timing.duration, easing: timing.easing, properties: [...properties] };
			}));
		},
		/** Where what follows is, how much of the body is cut and where its visible part ends, all at the held time. */
		read() {
			const clip = getComputedStyle(body).clipPath;
			const inset = clip === 'none' ? 0 : parseFloat(clip.split(' ')[2] || '0');
			const box = body.getBoundingClientRect();
			return { top: after.getBoundingClientRect().top, inset, shownTop: box.top, shownBottom: box.bottom - inset };
		},
		/** Lets every fold end and leaves the page at rest. */
		async rest() {
			for (const animation of folding()) animation.finish();
			for (let frame = 0; frame < 20 && document.getAnimations().some((animation) => !(animation instanceof CSSTransition)); frame++) await new Promise((resolve) => requestAnimationFrame(resolve));
		}
	};
	return lab;
})()`;
type Lab = {
	toggle(stall?: number): Promise<number>;
	describe(): Run['animations'];
	hold(ms: number): Promise<number>;
	read(): { top: number; inset: number; shownTop: number; shownBottom: number };
	rest(): Promise<void>;
};
const lab = async (page: FixturePage) => {
	await page.raw.evaluate(LAB);
	const call = <T>(name: keyof Lab, ...args: number[]) =>
		page.raw.evaluate(([method, values]) => (window as unknown as { lab: Record<string, (...a: number[]) => unknown> }).lab[method](...values), [name, args] as [string, number[]]) as Promise<T>;
	return {
		toggle: (stall = 0) => call<number>('toggle', stall),
		describe: () => call<Run['animations']>('describe'),
		hold: (ms: number) => call<number>('hold', ms),
		read: () => call<ReturnType<Lab['read']>>('read'),
		rest: () => call<void>('rest')
	};
};

describe('Disclosure folds with transform and clip in a real browser', () => {
	// A loaded runner can give the first frame after the 200 ms of the fold have passed: the stall is that runner. So
	// the fold is read at held times, never at the frames that happen to arrive
	it.each([0, 300])('opens without moving anything at the first frame, then slides what follows in 200 ms with --ease-out, with the page busy for %i ms after the click', async (stall) => {
		const page = await openFixture('DisclosureFixture');
		try {
			const before = await tops(page);
			const ease = await page.variable('.telar', '--ease-out');
			const kids = await held(page);
			const clock = await lab(page);
			expect(await clock.toggle(stall)).toBe(3 + kids);
			const animations = await clock.describe();
			// Held at 0: nothing has moved
			const tracks = [(await clock.read()).top];
			expect(Math.abs(tracks[0] - before.after)).toBeLessThan(1);
			for (const ms of [40, 80, 120, 160, 200]) {
				await clock.hold(ms);
				tracks.push((await clock.read()).top);
			}
			await clock.rest();
			const end = await tops(page);
			expect(end.after - before.after).toBeCloseTo(196, 0);
			expect(end.second - before.second).toBeCloseTo(196, 0);
			// It never goes backwards or overshoots, and it moves together with what follows
			for (let i = 1; i < tracks.length; i++) expect(tracks[i]).toBeGreaterThanOrEqual(tracks[i - 1] - 0.5);
			expect(Math.max(...tracks)).toBeLessThanOrEqual(end.after + 0.5);
			expect(tracks.some((top) => top > before.after + 5 && top < end.after - 5)).toBe(true);
			// The last frame of the animation is the first frame of the layout: no jump
			expect(Math.abs(tracks[tracks.length - 1] - end.after)).toBeLessThan(1);
			// Only transform, opacity and clip run, on the body and on what follows, in 200 ms
			expect(new Set(animations.map((animation) => animation.target))).toEqual(new Set(['body', 'after-one', 'after-two']));
			for (const animation of animations) {
				expect(animation.duration).toBe(200);
				expect(animation.properties.every((property) => allowed.has(property))).toBe(true);
				expect(curveOf(animation.easing)).toBe(ease);
			}
			expect(animations.find((animation) => animation.target === 'after-one')?.properties).toContain('transform');
			expect(animations.find((animation) => animation.target === 'body')?.properties).toContain('clipPath');
		} finally {
			await page.close();
		}
	});

	it('closes keeping what follows in place at the first frame and ends clean 196 higher', async () => {
		const page = await openFixture('DisclosureFixture', { props: { open: '1' } });
		try {
			const before = await tops(page);
			const kids = await held(page);
			const clock = await lab(page);
			expect(await clock.toggle()).toBe(3 + kids);
			// Held at 0: nothing has moved
			expect(Math.abs((await clock.read()).top - before.after)).toBeLessThan(1);
			// It only rises, until the last frame
			let last = before.after;
			for (const ms of [40, 80, 120, 160, 200]) {
				await clock.hold(ms);
				const top = (await clock.read()).top;
				expect(top).toBeLessThanOrEqual(last + 0.5);
				last = top;
			}
			// The last frame of the animation is the first frame of the layout: no jump
			await clock.rest();
			const end = await tops(page);
			expect(Math.abs(last - end.after)).toBeLessThan(1);
			expect(before.after - end.after).toBeCloseTo(196, 0);
			expect(await page.attribute('.t-disc', 'aria-expanded')).toBe('false');
			expect(await page.attribute('.t-disc-body', 'style')).toContain('display: none');
		} finally {
			await page.close();
		}
	});

	it('brings what it holds whole once its edge has passed: fading while it comes down 8, after --motion-stagger', async () => {
		const page = await openFixture('DisclosureFixture');
		try {
			const ease = await page.variable('.telar', '--ease-out');
			const clock = await lab(page);
			await clock.toggle();
			const runs = await content(page);
			expect(runs).toHaveLength(await held(page));
			for (const one of runs) {
				expect(one.frames).toEqual([{ opacity: 0, translate: '0px -8px' }, { opacity: 1, translate: 'none' }]);
				expect([one.duration, one.delay]).toEqual([200, 80]);
				expect(curveOf(one.easing)).toBe(ease);
			}
		} finally {
			await page.close();
		}
	});

	it('closes faster than it opens, in 150 with --ease-in, and what it holds fades first', async () => {
		const page = await openFixture('DisclosureFixture', { props: { open: '1' } });
		try {
			const ease = await page.variable('.telar', '--ease-in');
			const clock = await lab(page);
			await clock.toggle();
			for (const animation of await clock.describe()) {
				expect(animation.duration).toBe(150);
				expect(curveOf(animation.easing)).toBe(ease);
			}
			const runs = await content(page);
			expect(runs).toHaveLength(await held(page));
			for (const one of runs) {
				expect(one.frames.map((frame) => frame.opacity)).toEqual([1, 0, 0]);
				expect(one.duration).toBe(150);
			}
		} finally {
			await page.close();
		}
	});

	// A loaded machine paints few frames, far apart: what is left behind is read once the fold has ended, not after a fixed time
	it.each([0, 250])('animates no height, margin or grid rows and leaves nothing behind when it ends, busy %i ms a frame', async (busy) => {
		const page = await openFixture('DisclosureFixture', { busy });
		try {
			for (const clicks of [[], []]) {
				await run(page, clicks, 400);
				await page.raw.waitForFunction(() => document.getAnimations().length === 0);
				const left = await page.raw.evaluate(() =>
					['.t-disc-body', '#after-one', '#after-two', '#group'].map((selector) => {
						const node = document.querySelector(selector) as HTMLElement;
						return { selector, running: node.getAnimations().length, inline: node.getAttribute('style') ?? '', transform: getComputedStyle(node).transform, clip: getComputedStyle(node).clipPath };
					})
				);
				for (const one of left) {
					expect(one.running).toBe(0);
					expect(one.inline).not.toContain('transform');
					expect(one.transform).toBe('none');
					expect(one.clip).toBe('none');
				}
			}
		} finally {
			await page.close();
		}
	});

	it('closed it takes no space and has no margin to jump', async () => {
		const page = await openFixture('DisclosureFixture');
		try {
			const section = await page.rect('.t-disc-s');
			const head = await page.rect('.t-disc');
			expect(Math.round(section.height)).toBe(Math.round(head.height));
			expect(await page.style('.t-disc-body', ['display', 'marginTop'])).toEqual({ display: 'none', marginTop: '0px' });
		} finally {
			await page.close();
		}
	});

	it('a second toggle in the middle of the animation ends clean and in the right place', async () => {
		const page = await openFixture('DisclosureFixture');
		try {
			const before = await tops(page);
			await run(page, [90], 500);
			expect(await page.attribute('.t-disc', 'aria-expanded')).toBe('false');
			const end = await tops(page);
			expect(Math.abs(end.after - before.after)).toBeLessThan(1);
			expect(await page.raw.evaluate(() => document.querySelectorAll('#group *').length && [...document.querySelectorAll('#group *')].every((node) => node.getAnimations().length === 0 && getComputedStyle(node).transform === 'none'))).toBe(true);
			// And the other way: closed then opened again during the fold
			await run(page, [], 400);
			await run(page, [90], 500);
			expect(await page.attribute('.t-disc', 'aria-expanded')).toBe('true');
			const open = await tops(page);
			expect(open.after - before.after).toBeCloseTo(196, 0);
			expect(await page.raw.evaluate(() => [...document.querySelectorAll('#group *')].every((node) => node.getAnimations().length === 0))).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('reverses from where it is when the second toggle comes mid-way, with no jump', async () => {
		const page = await openFixture('DisclosureFixture');
		try {
			const clock = await lab(page);
			await clock.toggle();
			await clock.hold(90);
			const midway = await clock.read();
			expect(midway.top).toBeGreaterThan(90);
			// The reversal starts where the fold was
			await clock.toggle();
			const reversed = await clock.read();
			expect(Math.abs(reversed.top - midway.top)).toBeLessThan(1);
			expect(Math.abs(reversed.inset - midway.inset)).toBeLessThan(1);
			// And goes back to where it came from
			await clock.hold(200);
			expect(Math.abs((await clock.read()).top - (await tops(page)).after)).toBeLessThan(1);
		} finally {
			await page.close();
		}
	});

	it('with reduced motion only fades the body in 120 ms and moves nothing', async () => {
		const page = await openFixture('DisclosureFixture', { reducedMotion: true });
		try {
			const before = await tops(page);
			const result = await run(page);
			expect(result.animations).toHaveLength(1);
			expect(result.animations[0]).toMatchObject({ target: 'body', duration: 120, properties: ['opacity'] });
			// Layout changes at once (accepted) and nothing is displaced by a transform
			const end = await tops(page);
			expect(end.after - before.after).toBeCloseTo(196, 0);
			expect(result.frames.every((frame) => Math.abs(frame.after - end.after) < 1)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('keeps the chevron turning 180 in 200 ms', async () => {
		const page = await openFixture('DisclosureFixture');
		try {
			expect(await page.style('.t-disc-i svg', ['transitionDuration'])).toEqual({ transitionDuration: '0.2s' });
			await page.raw.click('.t-disc');
			await page.raw.waitForTimeout(300);
			expect(await page.style('.t-disc-i svg', ['transform'])).toEqual({ transform: 'matrix(-1, 0, 0, -1, 0, 0)' });
		} finally {
			await page.close();
		}
	});
});

/** The inset at the bottom of a computed `clip-path`, in pixels. */
const insetOf = (clip: string) => (clip === 'none' ? 0 : parseFloat(clip.split(/\s+/)[2] ?? '0'));

describe('Disclosure fold geometry and robustness', () => {
	it('a third tap, after two reversals, continues from where the fold is', async () => {
		const page = await openFixture('DisclosureFixture');
		try {
			const clock = await lab(page);
			await clock.toggle();
			// Open, reverse at about 45 %, reverse again a little later: three taps in all
			await clock.hold(90);
			const first = await clock.read();
			await clock.toggle();
			const second = await clock.read();
			expect(Math.abs(second.top - first.top)).toBeLessThan(1);
			expect(Math.abs(second.inset - first.inset)).toBeLessThan(1);
			await clock.hold(60);
			const third = await clock.read();
			await clock.toggle();
			const last = await clock.read();
			expect(Math.abs(last.top - third.top)).toBeLessThan(1);
			expect(Math.abs(last.inset - third.inset)).toBeLessThan(1);
			// It ends open, clean
			await clock.rest();
			expect(await page.attribute('.t-disc', 'aria-expanded')).toBe('true');
		} finally {
			await page.close();
		}
	});

	for (const gap of ['0', '8']) {
		it(`never paints the body past the top of what follows with ${gap} between them`, async () => {
			const page = await openFixture('DisclosureFixture', { props: { gap } });
			try {
				const clock = await lab(page);
				for (const open of [true, false]) {
					await clock.toggle();
					for (let ms = 0; ms <= 200; ms += 10) {
						await clock.hold(ms);
						const frame = await clock.read();
						// While some of the body shows, its visible bottom is not past the top of what follows
						if (frame.shownBottom > frame.shownTop + 0.5) expect(frame.shownBottom).toBeLessThanOrEqual(frame.top + 0.5);
					}
					await clock.rest();
					expect(await page.attribute('.t-disc', 'aria-expanded')).toBe(open ? 'true' : 'false');
				}
			} finally {
				await page.close();
			}
		});
	}

	it('slides only what moves: not a neighbour in a row, not a fixed element', async () => {
		const page = await openFixture('DisclosureLayoutFixture', { props: { layout: 'grid' } });
		try {
			const running = await page.raw.evaluate(async () => {
				(document.querySelector('.t-disc') as HTMLElement).click();
				await new Promise((resolve) => requestAnimationFrame(resolve));
				return [...document.querySelectorAll('.t-disc-s, .t-disc-body')].map((node) => node.getAnimations().length);
			});
			// Only the body of the left disclosure runs: not the right one, neither its body nor the section
			expect(running).toEqual([0, 1, 0, 0]);
		} finally {
			await page.close();
		}
		const other = await openFixture('DisclosureLayoutFixture', { props: { layout: 'fixed' } });
		try {
			const running = await other.raw.evaluate(async () => {
				(document.querySelector('.t-disc') as HTMLElement).click();
				await new Promise((resolve) => requestAnimationFrame(resolve));
				return { fixed: document.querySelector('#fixed')!.getAnimations().length, after: document.querySelector('#after-one')!.getAnimations().length };
			});
			expect(running).toEqual({ fixed: 0, after: 1 });
		} finally {
			await other.close();
		}
	});

	it('still opens and closes when the motion tokens have no value', async () => {
		const page = await openFixture('DisclosureFixture', { props: { tokens: 'none' } });
		try {
			await page.raw.click('.t-disc');
			await page.raw.waitForTimeout(500);
			expect(await page.attribute('.t-disc', 'aria-expanded')).toBe('true');
			expect((await page.style('.t-disc-body', ['display'])).display).not.toBe('none');
			await page.raw.click('.t-disc');
			await page.raw.waitForTimeout(500);
			expect((await page.style('.t-disc-body', ['display'])).display).toBe('none');
			expect(await page.raw.evaluate(() => document.querySelector('.t-disc-body')!.getAnimations().length)).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('a second change in the same tick starts the second fold where the first was', async () => {
		const page = await openFixture('DisclosureFixture');
		try {
			const seen = await page.raw.evaluate(async () => {
				const head = document.querySelector('.t-disc') as HTMLElement;
				const body = document.querySelector('.t-disc-body') as HTMLElement;
				const after = document.querySelector('#after-one') as HTMLElement;
				const top = after.getBoundingClientRect().top;
				head.click();
				await Promise.resolve();
				head.click();
				await new Promise((resolve) => requestAnimationFrame(resolve));
				return { moved: after.getBoundingClientRect().top - top, display: getComputedStyle(body).display, clip: getComputedStyle(body).clipPath };
			});
			// Closed again: it never showed, and what follows never moved
			expect(Math.abs(seen.moved)).toBeLessThan(4);
			if (seen.display !== 'none') expect(insetOf(seen.clip)).toBeGreaterThan(170);
		} finally {
			await page.close();
		}
	});
});

describe('Disclosure, the arrow at its end', () => {
	it('keeps the whole circle it paints on hover inside its section, ending at the right edge of the column', async () => {
		const page = await openFixture('DisclosureFixture');
		try {
			const one = await page.raw.evaluate(() => {
				const column = document.getElementById('group')!.getBoundingClientRect();
				const button = document.querySelector('.t-disc')!.getBoundingClientRect();
				const arrow = document.querySelector('.t-disc-i')!.getBoundingClientRect();
				return { column: column.right, button: button.right, arrow: arrow.right };
			});
			expect(Math.abs(one.arrow - one.column)).toBeLessThanOrEqual(0.5);
			expect(one.button).toBeLessThanOrEqual(one.column + 0.5);
		} finally {
			await page.close();
		}
	});
});
