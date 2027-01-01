import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, still, type FixturePage } from '../../../tests/browser/harness';
import { drag, open, places, said, spot } from '../../../tests/browser/slider';

afterAll(closeHarness);

const names = { range: true, startLabel: 'Desde', endLabel: 'Hasta' };
const price = { ...names, label: 'Precio', max: 2000, step: 50, type: 'money', decimals: 0, start: 400, end: 1200 };
const one = (page: FixturePage, name: string) => page.raw.getByRole('slider', { name, exact: true });
const value = async (page: FixturePage) => (await said(page)).value;

describe('Slider with a range', () => {
	it('shows its two ends, colors what is between them, and is heard as one group with a name for each', async () => {
		const page = await open(price);
		try {
			expect(await page.raw.locator('.t-slider-value').innerText()).toBe('$400 a $1,200');
			expect(await places(page)).toEqual([0.2, 0.6]);
			const clip = await page.raw.evaluate(() => {
				const track = document.querySelector('.t-slider-track')!.getBoundingClientRect();
				const [, right, , left] = getComputedStyle(document.querySelector('.t-slider-fill')!).clipPath.replace(/^inset\(|\)$/g, '').split(' ').map(parseFloat);
				return [...document.querySelectorAll('.t-slider-thumb')].map((one, at) => {
					const circle = one.getBoundingClientRect();
					return Math.abs((at ? track.right - right : track.left + left) - circle.left - circle.width / 2) < 0.6;
				});
			});
			expect(clip).toEqual([true, true]);
			const group = page.raw.getByRole('group', { name: 'Precio' });
			expect(await group.getByRole('slider', { name: 'Desde' }).getAttribute('aria-valuetext')).toBe('$400');
			expect(await group.getByRole('slider', { name: 'Hasta' }).getAttribute('aria-valuetext')).toBe('$1,200');
		} finally {
			await page.close();
		}
	});

	it('moves the nearest circle from where it is pressed, and tells the product once, at the end', async () => {
		const page = await open(price);
		try {
			await drag(page, 0.2, 0.05, 0.3);
			expect(await said(page)).toEqual({ value: [600, 1200], heard: [[600, 1200]] });
			await drag(page, 0.7);
			expect(await said(page)).toEqual({ value: [600, 1400], heard: [[600, 1200], [600, 1400]] });
			await drag(page, 0.9, 1);
			expect(await value(page)).toEqual([600, 2000]);
			// Pressed where it is and let go: nothing changed
			await drag(page, 1);
			expect((await said(page)).heard).toHaveLength(3);
			await page.raw.keyboard.press('ArrowLeft');
			expect(await value(page)).toEqual([600, 1950]);
		} finally {
			await page.close();
		}
	});

	it('never lets them cross, dragged or with the keyboard, and keeps the distance that is asked', async () => {
		for (const [minGap, stop] of [[undefined, 0], [120, 150]] as const) {
			const page = await open({ ...price, minGap });
			try {
				await drag(page, 0.2, 0.9);
				expect(await value(page)).toEqual([1200 - stop, 1200]);
				await drag(page, 0.6, 0.65, 0.1);
				if (minGap) expect(await value(page)).toEqual([1200 - stop, 1200]);
				await page.raw.evaluate(() => (window as any).change({ start: 1000, end: 1200 }));
				for (let at = 0; at < 8; at++) await one(page, 'Desde').press('ArrowRight');
				expect(await value(page)).toEqual([1200 - stop, 1200]);
				expect(await one(page, 'Desde').inputValue()).toBe(String(1200 - stop));
				for (let at = 0; at < 3; at++) await one(page, 'Hasta').press('ArrowLeft');
				expect(await value(page)).toEqual([1200 - stop, 1200]);
				await one(page, 'Hasta').press('Home');
				expect(await one(page, 'Hasta').inputValue()).toBe('1200');
			} finally {
				await page.close();
			}
		}
	});

	it.each([
		['in the middle, to the left', 1000, 0.1, [200, 1000]],
		['in the middle, to the right', 1000, 0.9, [1000, 1800]],
		['at the end', 2000, 0.4, [800, 2000]],
		['at the start', 0, 0.4, [0, 800]]
	])('takes apart two circles in the same place, %s', async (_, at, to, wanted) => {
		const page = await open({ ...price, start: at, end: at });
		try {
			await drag(page, at / 2000, to);
			expect(await value(page)).toEqual(wanted);
		} finally {
			await page.close();
		}
	});

	it('goes through a list, where the distance is counted in places', async () => {
		const page = await open({ ...names, values: [1, 5, 10, 50, 100], start: 5, end: 100, minGap: 2 });
		try {
			await drag(page, 0.25, 0.95);
			expect(await said(page)).toEqual({ value: [10, 100], heard: [[10, 100]] });
		} finally {
			await page.close();
		}
	});

	it('stays where they are let go with any step', async () => {
		const page = await open({ ...names, max: 10, step: 'any', decimals: 1, start: 2, end: 8 });
		try {
			await drag(page, 0.2, 0.433);
			expect((await value(page))[0]).toBeCloseTo(4.33, 1);
		} finally {
			await page.close();
		}
	});

	it('draws at its place what the product gives out of order or out of its limits', async () => {
		const page = await open({ ...price, start: 1500, end: 300 });
		try {
			expect(await places(page)).toEqual([0.15, 0.15]);
			await page.raw.evaluate(() => (window as any).change({ start: undefined, end: undefined }));
			await page.settled();
			expect(await places(page)).toEqual([0, 1]);
		} finally {
			await page.close();
		}
	});

	it('does not move while it is disabled, itself or by its fieldset', async () => {
		const page = await open({ ...price, disabled: true });
		try {
			await drag(page, 0.2, 0.4);
			expect(await value(page)).toEqual([400, 1200]);
			await page.raw.evaluate(() => {
				(window as any).change({ disabled: false });
				const set = document.createElement('fieldset');
				set.disabled = true;
				const room = document.querySelector('#room')!;
				room.replaceWith(set);
				set.append(room);
			});
			await drag(page, 0.2, 0.4);
			expect(await value(page)).toEqual([400, 1200]);
		} finally {
			await page.close();
		}
	});
});

