import { afterAll, describe, expect, it } from 'vitest';
import * as helpers from '../../testing/index.js';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

describe('the Testing page of the manual', () => {
	for (const [width, theme] of [
		[390, 'light'],
		[1440, 'dark']
	] as const) {
		it(`says what a product tests and what it leaves to Telar, ${theme} at ${width} px`, async () => {
			const page = await openManual('foundations/testing', { width, theme });
			const text = (selector: string) => page.raw.locator(selector).innerText();
			const tested = await text('[data-tests]');
			for (const one of ['su lógica', 'sus textos', 'una prueba de humo por pantalla']) expect(tested, one).toContain(one);
			const left = await text('[data-leaves]');
			for (const one of ['colores', 'medidas', 'movimiento', 'piezas de Telar']) expect(left, one).toContain(one);
			expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
			await page.close();
		});
	}

	it('names every helper of @deducoder/telar/testing', async () => {
		const page = await openManual('foundations/testing');
		const named = await page.raw.locator('[data-helper]').evaluateAll((all) => all.map((one) => one.getAttribute('data-helper')));
		expect(named.sort()).toEqual(Object.keys(helpers).sort());
		await page.close();
	});
});
