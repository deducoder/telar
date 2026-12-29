import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';
import { drag, open, said } from '../../../tests/browser/slider';

afterAll(closeHarness);

/** Where the value is against its circle and its bar. */
const seen = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const [value, circle, bar] = ['value', 'thumb', 'track'].map((one) => document.querySelector(`.t-slider-${one}`)!.getBoundingClientRect());
		return {
			off: Math.round(Math.abs(value.left + value.width / 2 - circle.left - circle.width / 2)),
			inside: value.left >= bar.left - 0.5 && value.right <= bar.right + 0.5,
			above: value.bottom <= circle.top,
			// Against the circle where it begins or ends
			touches: value.left <= circle.right && value.right >= circle.left
		};
	});

describe('Slider with its value over the circle', () => {
	it('shows no name, which is only heard, and its value always over the circle', async () => {
		const page = await open({ max: 50, value: 18, valuePlace: 'thumb' }, { props: { unit: 'km' } });
		try {
			expect(await page.raw.getByText('Distancia', { exact: true }).count()).toBe(0);
			expect(await page.raw.getByRole('slider', { name: 'Distancia', exact: true }).getAttribute('aria-valuetext')).toBe('18 km');
			expect(await page.raw.locator('.t-slider-value').innerText()).toBe('18 km');
			expect(await seen(page)).toEqual({ off: 0, inside: true, above: true, touches: true });
			await drag(page, 0.36, 0.7);
			expect((await said(page)).value).toBe(35);
			expect(await seen(page)).toEqual({ off: 0, inside: true, above: true, touches: true });
		} finally {
			await page.close();
		}
	});

	it.each([
		['a short value', 'km', 328],
		['a long one at 320', 'kilómetros desde tu casa', 288],
		['one longer than its bar', 'kilómetros desde la puerta de tu casa hasta la de la sucursal más cercana', 160]
	])('never leaves its bar, at its ends or on its way: %s', async (_, unit, wide) => {
		const page = await open({ max: 50, value: 0, valuePlace: 'thumb' }, { width: 320, props: { unit, wide: String(wide) } });
		try {
			for (const value of [0, 1, 12, 25, 38, 49, 50]) {
				await page.raw.evaluate((value) => (window as any).change({ value }), value);
				await page.settled();
				expect(await seen(page), String(value)).toMatchObject({ inside: true, above: true, touches: true });
			}
			// Nothing over it: the value takes its own room
			expect((await page.rect('.t-slider')).top).toBeLessThanOrEqual((await page.rect('.t-slider-value')).top);
		} finally {
			await page.close();
		}
	});

	it('goes with its circle on the way', async () => {
		const page = await open({ max: 50, step: 25, value: 0, valuePlace: 'thumb' });
		try {
			const apart = await page.raw.evaluate(async () => {
				const root = document.querySelector('.t-slider')!;
				await new Promise<void>((done) => {
					root.addEventListener('transitionrun', () => done(), { once: true });
					(window as any).change({ value: 25 });
				});
				const slide = root.getAnimations().find((one) => (one as CSSTransition).transitionProperty === '--t-slider-0')!;
				slide.pause();
				return [0.3, 0.6].map((part) => {
					slide.currentTime = Number(slide.effect!.getComputedTiming().duration) * part;
					const [value, circle] = ['value', 'thumb'].map((one) => document.querySelector(`.t-slider-${one}`)!.getBoundingClientRect());
					return Math.abs(Math.round(value.left + value.width / 2 - circle.left - circle.width / 2));
				});
			});
			expect(apart).toEqual([0, 0]);
		} finally {
			await page.close();
		}
	});
});