describe('Slider with a range, under a finger', () => {
	it('moves with a finger that goes sideways, and with a touch', async () => {
		const page = await open(price, { touch: true, width: 390 });
		try {
			await page.swipe(await spot(page, 0.2), await spot(page, 0.4));
			await page.settled();
			const [start] = await value(page);
			expect(start).toBeGreaterThanOrEqual(750);
			expect(start).toBeLessThanOrEqual(800);
			const { x, y } = await spot(page, 0.9);
			await page.raw.touchscreen.tap(x, y);
			expect(await value(page)).toEqual([start, 1800]);
		} finally {
			await page.close();
		}
	});

	it.runIf(nativeTouch())('lets the page scroll and stays as it is when the finger goes up or down', async () => {
		const page = await open(price, { touch: true, width: 390, height: 500 });
		try {
			await page.raw.evaluate(() => (document.querySelector<HTMLElement>('.telar')!.style.minHeight = '3000px'));
			const from = await spot(page, 0.8);
			await page.swipe({ x: from.x, y: from.y + 100 }, { x: from.x, y: from.y - 40 });
			// The page goes on a while after the finger, also over a scroll of the test
			await still(page.raw, '.t-slider');
			await page.scrollTo(0);
			await page.swipe(from, { x: from.x + 4, y: from.y - 60 });
			await page.settled();
			expect(await page.raw.evaluate(() => scrollY)).toBeGreaterThan(20);
			expect(await said(page)).toEqual({ value: [400, 1200], heard: [] });
		} finally {
			await page.close();
		}
	});
});
