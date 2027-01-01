import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import { bornStill } from '../../../tests/browser/midway';
import { ALLOWED_KEYFRAME } from '../../../tests/guard/motion';

afterAll(closeHarness);

/** Clicks "Grow", pauses what the sheet animates at its first frame and reads the clip there, at its last frame and at rest. */
const change = (button: string) => `(async () => {
	const sheet = document.querySelector('.t-sheet');
	const before = sheet.getBoundingClientRect();
	document.querySelector('${button}').click();
	await new Promise((resolve) => requestAnimationFrame(resolve));
	const animations = sheet.getAnimations().filter((animation) => animation.effect.getKeyframes().length > 0);
	const grown = [];
	for (const animation of animations) {
		animation.pause();
		animation.currentTime = 0;
		const keys = new Set(animation.effect.getKeyframes().flatMap((frame) => Object.keys(frame)));
		for (const name of ['offset', 'computedOffset', 'easing', 'composite']) keys.delete(name);
		const timing = animation.effect.getTiming();
		grown.push({ duration: timing.duration, easing: timing.easing, properties: [...keys] });
	}
	await new Promise((resolve) => requestAnimationFrame(resolve));
	const start = sheet.getBoundingClientRect();
	const clipStart = getComputedStyle(sheet).clipPath;
	for (const animation of animations) animation.currentTime = animation.effect.getTiming().duration;
	await new Promise((resolve) => requestAnimationFrame(resolve));
	const clipEnd = getComputedStyle(sheet).clipPath;
	for (const animation of animations) animation.finish();
	await new Promise((resolve) => requestAnimationFrame(resolve));
	const after = sheet.getBoundingClientRect();
	return {
		grown,
		clipStart,
		clipEnd,
		rest: getComputedStyle(sheet).clipPath,
		before: { top: before.top, height: before.height },
		start: { top: start.top, height: start.height },
		after: { top: after.top, height: after.height }
	};
})()`;

interface Run {
	grown: { duration: number; easing: string; properties: string[] }[];
	clipStart: string;
	clipEnd: string;
	rest: string;
	before: { top: number; height: number };
	start: { top: number; height: number };
	after: { top: number; height: number };
}

/** The four sides of an `inset(...)`, as the browser writes it with one to four values. */
function sides(clip: string): [number, number, number, number] {
	const values = clip.match(/inset\(([^)]*?)(?: round|\))/)![1].trim().split(/\s+/).map(parseFloat);
	const [top, right = top, bottom = top, left = right] = values;
	return [top, right, bottom, left];
}

const grow = change('#grow');

/** Runs one of these in the page with the movement of the sheet held from its start. */
const held = async (page: Awaited<ReturnType<typeof openFixture>>, script: string): Promise<unknown> => {
	const free = await bornStill(page.raw, '.t-sheet');
	try {
		return await page.raw.evaluate(script);
	} finally {
		await free();
	}
};

const openAndSettle = async (page: Awaited<ReturnType<typeof openFixture>>) => {
	await page.raw.click('#open');
	await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
};

const cases = [
	{ name: 'a section opened from the page on a phone', options: { width: 360, height: 760, touch: true, props: { section: '1' } } },
	{ name: 'a section opened from the page in a wide window', options: { width: 1100, height: 760, props: { section: '1' } } }
] as const;

for (const one of cases) {
	describe(`growing ${one.name}`, () => {
		it('reveals the new size with a clip of 400 ms and never animates its height', async () => {
			const page = await openFixture('SheetGrowFixture', one.options);
			try {
				await openAndSettle(page);
				const run = (await held(page, grow)) as Run;
				expect(run.after.height).toBeGreaterThan(run.before.height + 100);
				const properties = run.grown.flatMap((animation) => animation.properties);
				expect(properties).toContain('clipPath');
				for (const property of properties) expect(ALLOWED_KEYFRAME).toContain(property);
				const clip = run.grown.find((animation) => animation.properties.includes('clipPath'))!;
				expect(clip.duration).toBe(400);
				expect(clip.easing).toBe('cubic-bezier(0.32, 0.72, 0, 1)');
			} finally {
				await page.close();
			}
		});

		it('starts showing exactly the old size and ends on the new one with no jump', async () => {
			const page = await openFixture('SheetGrowFixture', one.options);
			try {
				await openAndSettle(page);
				const run = (await held(page, grow)) as Run;
				const taller = run.after.height - run.before.height;
				// The box is the new one from the first frame; the clip hides what was not there yet.
				expect(run.start.height).toBeCloseTo(run.after.height, 0);
				const [top, , bottom] = sides(run.clipStart);
				expect(run.after.height - top - bottom).toBeCloseTo(run.before.height, 0);
				expect(top).toBeCloseTo(taller, 0);
				expect(bottom).toBe(0);
				expect(sides(run.clipEnd)).toEqual([0, 0, 0, 0]);
				expect(run.rest).toBe('none');
			} finally {
				await page.close();
			}
		});

		it('does not animate under less motion', async () => {
			const page = await openFixture('SheetGrowFixture', { ...one.options, reducedMotion: true });
			try {
				await openAndSettle(page);
				const run = (await held(page, grow)) as Run;
				expect(run.grown).toEqual([]);
				expect(run.after.height).toBeGreaterThan(run.before.height + 100);
			} finally {
				await page.close();
			}
		});

		it('shrinks by moving the clip over its old box, then lands on the new one', async () => {
			const page = await openFixture('SheetGrowFixture', one.options);
			try {
				await openAndSettle(page);
				await page.raw.click('#grow');
				await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
				const run = (await held(page, change('#shrink'))) as Run;
				const properties = run.grown.flatMap((animation) => animation.properties);
				expect(properties).toContain('clipPath');
				for (const property of properties) expect(ALLOWED_KEYFRAME).toContain(property);
				// The old box is kept at its height while the clip closes in, and gives way to the new one at the last frame.
				expect(run.start.height).toBeCloseTo(run.before.height, 0);
				expect(sides(run.clipStart)).toEqual([0, 0, 0, 0]);
				const [top, , bottom] = sides(run.clipEnd);
				expect(run.before.height - top - bottom).toBeCloseTo(run.after.height, 0);
				expect(run.after.height).toBeLessThan(run.before.height - 100);
				expect(run.rest).toBe('none');
			} finally {
				await page.close();
			}
		});
	});
}

