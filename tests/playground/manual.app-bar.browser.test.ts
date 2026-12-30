import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

const sizes = [['the narrowest phone', 320], ['a phone', 390], ['a computer', 1280]] as const;
const open = (width: number) => openManual('components/app-bar', { width, height: 844, touch: width < 720, reducedMotion: true });
const box = (page: FixturePage, id: string) => page.raw.locator(`[data-demo="${id}"]`);
const TRY = 'try-app-bar';
const pick = (page: FixturePage, name: string, value: string) => box(page, TRY).getByLabel(name, { exact: true }).selectOption({ label: value });
const turn = (page: FixturePage, name: string) => box(page, TRY).getByRole('switch', { name }).click();
const code = (page: FixturePage) => box(page, TRY).locator('pre').first().innerText();
/** The buttons of a head that are seen, from left to right. */
const seen = (page: FixturePage, id: string) =>
	box(page, id).locator('.t-appbar').evaluate((head) => [...head.querySelectorAll<HTMLElement>(':is(button,a):not([role="menuitem"])')].filter((one) => one.checkVisibility({ visibilityProperty: true })).map((one) => one.getAttribute('aria-label') ?? one.textContent!.trim()));
/** Scrolls what holds the head of an example. */
const go = (page: FixturePage, id: string, top: number) =>
	box(page, id).locator('.t-appbar').evaluate((head, top) => {
		let up = head.parentElement!;
		while (!/auto/.test(getComputedStyle(up).overflowY)) up = up.parentElement!;
		up.scrollTo(0, top);
	}, top);
const name = (page: FixturePage, id: string) => box(page, id).locator('.t-appbar-name').evaluate((one) => ({ seen: getComputedStyle(one).visibility === 'visible', cut: one.scrollWidth > one.clientWidth }));

