import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

describe('Card in the page of Cards of the manual', () => {
	it('can be tried with its head, its content and its actions', async () => {
		const page = await openManual('components/surfaces', { width: 390, height: 844, touch: true });
		try {
			const demo = page.raw.locator('[data-demo="card"] [data-stage]');
			await demo.locator('.t-card').waitFor();
			const drawn = () => demo.locator('.t-card').evaluate((card) => ({
				parts: [...card.children].map((one) => one.className),
				status: !!card.querySelector('.t-card-head .t-badge--plain'),
				options: !!card.querySelector('.t-card-head [aria-haspopup]'),
				buttons: card.querySelectorAll('.t-card-foot > .t-btn').length
			}));
			const parts = ['t-card-head', 't-card-body', 't-card-foot'];
			expect(await drawn()).toEqual({ parts, status: false, options: false, buttons: 2 });
			await demo.getByLabel('Con estado').click();
			await demo.getByLabel('Con opciones').click();
			await demo.getByText('Una', { exact: true }).click();
			expect(await drawn()).toEqual({ parts, status: true, options: true, buttons: 1 });
			await demo.getByText('Ninguna', { exact: true }).click();
			expect(await drawn()).toEqual({ parts: parts.slice(0, 2), status: true, options: true, buttons: 0 });
			await demo.getByLabel('Con cabecera').click();
			expect((await drawn()).parts).toEqual(['t-card-body']);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it('shows cards that open their detail, each one link with its title, and says when a card does', async () => {
		const page = await openManual('components/surfaces', { width: 390, height: 844, touch: true });
		try {
			const demo = page.raw.locator('[data-demo="opens-its-detail"] [data-stage]');
			await demo.locator('.t-card').first().waitFor();
			const cards = await demo.locator('.t-card').evaluateAll((all) => all.map((card) => [card.classList.contains('t-card--open'), card.querySelectorAll('a').length, card.querySelector('h4 > a')!.textContent]));
			expect(cards).toEqual([[true, 1, 'Mural del centro'], [true, 1, 'Taller de dibujo']]);
			const text = await page.raw.locator('main').innerText();
			for (const rule of ['Una tarjeta tiene botones o abre su detalle, no las dos cosas', 'todas las tarjetas abren su detalle o ninguna', 'La flecha «›» es de las filas']) expect(text).toContain(rule);
			expect(text).not.toContain('sus botones actúan sin abrirla');
		} finally {
			await page.close();
		}
	}, 60000);
});