type Page = Awaited<ReturnType<typeof openFixture>>;
const phone = { width: 360, height: 760, touch: true, props: { section: '1' } } as const;
const frame = `new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))`;

/** Everything a test needs to know about the sheet right now. */
const look = `(() => {
	const sheet = document.querySelector('.t-sheet');
	const rect = sheet.getBoundingClientRect();
	const clip = getComputedStyle(sheet).clipPath;
	const values = clip.startsWith('inset(') ? clip.match(/inset\\(([^)]*?)(?: round|\\))/)[1].trim().split(/\\s+/).map(parseFloat) : [0];
	const [top, right = top, bottom = top] = values;
	return { height: rect.height, bottom: rect.bottom, visible: rect.height - top - bottom, maxHeight: getComputedStyle(sheet).maxHeight, inline: sheet.style.height };
})()`;

/** Clicks `button`, stops what the sheet animates by its clip at `at` ms and tells the animations that run. */
const pauseAt = (button: string, at: number) => `(async () => {
	document.querySelector('${button}').click();
	await ${frame};
	const clips = document.querySelector('.t-sheet').getAnimations().filter((animation) => animation.effect.getKeyframes().some((key) => 'clipPath' in key));
	for (const animation of clips) { animation.pause(); animation.currentTime = ${at}; }
	await ${frame};
	return clips.length;
})()`;

const grownSection = async () => {
	const page = await openFixture('SheetGrowFixture', phone);
	await openAndSettle(page);
	await page.raw.click('#grow');
	await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
	return page;
};

describe('a sheet whose clip is running', () => {
	it('keeps the box it holds when its layout changes, and ends on the layout of the moment', async () => {
		const page = await grownSection();
		try {
			expect(await held(page, pauseAt('#shrink', 0))).toBe(1);
			const kept = (await page.raw.evaluate(look)) as { height: number };
			// The keyboard opens: the sheet is lifted 300 and the layout string it is given changes.
			await page.cutViewport({ height: 460 });
			await page.raw.evaluate(`${frame}`);
			const lifted = (await page.raw.evaluate(look)) as { height: number; bottom: number };
			expect(lifted.height).toBe(kept.height);
			expect(lifted.bottom).toBe(460);
			await page.raw.evaluate(`(async () => { for (const animation of document.querySelector('.t-sheet').getAnimations()) animation.finish(); await ${frame}; })()`);
			const rest = (await page.raw.evaluate(look)) as { maxHeight: string; inline: string; height: number; bottom: number };
			expect(rest.maxHeight).toContain('300px');
			expect(rest.inline).toBe('');
			expect(rest.bottom).toBe(460);
			expect(rest.height).toBeLessThan(kept.height - 100);
		} finally {
			await page.close();
		}
	});

	it('goes back from the size it shows, not from the one it had when it started', async () => {
		const page = await grownSection();
		try {
			// A shrink that is half way: the visible part is between the two sizes.
			await held(page, pauseAt('#shrink', 200));
			const shown = ((await page.raw.evaluate(look)) as { visible: number }).visible;
			const grown = ((await page.raw.evaluate(look)) as { height: number }).height;
			expect(shown).toBeLessThan(grown - 50);
			// It is grown again before the clip ends: the new one starts exactly where the old one was.
			await held(page, pauseAt('#grow', 0));
			const again = (await page.raw.evaluate(look)) as { visible: number };
			expect(Math.abs(again.visible - shown)).toBeLessThan(1);
		} finally {
			await page.close();
		}
	});

	it('grows again from the size it shows when a growing clip is turned back', async () => {
		const page = await openFixture('SheetGrowFixture', phone);
		try {
			await openAndSettle(page);
			await held(page, pauseAt('#grow', 200));
			const shown = ((await page.raw.evaluate(look)) as { visible: number }).visible;
			await held(page, pauseAt('#shrink', 0));
			const again = (await page.raw.evaluate(look)) as { visible: number };
			expect(Math.abs(again.visible - shown)).toBeLessThan(1);
		} finally {
			await page.close();
		}
	});

	it('keeps from one opening to the next nothing of what it measured', async () => {
		const page = await openFixture('SheetGrowFixture', { width: 1100, height: 760, props: { section: '1' } });
		try {
			await openAndSettle(page);
			await page.raw.click('#grow');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			await page.raw.click('.t-sheet-head button');
			await page.raw.waitForFunction(() => !document.querySelector('.t-sheet'));
			await page.raw.click('#half');
			const opened = (await page.raw.evaluate(`(async () => {
				document.querySelector('#open').click();
				await ${frame};
				const sheet = document.querySelector('.t-sheet');
				return { clips: sheet.getAnimations().filter((animation) => animation.effect.getKeyframes().some((key) => 'clipPath' in key)).length, inline: sheet.style.height + sheet.style.maxHeight };
			})()`)) as { clips: number; inline: string };
			expect(opened.clips).toBe(0);
			expect(opened.inline).not.toContain('none');
		} finally {
			await page.close();
		}
	});
});