describe('the page of AppBar in the manual', () => {
	it('is tried with its controls, and its code says what is chosen', async () => {
		const page = await open(390);
		try {
			expect(await seen(page, TRY)).toEqual(['Crear pedido', 'Buscar', 'Compartir']);
			await turn(page, 'Para regresar');
			await turn(page, 'Con una frase');
			await pick(page, 'Acciones', 'Dos');
			await expect.poll(() => seen(page, TRY)).toEqual(['Regresar a Inicio', 'Crear pedido', 'Buscar']);
			expect(await box(page, TRY).locator('.t-appbar p').innerText()).toContain('Los de hoy');
			await pick(page, 'Título', 'Largo');
			await turn(page, 'Acompaña al desplazar');
			await go(page, TRY, 300);
			await expect.poll(() => seen(page, TRY)).toEqual(['Regresar a Inicio', 'Más opciones']);
			await box(page, TRY).getByRole('button', { name: /código/i }).first().click();
			await expect.poll(() => code(page)).toContain('sticky');
			const said = await code(page);
			for (const one of ['title="Pedidos por entregar en el centro"', '{back}', 'subtitle="', "label: 'Buscar'"]) expect(said).toContain(one);
			expect(said).not.toMatch(/\{#if|\blist\b/);
		} finally {
			await page.close();
		}
	}, 60000);

	it('is tried with one to five actions, on a phone and on a computer', async () => {
		for (const [width, wanted] of [
			[390, { Una: ['Crear pedido'], Dos: ['Crear pedido', 'Buscar'], Tres: ['Crear pedido', 'Buscar', 'Compartir'], Cuatro: ['Crear pedido', 'Buscar', 'Más opciones'], Cinco: ['Crear pedido', 'Buscar', 'Más opciones'] }],
			[1280, { Una: ['Crear pedido'], Dos: ['Buscar', 'Crear pedido'], Tres: ['Buscar', 'Crear pedido', 'Más opciones'], Cuatro: ['Buscar', 'Crear pedido', 'Más opciones'], Cinco: ['Buscar', 'Crear pedido', 'Más opciones'] }]
		] as const) {
			const page = await open(width);
			try {
				for (const [some, buttons] of Object.entries(wanted)) {
					await pick(page, 'Acciones', some);
					await expect.poll(() => seen(page, TRY), `${some} at ${width}`).toEqual(buttons);
				}
			} finally {
				await page.close();
			}
		}
	}, 60000);

	it('has the form of a computer in its example to try, with its actions written and its state', async () => {
		const page = await open(1280);
		try {
			await turn(page, 'Para regresar');
			await expect.poll(() => seen(page, TRY)).toEqual(['Regresar a Inicio', 'Buscar', 'Crear pedido', 'Más opciones']);
			const [back, title] = await box(page, TRY).locator('.t-appbar').evaluate((head) => [head.querySelector('.t-appbar-from')!.getBoundingClientRect().bottom, head.querySelector('h1')!.getBoundingClientRect().top]);
			expect(back).toBe(title);
			await turn(page, 'Con su estado');
			await expect.poll(() => box(page, TRY).locator('.t-appbar-title .t-badge').innerText()).toBe('En curso');
		} finally {
			await page.close();
		}
	}, 60000);

	it.each(sizes)('keeps the buttons of a long list in view, and gathers them for a long title, on %s', async (_, width) => {
		const page = await open(width);
		try {
			const top = (id: string) => box(page, id).locator('.t-appbar').evaluate((head) => head.querySelector('.t-appbar-back a')!.getBoundingClientRect().top - head.closest('.box')!.getBoundingClientRect().top);
			const at = await top('in-a-long-list');
			await go(page, 'in-a-long-list', 300);
			await expect.poll(() => name(page, 'in-a-long-list')).toEqual({ seen: true, cut: false });
			expect(await top('in-a-long-list')).toBe(at);
			// On a phone not even a short title fits at the middle beside three buttons
			await expect.poll(() => seen(page, 'in-a-long-list')).toEqual(width < 720 ? ['Regresar a Inicio', 'Más opciones'] : ['Regresar a Inicio', 'Crear receta', 'Buscar', 'Compartir']);
			expect(await seen(page, 'with-a-long-title')).toEqual(['Regresar a Inicio', 'Buscar', 'Compartir']);
			await go(page, 'with-a-long-title', 300);
			await expect.poll(() => seen(page, 'with-a-long-title')).toEqual(['Regresar a Inicio', 'Más opciones']);
			expect((await name(page, 'with-a-long-title')).seen).toBe(true);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
		} finally {
			await page.close();
		}
	}, 60000);

	it('leaves a line on a computer with the place, the title, its state and the actions of a detail', async () => {
		const page = await open(1280);
		try {
			await go(page, 'with-its-state', 200);
			await expect.poll(() => name(page, 'with-its-state')).toEqual({ seen: true, cut: false });
			const line = box(page, 'with-its-state').locator('.t-appbar-row');
			expect((await line.innerText()).split(/\s*\n\s*/).filter((one) => one && one !== 'En curso')).toEqual(['Pedidos', 'Pedido 1042', 'Compartir', 'Marcar entregado']);
		} finally {
			await page.close();
		}
	}, 60000);

	it('shows in its table of states how its buttons change as the page scrolls', async () => {
		const page = await open(390);
		try {
			const looks = await page.raw.locator('[data-section="states"] .t-appbar').evaluateAll((heads) => heads.map((head) => getComputedStyle(head.querySelector('.t-appbar-back a')!).boxShadow));
			expect(looks).toHaveLength(5);
			expect(looks[1]).toContain('0px 0px 0px 1px');
			expect(looks[0]).not.toContain('0px 0px 0px 1px');
		} finally {
			await page.close();
		}
	}, 60000);

	it('draws each state of the pointer and the keyboard in one of its buttons, as it happens', async () => {
		for (const width of [390, 1280]) {
			const page = await open(width);
			try {
				for (const [row, held] of [
					['Señalado', 'is-hover'],
					['Presionado', 'is-active'],
					['Foco', 'is-focus']
				]) {
					const marked = await page.raw.locator('[data-section="states"] tr', { hasText: row }).evaluate(
						(line, held) => [...line.querySelectorAll<HTMLElement>(`a.${held},button.${held}`)].filter((one) => one.checkVisibility()).map((one) => one.getAttribute('aria-label') ?? one.textContent!.trim()),
						held
					);
					expect(marked, `${row} ${width}`).toEqual(['Crear pedido']);
				}
			} finally {
				await page.close();
			}
		}
	}, 60000);

	it('opens from below, on a phone, the Sheet of a ⋮ of the product, and says the rule of the halves and where the settings go', async () => {
		const page = await open(390);
		try {
			const own = box(page, 'your-own-buttons');
			expect(await own.locator('.t-appbar-acts > .t-headpill > .t-iconbtn + .t-iconbtn').count()).toBe(1);
			await own.scrollIntoViewIfNeeded();
			await own.getByRole('button', { name: 'Más opciones de solicitudes' }).tap();
			const sheet = page.raw.locator('.t-sheet', { hasText: 'Pausar solicitudes' });
			await sheet.waitFor();
			await expect.poll(async () => Math.round((await sheet.boundingBox())!.y + (await sheet.boundingBox())!.height)).toBe(844);
			expect(await sheet.locator('button', { hasText: /^(Pausar solicitudes|Horario de atención|Ajustes de solicitudes)$/ }).count()).toBe(3);
			await sheet.getByRole('button', { name: 'Cerrar' }).tap();
			const text = (await page.raw.locator('[data-section="your-own-buttons"]').textContent())!;
			for (const said of ['a la izquierda, lo de más valor', 'a la derecha, la alternativa', 'Dónde van los ajustes', 'desde la primera']) expect(text, said).toContain(said);
		} finally {
			await page.close();
		}
	}, 60000);
});
