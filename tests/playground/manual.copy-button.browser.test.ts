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
			await use('copy-button', 'Copiar correo', 'Copiado');
			await use('copy-button', 'Copiar código', 'Copiado');
			await use('icon-only', 'Copiar teléfono', 'Copiado');
			await use('when-it-cannot-copy', 'Copiar', 'No se copió');
			expect(await page.raw.evaluate(() => (window as unknown as { written: string[] }).written)).toEqual(['hola@ejemplo.com', 'MURAL-27', '55 1234 5678']);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);
});
