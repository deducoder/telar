import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

describe('the page of Breadcrumbs in the manual', () => {
	it('lets a person go down and up the levels, and the page of the manual stays', async () => {
		const page = await openManual('components/breadcrumbs', { width: 1280, height: 900, reducedMotion: true });
		try {
			const demo = page.raw.locator('[data-demo="route"] [data-stage]');
			const names = () => demo.locator('.t-crumbs li').evaluateAll((all) => all.map((one) => one.querySelector('a, [aria-current]')!.textContent));
			await demo.scrollIntoViewIfNeeded();
			await expect.poll(names).toEqual(['Proyectos', '2026', 'Jalisco', 'Contratos']);
			const address = page.raw.url();
			await demo.getByRole('button', { name: 'Entrar a «Mural del centro»' }).click();
			await expect.poll(names).toEqual(['2026', 'Jalisco', 'Contratos', 'Mural del centro']);
			await demo.getByRole('button', { name: 'Entrar a «Pagos»' }).click();
			await expect.poll(names).toEqual(['Jalisco', 'Contratos', 'Mural del centro', 'Pagos']);
			expect(await demo.getByRole('button', { name: 'Es el último nivel' }).isDisabled()).toBe(true);
			await demo.locator('.t-crumbs a', { hasText: 'Jalisco' }).click();
			await expect.poll(names).toEqual(['Inicio', 'Proyectos', '2026', 'Jalisco']);
			expect(page.raw.url()).toBe(address);
		} finally {
			await page.close();
		}
	}, 60000);

	it('cuts only the page in the example of a long name, and says on a phone why the route is not there', async () => {
		const wide = await openManual('components/breadcrumbs', { width: 1280, height: 900, reducedMotion: true });
		try {
			await wide.raw.locator('[data-demo="long-name"] .t-crumbs').waitFor();
			const cut = await wide.raw.$$eval('[data-demo="long-name"] [data-stage] :is(.t-crumbs a, .t-crumbs [aria-current]>span)', (all) => all.map((one) => one.scrollWidth > one.clientWidth));
			expect(cut).toEqual([false, false, false, true]);
		} finally {
			await wide.close();
		}
		const phone = await openManual('components/breadcrumbs', { width: 390, height: 844, touch: true, reducedMotion: true });
		try {
			await phone.raw.locator('[data-demo="route"] [data-stage] button').waitFor();
			expect(await phone.raw.locator('[data-demo="route"] .t-crumbs').isVisible()).toBe(false);
			expect(await phone.raw.locator('main').innerText()).toContain('En un teléfono la ruta no sale');
			expect(await phone.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
		} finally {
			await phone.close();
		}
	}, 60000);
});
