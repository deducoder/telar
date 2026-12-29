import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';
import { open, places, said } from '../../../tests/browser/slider';

afterAll(closeHarness);

const less = (page: FixturePage) => page.raw.getByRole('button', { name: 'Menos', exact: true });
const more = (page: FixturePage) => page.raw.getByRole('button', { name: 'Más', exact: true });

describe('Slider with buttons', () => {
	it('goes one step with each touch, with less at its left and more at its right', async () => {
		const page = await open({ min: 1, max: 50, value: 12, buttons: true });
		try {
			await more(page).click();
			await more(page).click();
			await less(page).click();
			await page.settled();
			expect(await said(page)).toEqual({ value: 13, heard: [13, 14, 13] });
			expect(await places(page)).toEqual([0.245]);
			const [a, bar, b] = await Promise.all(['.t-slider-go', '.t-slider-track', '.t-slider-go:last-child'].map((one) => page.rect(one)));
			expect([a.width, a.height, b.width, b.height]).toEqual([44, 44, 44, 44]);
			expect([bar.left - a.right, b.left - bar.right]).toEqual([12, 12]);
			expect(a.top + 22).toBe(bar.top + 4);
			// Heard at each touch, and not when it is the control that says it
			expect(await page.attribute('.t-slider-value', 'aria-live')).toBe('polite');
			await page.raw.getByRole('slider').focus();
			expect(await page.attribute('.t-slider-value', 'aria-live')).toBe('off');
		} finally {
			await page.close();
		}
	});

	it('goes on while it is held, tells the product when it is let go, and is off at its limit', async () => {
		const page = await open({ min: 1, max: 20, value: 12, buttons: true });
		try {
			await more(page).hover();
			await page.raw.mouse.down();
			await expect.poll(async () => (await said(page)).value).toBeGreaterThan(14);
			expect((await said(page)).heard).toEqual([]);
			await page.raw.mouse.up();
			const { value, heard } = await said(page);
			expect(heard).toEqual([value]);
			await page.raw.mouse.down();
			await expect.poll(() => more(page).isDisabled()).toBe(true);
			expect(await said(page)).toEqual({ value: 20, heard: [value, 20] });
			await page.raw.mouse.up();
			await less(page).click();
			expect(await said(page)).toEqual({ value: 19, heard: [value, 20, 19] });
			expect(await more(page).isDisabled()).toBe(false);
			await page.raw.evaluate(() => (window as any).change({ value: 1 }));
			expect(await less(page).isDisabled()).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('stops when the two are held at once and let go', async () => {
		const page = await open({ value: 50, buttons: true });
		try {
			await page.raw.clock.install();
			await less(page).dispatchEvent('pointerdown', { button: 0, pointerId: 1 });
			await more(page).dispatchEvent('pointerdown', { button: 0, pointerId: 2 });
			await page.raw.clock.runFor(650);
			await less(page).dispatchEvent('pointerup', { button: 0, pointerId: 1 });
			await more(page).dispatchEvent('pointerup', { button: 0, pointerId: 2 });
			const { value } = await said(page);
			await page.raw.clock.runFor(1000);
			expect((await said(page)).value).toBe(value);
		} finally {
			await page.close();
		}
	});

	it('answers the keyboard, stops when the pointer leaves it, and never sends its form', async () => {
		const page = await open({ value: 50, buttons: true });
		try {
			await more(page).press('Enter');
			await more(page).press('Space');
			expect((await said(page)).value).toBe(52);
			await more(page).hover();
			await page.raw.mouse.down();
			await expect.poll(async () => (await said(page)).value).toBeGreaterThan(53);
			await page.raw.mouse.move(5, 5);
			const { value, heard } = await said(page);
			expect(heard.at(-1)).toBe(value);
			await page.raw.mouse.up();
			await page.settled();
			expect((await said(page)).value).toBe(value);
			await more(page).press('Enter');
			expect((await said(page)).value).toBe(value + 1);
			expect(await page.raw.locator('#sent').textContent()).toBe('');
		} finally {
			await page.close();
		}
	});

	it.each([
		['to the next step from between two', { step: 'any', min: 0, max: 4, value: 1.5 }, 1.6],
		['through a list', { values: [5, 15, 30], value: 5 }, 15],
		['keeping the decimals of its steps', { max: 1, step: 0.1, value: 0.2 }, 0.3]
	])('goes %s', async (_, given, wanted) => {
		const page = await open({ ...given, buttons: true });
		try {
			await more(page).click();
			expect((await said(page)).value).toBe(wanted);
		} finally {
			await page.close();
		}
	});

	it('is off, both of them, when it is disabled or has nowhere to go', async () => {
		for (const given of [{ value: 5, disabled: true }, { min: 5, max: 5, value: 5 }]) {
			const page = await open({ ...given, buttons: true });
			try {
				expect([await less(page).isDisabled(), await more(page).isDisabled()]).toEqual([true, true]);
			} finally {
				await page.close();
			}
		}
	});

	it('has its own names, and goes with the value over the circle, on the line of the bar', async () => {
		const page = await open({ value: 5, buttons: true, valuePlace: 'thumb', decreaseLabel: 'Más chico', increaseLabel: 'Más grande' });
		try {
			await page.raw.getByRole('button', { name: 'Más grande' }).click();
			expect((await said(page)).value).toBe(6);
			expect((await page.rect('.t-slider-go')).top + 22).toBe((await page.rect('.t-slider-track')).top + 4);
			expect(await page.raw.getByRole('group', { name: 'Distancia' }).getByRole('button').count()).toBe(2);
		} finally {
			await page.close();
		}
	});
});
