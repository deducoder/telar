import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';
import { playing, type Playing } from '../../../tests/repo/browser/motion';

afterAll(closeHarness);

const phone = { width: 360, height: 760 } as const;
const desktop = { width: 1100, height: 760 } as const;
const panelOf = (all: Playing[], cls: string) => all.find((one) => one.layer.includes(cls));
const transforms = (one?: Playing) => (one?.frames ?? []).join(' ');
const click = (selector: string) => `() => document.querySelector('${selector}').click()`;
const settle = (page: Awaited<ReturnType<typeof openFixture>>, cls: string) =>
	page.raw.waitForFunction((c) => document.querySelector(c)?.getAnimations().length === 0, cls);

describe('dialog movement of the canvas', () => {
	it('fades in while it rises 8 in 200 ms and stays centered', async () => {
		const page = await openFixture('LayersFixture', phone);
		try {
			const all = (await page.raw.evaluate(playing(click('#open-dialog')))) as Playing[];
			const dialog = panelOf(all, 't-dialog');
			expect(dialog?.duration).toBe(200);
			expect(transforms(dialog)).toContain('translateY');
			// The rise stacks on the centering transform of the dialog instead of copying it.
			expect(transforms(dialog)).not.toContain('matrix');
			expect(panelOf(all, 't-veil')?.duration).toBe(200);
			await settle(page, '.t-dialog');
			const box = await page.rect('.t-dialog');
			expect((box.top + box.bottom) / 2).toBeCloseTo(380, 0);
		} finally {
			await page.close();
		}
	});

	it('goes back down 8 the way it came while it fades, faster, in 150 ms', async () => {
		const page = await openFixture('LayersFixture', phone);
		try {
			await page.raw.click('#open-dialog');
			await settle(page, '.t-dialog');
			const all = (await page.raw.evaluate(playing(`() => document.querySelector('.t-dialog .t-btn--secondary').click()`))) as Playing[];
			const dialog = panelOf(all, 't-dialog');
			expect(dialog?.duration).toBe(150);
			expect(transforms(dialog)).toContain('translateY(8px)');
			expect(dialog?.opacities.at(-1)).toBe(0);
			expect(panelOf(all, 't-veil')?.duration).toBe(150);
		} finally {
			await page.close();
		}
	});
});

describe('action sheet movement of the canvas', () => {
	it('rises in 400 ms and goes down in 260 ms, as a sheet', async () => {
		const page = await openFixture('LayersFixture', phone);
		try {
			const opening = (await page.raw.evaluate(playing(click('#open-actions')))) as Playing[];
			await page.raw.waitForSelector('.t-actsheet');
			expect(panelOf(opening, 't-actsheet')?.duration).toBe(400);
			expect(transforms(panelOf(opening, 't-actsheet'))).toContain('translateY');
			await settle(page, '.t-actsheet');
			const closing = (await page.raw.evaluate(playing(`() => document.querySelector('.t-actsheet .t-sheet-head button').click()`))) as Playing[];
			expect(panelOf(closing, 't-actsheet')?.duration).toBe(260);
		} finally {
			await page.close();
		}
	});
});

describe('sheet movement on desktop', () => {
	it('fades in while it rises 8 in 200 ms and goes back down 8 in 150 ms, centered', async () => {
		const page = await openFixture('LayersFixture', desktop);
		try {
			const opening = (await page.raw.evaluate(playing(click('#open-sheet')))) as Playing[];
			expect(panelOf(opening, 't-sheet')?.duration).toBe(200);
			expect(transforms(panelOf(opening, 't-sheet'))).toContain('translateY');
			expect(transforms(panelOf(opening, 't-sheet'))).not.toContain('matrix');
			await settle(page, '.t-sheet');
			const box = await page.rect('.t-sheet');
			expect((box.left + box.right) / 2).toBeCloseTo(550, 0);
			const closing = (await page.raw.evaluate(playing(`() => document.querySelector('.t-sheet-head button').click()`))) as Playing[];
			expect(panelOf(closing, 't-sheet')?.duration).toBe(150);
			expect(transforms(panelOf(closing, 't-sheet'))).toContain('translateY(8px)');
		} finally {
			await page.close();
		}
	});
});

describe('less motion', () => {
	it('is a fade of 120 ms for the dialog too', async () => {
		const page = await openFixture('LayersFixture', { ...phone, reducedMotion: true });
		try {
			const all = (await page.raw.evaluate(playing(click('#open-dialog')))) as Playing[];
			// The fade is the animation of many frames; the stylesheet's own CSS transitions have two.
			const fades = all.filter((one) => one.layer.includes('t-dialog') && one.frames.length > 2);
			expect(fades.map((one) => one.duration)).toEqual([120]);
			expect(transforms(panelOf(all, 't-dialog'))).not.toContain('translate');
		} finally {
			await page.close();
		}
	});

	it('the toast folds into its icon and fades over 380 ms, instead of vanishing', async () => {
		const page = await openFixture('LayersFixture', phone);
		try {
			await page.raw.click('#show-toast');
			await page.raw.waitForFunction(() => document.querySelector('.t-toast')?.getAnimations().length === 0);
			const leaving = (await page.raw.evaluate(`(async () => {
				document.querySelector('#hide-toast').click();
				await new Promise((resolve) => requestAnimationFrame(resolve));
				const toast = document.querySelector('.t-toast');
				if (!toast) return null;
				const animation = toast.getAnimations().find((one) => one.effect.getKeyframes().length > 2);
				if (!animation) return null;
				const opacity = animation.effect.getKeyframes().map((frame) => Number(frame.opacity));
				return { duration: animation.effect.getTiming().duration, opacity };
			})()`)) as { duration: number; opacity: number[] } | null;
			expect(leaving?.duration).toBe(380);
			const { opacity } = leaving!;
			expect(opacity[0]).toBe(1);
			expect(opacity[opacity.length - 1]).toBeLessThan(0.02);
			// It stays seen while it folds, and fades at the end.
			expect(opacity[Math.round((opacity.length - 1) / 4)]).toBe(1);
		} finally {
			await page.close();
		}
	});
});
