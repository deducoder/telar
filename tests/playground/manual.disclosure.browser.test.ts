import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

describe('the page of Disclosure in the manual', () => {
	it.each([['the narrowest phone', 320], ['a phone', 390], ['a computer', 1280]] as const)('is tried with its controls, its title stays where it is as it opens, and its code says what is chosen, on %s', async (_, width) => {
		const page = await openManual('components/disclosure', { width, height: 844, touch: width < 720 });
		try {
			const demo = page.raw.locator('[data-demo="try-disclosure"]');
			const title = demo.locator('[data-stage] .t-disc');
			await title.waitFor();
			if (width < 720) await demo.getByRole('button', { name: 'Ver código' }).click();
			const code = () => demo.locator('pre').first().innerText();
			const place = () => demo.evaluate((one) => {
				const stage = one.querySelector('[data-stage]')!.getBoundingClientRect();
				return { height: stage.height, title: one.querySelector('[data-stage] .t-disc')!.getBoundingClientRect().top - stage.top };
			});
			const closed = await place();
			expect(await title.innerText()).toBe('Terminadas hoy 2');
			await title.click();
			await demo.locator('[data-stage]').getByText('Solicitud 2HQ8').waitFor();
			await page.settled();
			expect(await place()).toEqual(closed);
			await title.click();
			expect(await title.getAttribute('aria-expanded')).toBe('false');
			await demo.getByRole('switch', { name: 'Abierta' }).click();
			await expect.poll(() => title.getAttribute('aria-expanded')).toBe('true');
			await demo.getByRole('switch', { name: 'Recuerda cómo quedó' }).click();
			await demo.getByLabel('Junto al título', { exact: true }).selectOption({ label: 'Lo elegido' });
			await demo.getByLabel('Título', { exact: true }).selectOption({ label: 'Largo' });
			expect(await title.innerText()).toBe('Avisos de las solicitudes · Correo');
			await page.settled();
			expect(await place()).toEqual(closed);
			await expect.poll(code).toMatch(/summary="Correo"[^]*open[^]*id="terminadas"/);
			expect(await code()).not.toMatch(/count|\{#if|ListItem/);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('keeps in its title, closed too, what was chosen inside', async () => {
		const page = await openManual('components/disclosure', { width: 390, height: 844, touch: true });
		try {
			const demo = page.raw.locator('[data-demo="says-what-was-chosen"] [data-stage]');
			const title = demo.locator('.t-disc');
			expect(await title.innerText()).toBe('Días · Todos');
			await title.click();
			for (const day of ['Sábado', 'Domingo']) await demo.getByRole('button', { name: day }).click();
			await title.click();
			expect(await title.getAttribute('aria-expanded')).toBe('false');
			expect(await title.innerText()).toBe('Días · Lu, Ma, Mi, Ju, Vi');
		} finally {
			await page.close();
		}
	}, 60000);
});
