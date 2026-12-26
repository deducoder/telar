import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844, touch: true };

describe('the pages of Progress and Meter in the manual', () => {
	it('lets a person take Progress to its end, stop it and start again, and see it with no value', async () => {
		const page = await openManual('components/progress', phone);
		try {
			const demo = page.raw.locator('[data-demo="progress"] [data-stage]');
			const press = (name: string) => demo.getByRole('button', { name, exact: true }).click();
			const now = () => demo.locator('.t-progress').evaluate((one) => [one.className.match(/t-progress--(\w+)/)![1], one.getAttribute('aria-valuenow'), one.querySelector('.t-progress-end')!.textContent]);
			await demo.locator('.t-progress').waitFor();
			expect(await now()).toEqual(['info', '40', '40 %']);
			await press('Error');
			expect(await now()).toEqual(['danger', '40', 'Se detuvo']);
			await press('Reintentar');
			for (let step = 0; step < 3; step++) await press('Avanzar');
			expect(await now()).toEqual(['success', '100', 'Listo']);
			await press('Empezar de nuevo');
			expect(await now()).toEqual(['info', '0', '0 %']);
			const unknown = page.raw.locator('[data-demo="without-a-value"] [data-stage]');
			expect(await unknown.locator('.t-progress--unknown').count()).toBe(1);
			await unknown.getByRole('button', { name: 'Ya se sabe cuánto falta' }).click();
			expect(await unknown.locator('.t-progress').getAttribute('aria-valuenow')).toBe('20');
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it('lets a person fill Meter to its limit, where it does not turn green', async () => {
		const page = await openManual('components/meter', phone);
		try {
			const demo = page.raw.locator('[data-demo="meter"] [data-stage]');
			const meter = demo.getByRole('meter');
			const color = () => demo.locator('.track > i').evaluate((bar) => getComputedStyle(bar).backgroundColor);
			await meter.waitFor();
			expect(await meter.getAttribute('aria-valuetext')).toBe('40 de 50');
			const before = await color();
			for (let step = 0; step < 2; step++) await demo.getByRole('button', { name: 'Agregar 5' }).click();
			expect([await meter.getAttribute('aria-valuetext'), await meter.getAttribute('class'), await color()]).toEqual(['50 de 50 · lleno', 't-meter is-full', before]);
			expect(await demo.getByRole('button', { name: 'Agregar 5' }).isDisabled()).toBe(true);
			await demo.getByRole('button', { name: 'Quitar 5' }).click();
			expect(await meter.getAttribute('aria-valuetext')).toBe('45 de 50');
			expect(await page.raw.locator('[data-demo="several-together"] .t-meters > .t-meter').count()).toBe(3);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);
});
