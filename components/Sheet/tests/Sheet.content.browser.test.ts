import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import { midway } from '../../../tests/browser/midway';

afterAll(closeHarness);

const phone = { width: 360, height: 760 } as const;
type Page = Awaited<ReturnType<typeof openFixture>>;

interface Seen {
	target: string;
	duration: number;
	delay: number;
	easing: string;
	keyframes: Record<string, unknown>[];
	/** When it started, on the clock of the animations, from the moment `act` ran: not when a frame first showed it. */
	start: number;
	/** What was still running of the animations seen before this one, when it appeared. */
	earlier: string[];
}

/**
 * Runs `act` in the page until the sheet is still and no timer is left that could move it: each animation on the inside of a sheet (never the sheet or its veil) is written down as it
 * is made, with whatever was still running at that moment. Waiting for a frame to show it, a slow machine misses the short ones.
 */
const watch = (page: Page, act: string) =>
	page.raw.evaluate(
		async (act) => {
			const label = (node: Element) =>
				node.matches('.t-sheet-head h4')
					? 'title'
					: node.matches('.t-sheet-head div > span')
						? 'subtitle'
						: node.matches('.t-sheet-head > button:first-child, .t-sheet-head > button:first-child *')
							? 'close'
							: node.matches('.t-sheet-head > :last-child, .t-sheet-head > :last-child *')
								? 'action'
								: node.matches('.body')
									? `body:${node.textContent!.trim().split('\n')[0].slice(0, 12)}`
									: node.tagName.toLowerCase();
			const seen = new Map<Animation, Seen & { name: string }>();
			const start = performance.now();
			const note = (animation: Animation) => {
				const node = (animation.effect as KeyframeEffect | null)?.target;
				if (!node || !node.closest('.t-sheet') || node.matches('.t-sheet, .t-veil') || seen.has(animation)) return;
				const timing = animation.effect!.getTiming();
				seen.set(animation, {
					name: label(node),
					target: label(node),
					duration: Number(timing.duration),
					delay: Number(timing.delay),
					easing: String(timing.easing),
					keyframes: (animation.effect as KeyframeEffect).getKeyframes() as unknown as Record<string, unknown>[],
					start: NaN,
					earlier: [...seen.entries()]
						.filter(([one]) => one.playState === 'running' && one.effect!.getTiming().delay === 0)
						.map(([, value]) => value.name)
				});
			};
			// What the sheet animates by script is written down as it is made; what CSS animates, on the frames that show it
			const animate = Element.prototype.animate;
			Element.prototype.animate = function (...args: Parameters<Element['animate']>) {
				const animation = animate.apply(this, args);
				note(animation);
				return animation;
			};
			const zero = Number(document.timeline.currentTime);
			try {
				(0, eval)(`(${act})()`);
				// Until nothing in the sheet moves for two frames in a row, with no timer left: the second frame catches what the
				// script chains when an animation ends, and a machine that paints few frames still sees the whole change
				let still = 0;
				while (still < 2) {
					if (performance.now() - start > 10000) throw new Error('The sheet did not settle in 10 s');
					for (const animation of document.getAnimations()) note(animation);
					await new Promise((resolve) => requestAnimationFrame(resolve));
					const moving = document.getAnimations().some((one) => one.playState === 'running' && (one.effect as KeyframeEffect | null)?.target?.closest('.t-sheet, .t-veil'));
					still = moving || (window as unknown as { __pending: Set<number> }).__pending.size ? 0 : still + 1;
				}
			} finally {
				Element.prototype.animate = animate;
			}
			for (const [animation, one] of seen) one.start = Number(animation.startTime) - zero;
			return [...seen.values()].map(({ name: _name, ...rest }) => rest);
		},
		act
	);

const text = (page: Page, selector: string) => page.raw.locator(selector).first().textContent();

async function opened(page: Page) {
	await page.raw.click('#open');
	await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
}

