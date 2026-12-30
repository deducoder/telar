import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

describe('Card in the page of Cards of the manual', () => {
	it.each([['a phone', 390], ['a computer', 1280]] as const)('can be tried with its head, its content and its actions, and its code says what is chosen, on %s', async (_, width) => {
		const page = await openManual('components/surfaces', { width, height: 844, touch: width < 720 });
		try {
			const demo = page.raw.locator('[data-demo="try-card"]');
			const card = demo.locator('[data-stage] .t-card');
			await card.waitFor();
			const drawn = () => card.evaluate((card) => ({
				parts: [...card.children].map((one) => one.className),
				status: !!card.querySelector('.t-card-head .t-badge--plain'),
				options: !!card.querySelector('.t-card-head [aria-haspopup]'),
				buttons: card.querySelectorAll('.t-card-foot > .t-btn').length
			}));
			const pick = (name: string, value: string) => demo.getByLabel(name, { exact: true }).selectOption({ label: value });
			const turn = (name: string) => demo.getByRole('switch', { name }).click();
			if (width < 720) await demo.getByRole('button', { name: 'Ver código' }).click();
			const code = () => demo.locator('pre').first().innerText();
			const height = () => demo.locator('[data-stage]').evaluate((one) => one.getBoundingClientRect().height);
			const parts = ['t-card-head', 't-card-body', 't-card-foot'];
			const kept = await height();
			expect(await drawn()).toEqual({ parts, status: false, options: false, buttons: 2 });
			await expect.poll(code).toContain('Rechazar');
			await turn('Con estado');
			await turn('Con opciones');
			// The tallest it gets: the box already had its room
			await pick('Título', 'Largo');
			expect(await height()).toBe(kept);
			await pick('La tarjeta', 'Un paso');
			expect(await drawn()).toEqual({ parts, status: true, options: true, buttons: 1 });
			await expect.poll(code).toMatch(/snippet status\(\)[^]*snippet options\(\)[^]*snippet actions\(\)/);
			expect(await code()).not.toMatch(/Rechazar|acts|stated|optioned|\{#if/);
			await pick('La tarjeta', 'Solo se lee');
			expect(await drawn()).toEqual({ parts: parts.slice(0, 2), status: true, options: true, buttons: 0 });
			await turn('Con ayuda');
			expect(await card.locator('.t-card-foot > .t-help').count()).toBe(1);
			for (const name of ['Con ayuda', 'Con estado', 'Con opciones', 'Con detalle']) await turn(name);
			await pick('Título', 'Sin título');
			expect((await drawn()).parts).toEqual(['t-card-body']);
			// The title names the link: a card that opens gets it back
			await pick('La tarjeta', 'Se abre');
			expect(await card.locator('h4 > a').innerText()).toBe('Permiso de obra');
			await turn('Con el detalle abierto');
			expect(await card.getAttribute('aria-current')).toBe('true');
			await expect.poll(code).toMatch(/<Card href="#permiso" title="Permiso de obra" current>/);
			expect(await height()).toBe(kept);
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
