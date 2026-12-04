import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760 } as const;
type Page = Awaited<ReturnType<typeof openFixture>>;

interface Seen {
	duration: number;
	easing: string;
	keyframes: Record<string, unknown>[];
}

/** Runs `act` in the page and writes down every animation of the action at the right of the head, the first time it is seen. */
const onAction = (page: Page, act: string) =>
	page.raw.evaluate(async (act) => {
		const seen = new Map<Animation, Seen>();
		const start = performance.now();
		(0, eval)(`(${act})()`);
		while (performance.now() - start < 700) {
			for (const animation of document.getAnimations()) {
				const node = (animation.effect as KeyframeEffect | null)?.target;
				if (!node || seen.has(animation) || !node.closest('.t-sheet-head > :last-child')) continue;
				const timing = animation.effect!.getTiming();
				seen.set(animation, {
					duration: Number(timing.duration),
					easing: String(timing.easing),
					keyframes: (animation.effect as KeyframeEffect).getKeyframes() as unknown as Record<string, unknown>[]
				});
			}
			await new Promise((resolve) => requestAnimationFrame(resolve));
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
	await page.raw.evaluate(() => (document.querySelector('#open-first') as HTMLElement).click());
	await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'First');
	await page.raw.waitForTimeout(500);
}

const second = `() => document.querySelector('#open-second').click()`;
const back = `() => document.querySelector('.t-sheet-head > button:first-child').click()`;

describe('the action at the top right of a sheet', () => {
	it('goes away with a short fade and a short scale when the next step has none', async () => {
		const page = await openFixture('SheetContentFixture', phone);
		try {
			await inFirst(page);
			expect(await action(page)).toMatchObject({ label: 'Save' });
			const all = await onAction(page, second);
			expect(all).toHaveLength(1);
			expect(all[0]).toMatchObject({ duration: 150 });
			expect(all[0].keyframes.map((frame) => frame.opacity)).toEqual(['1', '0']);
			expect(all[0].keyframes.map((frame) => frame.transform)).toEqual(['none', expect.stringMatching(/^scale\(/)]);
			await page.raw.waitForTimeout(100);
			expect(await page.raw.evaluate(() => document.querySelector('.t-sheet-head')!.lastElementChild!.tagName)).toBe('SPAN');
		} finally {
			await page.close();
		}
	});

	it('comes in the same way when the next step has one', async () => {
		const page = await openFixture('SheetContentFixture', phone);
		try {
			await inFirst(page);
			await page.raw.evaluate(`(${second})()`);
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Second');
			await page.raw.waitForTimeout(500);
			const all = await onAction(page, back);
			const entering = all.find((one) => one.keyframes[0].opacity === '0')!;
			expect(entering).toMatchObject({ duration: 150, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
			expect(entering.keyframes.map((frame) => frame.transform)).toEqual([expect.stringMatching(/^scale\(/), 'none']);
			expect(await action(page)).toMatchObject({ label: 'Save', shown: '1' });
		} finally {
			await page.close();
		}
	});

	it('does not move or animate when it stays', async () => {
		const page = await openFixture('SheetContentFixture', phone);
		try {
			await opened(page);
			const before = await action(page);
			expect(before.label).toBe('Share');
			const all = await onAction(page, `() => document.querySelector('#open-first').click()`);
			expect(all).toEqual([]);
			const after = await action(page);
			expect(after.label).toBe('Save');
			expect({ left: after.left, top: after.top, width: after.width, height: after.height }).toEqual({
				left: before.left,
				top: before.top,
				width: before.width,
				height: before.height
			});
		} finally {
			await page.close();
		}
	});

	it('with less motion only fades', async () => {
		const page = await openFixture('SheetContentFixture', { ...phone, reducedMotion: true });
		try {
			await inFirst(page);
			const all = await onAction(page, second);
			expect(all).toHaveLength(1);
			expect(
				all[0].keyframes.map((frame) => Object.keys(frame).filter((key) => !['offset', 'easing', 'composite', 'computedOffset'].includes(key)))
			).toEqual([['opacity'], ['opacity']]);
		} finally {
			await page.close();
		}
	});

	it('stays faint while it goes away and comes back when it is off', async () => {
		const page = await openFixture('SheetKeyboardFixture', { ...phone, props: { size: 'half' } });
		try {
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')?.getAnimations().length === 0);
			await page.raw.waitForTimeout(300);
			expect(await action(page)).toMatchObject({ label: 'Guardar', shown: '0.5' });
			const going = await onAction(page, `() => document.querySelector('#open-section').click()`);
			expect(going).toHaveLength(1);
			expect(going[0].keyframes.map((frame) => frame.opacity)).toEqual(['0.5', '0']);
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Detalles');
			await page.raw.waitForTimeout(500);
			const all = await onAction(page, back);
			const entering = all.find((one) => one.keyframes[0].opacity === '0')!;
			expect(entering.keyframes.map((frame) => frame.opacity)).toEqual(['0', '0.5']);
			expect(await action(page)).toMatchObject({ label: 'Guardar', shown: '0.5' });
		} finally {
			await page.close();
		}
	});

	it('is where the last tap left it when the step changes again in the middle', async () => {
		const page = await openFixture('SheetContentFixture', phone);
		try {
			await inFirst(page);
			await page.raw.evaluate(`(${second})()`);
			await page.raw.waitForTimeout(60);
			await page.raw.evaluate(`(${back})()`);
			await page.raw.waitForTimeout(600);
			expect(await action(page)).toMatchObject({ label: 'Save', shown: '1' });
			expect(await page.raw.evaluate(() => document.querySelector('.t-sheet-head h4')!.textContent)).toBe('First');
		} finally {
			await page.close();
		}
	});
});
