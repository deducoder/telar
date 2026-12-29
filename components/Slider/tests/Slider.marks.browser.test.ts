import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';
import { open } from '../../../tests/browser/slider';

afterAll(closeHarness);

/** Where each mark is along the bar, from 0 to 1, and whether the color has reached it. */
const marks = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const track = document.querySelector('.t-slider-track')!.getBoundingClientRect();
		const size = document.querySelector<HTMLElement>('.t-slider-thumb')!.offsetWidth;
		return [...document.querySelectorAll('.t-slider-draw > .t-slider-mark')].map((one) => {
			const { left, width } = one.getBoundingClientRect();
			return Math.round(((left + width / 2 - track.left - size / 2) / (track.width - size)) * 100) / 100;
		});
	});
/** The part of the bar that has the color, in px from its left. */
const colored = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const fill = document.querySelector('.t-slider-fill')!;
		const [, right, , left = right] = getComputedStyle(fill).clipPath.replace(/^inset\(|\)$/g, '').split(' ').map(parseFloat);
		return [left || 0, fill.getBoundingClientRect().width - right].map(Math.round);
	});

describe('Slider with marks', () => {
	it('has one in each step, or where the product says, with its text or without it', async () => {
		const page = await open({ max: 50, step: 10, value: 20, marks: true });
		try {
			expect(await marks(page)).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1]);
			await page.raw.evaluate(() => (window as any).change({ max: 100, step: 5, value: 50, marks: [0, { value: 25, label: 'Un cuarto' }, 50, { value: 100, label: 'Todo' }, 300] }));
			await page.settled();
			expect(await marks(page)).toEqual([0, 0.25, 0.5, 1]);
			const names = await page.raw.evaluate(() => {
				const track = document.querySelector('.t-slider-track')!.getBoundingClientRect();
				return [...document.querySelectorAll('.t-slider-names > span')].map((one) => {
					const { left, right, width, top } = one.getBoundingClientRect();
					return { text: one.textContent, middle: Math.round(((left + width / 2 - track.left - 12) / (track.width - 24)) * 100) / 100, end: right === track.right, under: top > track.bottom };
				});
			});
			expect(names).toEqual([{ text: 'Un cuarto', middle: 0.25, end: false, under: true }, { text: 'Todo', middle: expect.any(Number), end: true, under: true }]);
		} finally {
			await page.close();
		}
	});

	it('has only one where two of them are the same value, with the text of the one that has it', async () => {
		const page = await open({ max: 100, value: 20, marks: [20, { value: 20, label: 'Promedio' }, { value: 80, label: 'Máximo' }, { value: 80, label: 'Tope' }] });
		try {
			expect(await marks(page)).toEqual([0.2, 0.8]);
			expect(await page.raw.locator('.t-slider-names > span').allInnerTexts()).toEqual(['Promedio', 'Máximo']);
		} finally {
			await page.close();
		}
	});

	it('has one in each value of a list, as far from one another', async () => {
		const page = await open({ values: [5, 15, 30, 60, 1440], value: 30, marks: true });
		try {
			expect(await marks(page)).toEqual([0, 0.25, 0.5, 0.75, 1]);
			await page.raw.evaluate(() => (window as any).change({ marks: [{ value: 5, label: '5 min' }, { value: 1440, label: '1 día' }] }));
			expect(await marks(page)).toEqual([0, 1]);
		} finally {
			await page.close();
		}
	});

	it('draws none where they would be a line, or with any step', async () => {
		for (const given of [{ max: 100000, value: 5 }, { step: 'any', value: 5 }]) {
			const page = await open({ ...given, marks: true });
			try {
				expect(await marks(page)).toEqual([]);
			} finally {
				await page.close();
			}
		}
	});

	it('changes the color of each one as the color of the bar goes over it, in both themes and at the same moment', async () => {
		for (const theme of ['light', 'dark'] as const) {
			const page = await open({ max: 50, step: 10, value: 20, marks: true }, { theme });
			try {
				const found = await page.raw.evaluate(() => {
					const [on, fill] = ['on', 'fill'].map((one) => document.querySelector(`.t-slider-${one}`)!);
					const [over, under] = [on, document.querySelector('.t-slider-draw')!].map((one) => getComputedStyle(one.querySelector(':scope > .t-slider-mark')!).backgroundColor);
					const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
					const colorOf = (token: string) => ((probe.style.color = `var(${token})`), getComputedStyle(probe).color);
					return { same: getComputedStyle(on).clipPath === getComputedStyle(fill).clipPath, over: over === colorOf('--on-accent'), under: under === colorOf('--text-muted') };
				});
				expect(found).toEqual({ same: true, over: true, under: true });
			} finally {
				await page.close();
			}
		}
	});
});

describe('Slider with an origin', () => {
	it('colors from it to the circle, to either side', async () => {
		const page = await open({ min: -50, max: 50, step: 5, value: 20, origin: 0 });
		try {
			// 328 of bar, with 12 at each end: 304 from one end of the way to the other
			expect(await colored(page)).toEqual([164, 225]);
			await page.raw.evaluate(() => (window as any).change({ value: -30 }));
			await page.settled();
			expect(await colored(page)).toEqual([73, 164]);
			await page.raw.evaluate(() => (window as any).change({ value: 0 }));
			await page.settled();
			expect(await colored(page)).toEqual([164, 164]);
		} finally {
			await page.close();
		}
	});
});

describe('Slider with a text at each end', () => {
	it('shows them under the ends of the bar, also with buttons, marks and at 320', async () => {
		for (const [given, options] of [[{}, {}], [{ buttons: true }, {}], [{ marks: [{ value: 5, label: 'A la mitad' }] }, { width: 320 }]] as const) {
			const page = await open({ max: 10, value: 6, startText: 'Más barato', endText: 'Más rápido', ...given }, options);
			try {
				const found = await page.raw.evaluate(() => {
					const track = document.querySelector('.t-slider-track')!.getBoundingClientRect();
					const [start, end] = [...document.querySelectorAll('.t-slider-ends > span')].map((one) => one.getBoundingClientRect());
					const names = document.querySelector('.t-slider-names')?.getBoundingClientRect();
					return { start: start.left === track.left, end: end.right === track.right, under: start.top >= track.bottom && start.top === end.top, clear: !names || names.bottom <= start.top };
				});
				expect(found).toEqual({ start: true, end: true, under: true, clear: true });
			} finally {
				await page.close();
			}
		}
	});

	it('shows only one of them on its side', async () => {
		const page = await open({ value: 6, endText: 'Lejos' });
		try {
			expect((await page.rect('.t-slider-ends > :last-child')).right).toBe((await page.rect('.t-slider-track')).right);
		} finally {
			await page.close();
		}
	});
});