describe('the content of a sheet that changes with a section', () => {
	it('plays nothing inside the sheet when it opens', async () => {
		const page = await openFixture('SheetContentFixture', phone);
		try {
			const all = await watch(page, `() => document.querySelector('#open').click()`);
			expect(all).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('takes the old content out, and only when it is gone brings the new one in, without scaling the text', async () => {
		const page = await openFixture('SheetContentFixture', phone);
		try {
			await opened(page);
			const size = await page.raw.evaluate(() => getComputedStyle(document.querySelector('.t-sheet-head h4')!).fontSize);
			const all = await watch(page, `() => document.querySelector('#open-first').click()`);
			const out = all.find((one) => one.target.startsWith('body:Root'));
			const into = all.find((one) => one.target.startsWith('body:First'));
			expect(out).toMatchObject({
				duration: 150,
				easing: 'cubic-bezier(0.3, 0, 0.8, 0.15)'
			});
			expect(into).toMatchObject({
				duration: 200,
				easing: 'cubic-bezier(0.32, 0.72, 0, 1)'
			});
			expect(out!.keyframes.map((frame) => frame.opacity)).toEqual(['1', '0']);
			expect(into!.keyframes.map((frame) => frame.opacity)).toEqual(['0', '1']);
			// It never comes in while the old content is still leaving.
			expect(into!.earlier).not.toContain(out!.target);
			expect(into!.start).toBeGreaterThanOrEqual(out!.start + out!.duration);
			// What is at the right of the head is an icon, not text: it may change its size
			for (const one of all) if (one.target !== 'action') expect(JSON.stringify(one.keyframes)).not.toMatch(/scale/);
			expect(await page.raw.evaluate(() => getComputedStyle(document.querySelector('.t-sheet-head h4')!).fontSize)).toBe(size);
			expect(await text(page, '.t-sheet-head h4')).toBe('First');
		} finally {
			await page.close();
		}
	});

	it('moves the content one step the way it goes: in from the side it comes, back the other way', async () => {
		const page = await openFixture('SheetContentFixture', phone);
		try {
			await opened(page);
			const forward = await watch(page, `() => document.querySelector('#open-first').click()`);
			const into = forward.find((one) => one.target.startsWith('body:First'))!;
			const out = forward.find((one) => one.target.startsWith('body:Root'))!;
			expect(out.keyframes.map((frame) => frame.transform)).toEqual(['none', 'translateX(-16px)']);
			expect(into.keyframes.map((frame) => frame.transform)).toEqual(['translateX(16px)', 'none']);
			const back = await watch(page, `() => document.querySelector('.t-sheet-head button').click()`);
			const goes = back.find((one) => one.target.startsWith('body:First'))!;
			const returns = back.find((one) => one.target.startsWith('body:Root'))!;
			expect(goes.keyframes.map((frame) => frame.transform)).toEqual(['none', 'translateX(16px)']);
			expect(returns.keyframes.map((frame) => frame.transform)).toEqual(['translateX(-16px)', 'none']);
		} finally {
			await page.close();
		}
	});

	for (const [way, act] of [
		['the arrow', `() => document.querySelector('.t-sheet-head button').click()`],
		['Escape', `() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))`]
	] as const) {
		it(`moves the content back from a section that the product takes away when it closes, with ${way}`, async () => {
			const page = await openFixture('SheetUnmountFixture', phone);
			try {
				await opened(page);
				await watch(page, `() => document.querySelector('#open-first').click()`);
				const back = await watch(page, act);
				const goes = back.find((one) => one.target.startsWith('body:First'))!;
				const returns = back.find((one) => one.target.startsWith('body:Root'))!;
				expect(goes?.keyframes.map((frame) => frame.transform)).toEqual(['none', 'translateX(16px)']);
				expect(returns?.keyframes.map((frame) => frame.transform)).toEqual(['translateX(-16px)', 'none']);
				const title = back.filter((one) => one.target === 'title');
				expect(title.map((one) => one.keyframes.map((frame) => frame.opacity))).toEqual([['1', '0'], ['0', '1']]);
				expect(await text(page, '.t-sheet-head h4')).toBe('Root');
				expect(await page.raw.locator('.t-sheet .body:visible').count()).toBe(1);
			} finally {
				await page.close();
			}
		});
	}

	it('moves the content back from a section that the product closes with `open`, as when it saves', async () => {
		const page = await openFixture('SheetContentFixture', phone);
		try {
			await opened(page);
			await watch(page, `() => document.querySelector('#open-first').click()`);
			const back = await watch(page, `() => document.querySelector('.t-sheet .body button[type="submit"]').click()`);
			const goes = back.find((one) => one.target.startsWith('body:First'))!;
			const returns = back.find((one) => one.target.startsWith('body:Root'))!;
			expect(goes?.keyframes.map((frame) => frame.transform)).toEqual(['none', 'translateX(16px)']);
			expect(returns?.keyframes.map((frame) => frame.transform)).toEqual(['translateX(-16px)', 'none']);
			expect(await text(page, '.t-sheet-head h4')).toBe('Root');
			expect(await page.raw.locator('.t-sheet .body:visible').count()).toBe(1);
		} finally {
			await page.close();
		}
	});

	// A loaded machine paints few frames, far apart: the test reads the same with the page busy every frame
	it.each([0, 250])('moves the content back from a second section that the product takes away to the first, busy %i ms a frame', async (busy) => {
		const page = await openFixture('SheetUnmountFixture', { ...phone, busy });
		try {
			await opened(page);
			await watch(page, `() => document.querySelector('#open-first').click()`);
			await watch(page, `() => document.querySelector('#open-second').click()`);
			const back = await watch(page, `() => document.querySelector('.t-sheet-head button').click()`);
			const goes = back.find((one) => one.target.startsWith('body:Second'))!;
			const returns = back.find((one) => one.target.startsWith('body:First'))!;
			expect(goes?.keyframes.map((frame) => frame.transform)).toEqual(['none', 'translateX(16px)']);
			expect(returns?.keyframes.map((frame) => frame.transform)).toEqual(['translateX(-16px)', 'none']);
			expect(await text(page, '.t-sheet-head h4')).toBe('First');
		} finally {
			await page.close();
		}
	});

	it('brings the title in first and what is under it 80 ms later, with the same movement', async () => {
		const page = await openFixture('SheetContentFixture', phone);
		try {
			await opened(page);
			await watch(page, `() => document.querySelector('#open-first').click()`);
			const all = await watch(page, `() => document.querySelector('.t-sheet-head button').click()`);
			const title = all.filter((one) => one.target === 'title');
			const subtitle = all.filter((one) => one.target === 'subtitle');
			const [titleIn, subtitleIn] = [title[title.length - 1], subtitle[subtitle.length - 1]];
			expect(titleIn.delay).toBe(0);
			expect(subtitleIn.delay).toBe(80);
			expect({ ...subtitleIn, delay: 0, start: 0, earlier: [] }).toEqual({
				...titleIn,
				target: 'subtitle',
				delay: 0,
				start: 0,
				earlier: []
			});
			expect(titleIn).toMatchObject({
				duration: 200,
				easing: 'cubic-bezier(0.32, 0.72, 0, 1)'
			});
			expect(await text(page, '.t-sheet-head h4')).toBe('Root');
			expect(await text(page, '.t-sheet-head div > span')).toBe('Root detail');
			expect(await page.raw.locator('.t-sheet-head h4').count()).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('attends a tap in the middle of the movement at once, and the sheet ends in the last state asked', async () => {
		const page = await openFixture('SheetContentFixture', phone);
		try {
			await opened(page);
			const letGo = await midway(page.raw, '.t-sheet', 40, () => page.raw.evaluate(() => (document.querySelector('#open-first') as HTMLElement).click()));
			// The arrow, tapped while the content is still leaving, goes back: no wait.
			await page.raw.evaluate(() => (document.querySelector('.t-sheet-head button') as HTMLElement).click());
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Root');
			await letGo();
			await page.quiet();
			expect(await page.raw.locator('.t-sheet').count()).toBe(1);
			expect(await page.raw.evaluate(() => document.querySelector('.t-sheet-head h4')!.textContent)).toBe('Root');
			const body = await page.raw.evaluate(() => {
				const bodies = [...document.querySelectorAll('.t-sheet .body')].filter((one) => getComputedStyle(one).display !== 'none');
				return {
					shown: bodies.map((one) => one.textContent!.trim().split('\n')[0]),
					running: document
						.getAnimations()
						.filter(
							(one) =>
								(one.effect as KeyframeEffect).target?.closest('.t-sheet') && !(one.effect as KeyframeEffect).target!.matches('.t-sheet, .t-veil')
						).length
				};
			});
			expect(body.shown.length).toBe(1);
			expect(body.shown[0]).toContain('Root content');
			expect(body.running).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('goes on from a step that was asked twice in a row: the last one is where it stays', async () => {
		const page = await openFixture('SheetContentFixture', phone);
		try {
			await opened(page);
			await page.raw.evaluate(() => (document.querySelector('#open-first') as HTMLElement).click());
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'First');
			await page.quiet();
			const letGo = await midway(page.raw, '.t-sheet', 40, () => page.raw.evaluate(() => (document.querySelector('#open-second') as HTMLElement).click()));
			await page.raw.evaluate(() => (document.querySelector('.t-sheet-head button') as HTMLElement).click());
			await letGo();
			await page.quiet();
			expect(await page.raw.evaluate(() => document.querySelector('.t-sheet-head h4')!.textContent)).toBe('First');
			const shown = await page.raw.evaluate(() =>
				[...document.querySelectorAll('.t-sheet .body')]
					.filter((one) => getComputedStyle(one).display !== 'none')
					.map((one) => one.textContent!.trim())
			);
			expect(shown).toHaveLength(1);
			expect(shown[0]).toContain('First content');
		} finally {
			await page.close();
		}
	});

	it('with less motion only fades: nothing is moved', async () => {
		const page = await openFixture('SheetContentFixture', {
			...phone,
			reducedMotion: true
		});
		try {
			await opened(page);
			const all = await watch(page, `() => document.querySelector('#open-first').click()`);
			expect(all.length).toBeGreaterThan(0);
			for (const one of all) {
				for (const frame of one.keyframes)
					expect(Object.keys(frame).filter((key) => !['offset', 'easing', 'composite', 'computedOffset', 'opacity'].includes(key))).toEqual([]);
			}
			expect(await text(page, '.t-sheet-head h4')).toBe('First');
		} finally {
			await page.close();
		}
	});
});

describe('the way in and out of a third section (TELAR-530)', () => {
	/**
	 * What moves in a step, without the words of each screen and in one same order: the title and what keeps the old content drawn start each
	 * on its own, and on a slow page any of them may be made first. That what goes is out before the rest comes is checked above.
	 */
	const steps = (seen: Seen[]) =>
		seen
			.map(({ target, duration, delay, easing, keyframes }) => ({ target: target.replace(/^body:.*/, 'body'), duration, delay, easing, keyframes }))
			.sort((one, other) => JSON.stringify(one).localeCompare(JSON.stringify(other)));
	const box = (page: Page) => page.rect('.t-sheet').then(({ top, left, height }) => ({ top, left, height }));
	const back = `() => document.querySelector('.t-sheet-head button').click()`;
	const press = (id: string) => `() => document.querySelector('${id}').click()`;

	for (const size of ['half', 'full'] as const) {
		it(`moves as the second does and keeps the height of a ${size} sheet, going and coming back`, async () => {
			const page = await openFixture('SheetKeepFixture', phone);
			try {
				await opened(page);
				if (size === 'full') await watch(page, press('#grow'));
				const rest = await box(page);
				await watch(page, press('#open-one'));
				expect(await box(page)).toEqual(rest);
				const second = steps(await watch(page, press('#open-two')));
				expect(await box(page)).toEqual(rest);
				const third = steps(await watch(page, press('#open-three')));
				expect(await text(page, '.t-sheet-head h4')).toBe('Three');
				expect(await box(page)).toEqual(rest);
				expect(third.length).toBeGreaterThan(0);
				expect(third).toEqual(second);
				const fromThird = steps(await watch(page, back));
				expect(await text(page, '.t-sheet-head h4')).toBe('Two');
				expect(await box(page)).toEqual(rest);
				const fromSecond = steps(await watch(page, back));
				expect(await text(page, '.t-sheet-head h4')).toBe('One');
				expect(await box(page)).toEqual(rest);
				expect(fromThird.length).toBeGreaterThan(0);
				expect(fromThird).toEqual(fromSecond);
			} finally {
				await page.close();
			}
		});
	}
});
