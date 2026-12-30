import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

describe('the page of CopyButton in the manual', () => {
	it('lets a person copy with it, with its text and with only its icon, and see its answer', async () => {
		const page = await openManual('components/copy-button', { width: 390, height: 844, touch: true });
		try {
			// WebKit does not let a test read the clipboard: what is written in it is recorded
			await page.raw.evaluate(() => {
				const written: string[] = [];
				Object.assign(window, { written });
				Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (text: string) => void written.push(text) } });
			});
			const said = (demo: string, name: string) => page.raw.locator(`[data-demo="${demo}"] [aria-label="${name}"] + [role="status"]`);
			const use = async (demo: string, name: string, answer: string) => {
				await page.raw.locator(`[data-demo="${demo}"] [data-stage]`).getByRole('button', { name, exact: true }).click();
				await expect.poll(() => said(demo, name).textContent(), `${demo}: ${name}`).toBe(answer);
			};
			await use('copy-and-paste', 'Copiar correo', 'Copiado');
			await use('copy-and-paste', 'Copiar código', 'Copiado');
			await use('icon-only', 'Copiar teléfono', 'Copiado');
			await use('when-it-cannot-copy', 'Copiar', 'No se copió');
			expect(await page.raw.evaluate(() => (window as unknown as { written: string[] }).written)).toEqual(['hola@ejemplo.com', 'MURAL-27', '55 1234 5678']);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it('changes with its controls, says its own answers and goes in the middle of its box', async () => {
		const page = await openManual('components/copy-button', { width: 1280, height: 844 });
		try {
			const demo = page.raw.locator('[data-demo="try-copy-button"]');
			const stage = demo.locator('[data-stage]');
			const off = (name: string) =>
				stage.getByRole('button', { name, exact: true }).evaluate((one) => {
					const [box, own] = [one.closest('[data-stage]')!.getBoundingClientRect(), one.getBoundingClientRect()];
					return Math.max(Math.abs((box.left + box.right - own.left - own.right) / 2), Math.abs((box.top + box.bottom - own.top - own.bottom) / 2));
				});
			expect(await off('Copiar')).toBeLessThanOrEqual(1);
			await demo.getByRole('combobox', { name: 'Texto que copia' }).selectOption({ label: 'Vacío' });
			await demo.getByRole('switch', { name: 'Otra respuesta si no pudo' }).click();
			await stage.getByRole('button', { name: 'Copiar', exact: true }).click();
			await expect.poll(() => stage.getByRole('status').textContent()).toBe('Cópialo a mano');
			await demo.getByRole('switch', { name: 'Solo el ícono' }).click();
			expect(await off('Copiar correo')).toBeLessThanOrEqual(1);
			// The one with only its icon also has a small size
			await demo.getByRole('combobox', { name: 'Tamaño' }).selectOption({ label: 'Chico' });
			expect((await stage.getByRole('button', { name: 'Copiar correo', exact: true }).boundingBox())!.height).toBe(32);
			await expect.poll(() => demo.locator('pre').first().innerText()).toMatch(/errorLabel="Cópialo a mano"/);
		} finally {
			await page.close();
		}
	}, 60000);

	it.each([320, 390, 768, 1024, 1280])('keeps each state inside its box and apart from the others at %i wide', async (width) => {
		const page = await openManual('components/copy-button', { width, height: 844 });
		try {
			const found = await page.raw.locator('[data-state-table]').evaluate((table) => {
				const box = table.querySelector('[data-stage]')!.getBoundingClientRect();
				const all = [...table.querySelectorAll('tbody :is(.t-btn, .t-iconbtn)')].map((one) => one.getBoundingClientRect());
				return {
					all: all.length,
					past: all.filter((one) => one.left < box.left || one.right > box.right).length,
					close: all.flatMap((a, at) => all.slice(at + 1).filter((b) => a.right + 7 > b.left && b.right + 7 > a.left && a.bottom + 7 > b.top && b.bottom + 7 > a.top)).length,
					page: document.documentElement.scrollWidth - innerWidth
				};
			});
			expect(found).toEqual({ all: 8, past: 0, close: 0, page: 0 });
		} finally {
			await page.close();
		}
	}, 60000);
});
