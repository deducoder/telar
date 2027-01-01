import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import { midway } from '../../../tests/browser/midway';

afterAll(closeHarness);

const phone = { width: 360, height: 760 } as const;
type Page = Awaited<ReturnType<typeof openFixture>>;

interface Seen {
	duration: number;
	easing: string;
	keyframes: Record<string, unknown>[];
}

/**
 * Runs `act` in the page until the sheet is still and writes down every animation of the action at the right of the head as it is
 * made: waiting for a frame to show it, a machine that paints few frames misses the short ones.
 */
const onAction = (page: Page, act: string) =>
	page.raw.evaluate(async (act) => {
		const seen = new Map<Animation, Seen>();
		const note = (animation: Animation) => {
			const node = (animation.effect as KeyframeEffect | null)?.target;
			if (!node || seen.has(animation) || !node.closest('.t-sheet-head > :last-child')) return;
			const timing = animation.effect!.getTiming();
			seen.set(animation, {
				duration: Number(timing.duration),
				easing: String(timing.easing),
				keyframes: (animation.effect as KeyframeEffect).getKeyframes() as unknown as Record<string, unknown>[]
			});
		};
		const animate = Element.prototype.animate;
		Element.prototype.animate = function (...args: Parameters<Element['animate']>) {
			const animation = animate.apply(this, args);
			note(animation);
			return animation;
		};
		const start = performance.now();
		try {
			(0, eval)(`(${act})()`);
			// Until nothing in the sheet moves for two frames in a row, with no timer left: the second one catches what the script chains when an animation ends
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
		return [...seen.values()];
	}, act);

const action = (page: Page) =>
	page.raw.evaluate(() => {
		const node = document.querySelector('.t-sheet-head')!.lastElementChild!;
		const { left, top, width, height } = node.getBoundingClientRect();
		return { label: node.getAttribute('aria-label'), shown: getComputedStyle(node).opacity, left, top, width, height };
	});

async function opened(page: Page) {
	await page.raw.click('#open');
	await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
}

async function inFirst(page: Page) {
	await opened(page);
	await page.raw.evaluate(`(${first})()`);
	await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'First');
	await page.quiet();
}

const first = `() => document.querySelector('#open-first').click()`;
const back = `() => document.querySelector('.t-sheet-head > button:first-child').click()`;

describe('the action at the top right of a sheet', () => {
	it('goes away with a short fade and a short scale when the next step has none', async () => {
		const page = await openFixture('SheetContentFixture', phone);
		try {
			await opened(page);
			expect(await action(page)).toMatchObject({ label: 'Share' });
			const all = await onAction(page, first);
			expect(all).toHaveLength(1);
			expect(all[0]).toMatchObject({ duration: 150 });
			expect(all[0].keyframes.map((frame) => frame.opacity)).toEqual(['1', '0']);
			expect(all[0].keyframes.map((frame) => frame.transform)).toEqual(['none', expect.stringMatching(/^scale\(/)]);
			await page.quiet();
			expect(await page.raw.evaluate(() => document.querySelector('.t-sheet-head')!.lastElementChild!.tagName)).toBe('SPAN');
		} finally {
			await page.close();
		}
	});

	it('comes in the same way when the next step has one', async () => {
		const page = await openFixture('SheetContentFixture', phone);
		try {
			await inFirst(page);
			const all = await onAction(page, back);
			const entering = all.find((one) => one.keyframes[0].opacity === '0')!;
			expect(entering).toMatchObject({ duration: 150, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
			expect(entering.keyframes.map((frame) => frame.transform)).toEqual([expect.stringMatching(/^scale\(/), 'none']);
			expect(await action(page)).toMatchObject({ label: 'Share', shown: '1' });
		} finally {
			await page.close();
		}
	});

	// A loaded machine paints few frames, far apart: the test reads the same with the page busy every frame
	it.each([0, 250])('with less motion only fades, busy %i ms a frame', async (busy) => {
		const page = await openFixture('SheetContentFixture', { ...phone, reducedMotion: true, busy });
		try {
			await opened(page);
			const all = await onAction(page, first);
			expect(all).toHaveLength(1);
			expect(
				all[0].keyframes.map((frame) => Object.keys(frame).filter((key) => !['offset', 'easing', 'composite', 'computedOffset'].includes(key)))
			).toEqual([['opacity'], ['opacity']]);
		} finally {
			await page.close();
		}
	});

	it.each([0, 250])('stays faint while it goes away and comes back when it is off, busy %i ms a frame', async (busy) => {
		const page = await openFixture('SheetContentFixture', { ...phone, props: { off: '1' }, busy });
		try {
			await opened(page);
			expect(await action(page)).toMatchObject({ label: 'Share', shown: '0.5' });
			const going = await onAction(page, first);
			expect(going).toHaveLength(1);
			expect(going[0].keyframes.map((frame) => frame.opacity)).toEqual(['0.5', '0']);
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'First');
			await page.quiet();
			const all = await onAction(page, back);
			const entering = all.find((one) => one.keyframes[0].opacity === '0')!;
			expect(entering.keyframes.map((frame) => frame.opacity)).toEqual(['0', '0.5']);
			expect(await action(page)).toMatchObject({ label: 'Share', shown: '0.5' });
		} finally {
			await page.close();
		}
	});

	it('is where the last tap left it when the step changes again in the middle', async () => {
		const page = await openFixture('SheetContentFixture', phone);
		try {
			await opened(page);
			const letGo = await midway(page.raw, '.t-sheet', 60, () => page.raw.evaluate(`(${first})()`));
			await page.raw.evaluate(`(${back})()`);
			await letGo();
			await page.quiet();
			expect(await action(page)).toMatchObject({ label: 'Share', shown: '1' });
			expect(await page.raw.evaluate(() => document.querySelector('.t-sheet-head h4')!.textContent)).toBe('Root');
		} finally {
			await page.close();
		}
	});
});
