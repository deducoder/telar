import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';
import { drag, open, places, said, spot } from '../../../tests/browser/slider';

afterAll(closeHarness);

const small = { size: 'small', max: 50, value: 20 };
/** What a finger finds in a place of the screen. */
const under = (page: FixturePage, x: number, y: number) =>
	page.raw.evaluate(([x, y]) => {
		const one = document.elementFromPoint(x, y);
		return one?.closest('button')?.getAttribute('aria-label') ?? (one?.closest('.t-slider-bar') ? 'bar' : null);
	}, [x, y]);

describe('small Slider', () => {
	it('has a circle of 16 and a bar of 4, that go together', async () => {
		const page = await open({ ...small, step: 10, marks: true });
		try {
			expect(await page.style('.t-slider-thumb', ['width', 'height'])).toEqual({ width: '16px', height: '16px' });
			expect(await page.style('.t-slider-track', ['height'])).toEqual({ height: '4px' });
			expect(await page.style('.t-slider-mark', ['width', 'height'])).toEqual({ width: '2px', height: '2px' });
			const [bar, circle, mark] = await Promise.all(['.t-slider-track', '.t-slider-thumb', '.t-slider-mark'].map((one) => page.rect(one)));
			for (const one of [circle, mark]) expect(one.top + one.height / 2).toBe(bar.top + 2);
			await drag(page, 0.4, 0.8);
			expect((await said(page)).value).toBe(40);
			expect(await places(page)).toEqual([0.8]);
		} finally {
			await page.close();
		}
	});

	it.each([['default', 24], ['small', 16]] as const)('is touched in 44 around its circle, %s', async (size) => {
		for (const given of [{ value: 25 }, { value: 0 }, { range: true, startLabel: 'Desde', endLabel: 'Hasta', start: 25, end: 50 }]) {
			const page = await open({ ...small, size, ...given }, { touch: true, width: 390 });
			try {
				const { x, y } = await spot(page, 'value' in given && !given.value ? 0 : 0.5);
				for (const [dx, dy] of [[0, -21], [0, 21], [-11, 0], [21, 0]]) expect(await under(page, x + dx, y + dy), `${dx},${dy}`).toBe('bar');
			} finally {
				await page.close();
			}
		}
	});

	it.each([['default', 24], ['small', 16]] as const)('is touched in 44 around each circle of a range, also at the ends of the bar, %s', async (size) => {
		const page = await open({ ...small, size, range: true, startLabel: 'Desde', endLabel: 'Hasta', start: 0, end: 50 }, { touch: true, width: 390 });
		try {
			for (const part of [0, 1]) {
				const { x, y } = await spot(page, part);
				for (const [dx, dy] of [[0, -21], [0, 21], [-21, 0], [21, 0]]) expect(await under(page, x + dx, y + dy), `${part}: ${dx},${dy}`).toBe('bar');
			}
			// And that place moves it
			const { x, y } = await spot(page, 0);
			await page.raw.mouse.move(x - 20, y);
			await page.raw.mouse.down();
			await page.raw.mouse.move((await spot(page, 0.4)).x, y, { steps: 8 });
			await page.raw.mouse.up();
			await page.settled();
			expect((await said(page)).value).toEqual([20, 50]);
		} finally {
			await page.close();
		}
	});

	it('has buttons of 32 that are touched in 44, and leaves the bar its own 44 at its ends', async () => {
		for (const valuePlace of ['label', 'thumb']) {
			const page = await open({ ...small, buttons: true, valuePlace }, { touch: true, width: 390 });
			try {
				const [less, bar, more] = await Promise.all(['.t-slider-go', '.t-slider-track', '.t-slider-go:last-child'].map((one) => page.rect(one)));
				expect([less.width, less.height, more.width]).toEqual([32, 32, 32]);
				expect([bar.left - less.right, less.top + 16]).toEqual([20, bar.top + 2]);
				const y = bar.top + 2;
				for (const [name, one] of [['Menos', less], ['Más', more]] as const) {
					const x = one.left + 16;
					for (const [dx, dy] of [[-21, 0], [21, 0], [0, -21], [0, 21]]) expect(await under(page, x + dx, y + dy), `${name} ${dx},${dy}`).toBe(name);
				}
				expect(await under(page, bar.left + 8 - 21, y)).toBe('bar');
				expect(await under(page, bar.right - 8 + 21, y)).toBe('bar');
			} finally {
				await page.close();
			}
		}
	});
});
