import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { codeIn, demoOf, drawnIn, flip, leads, pick } from './tried';

afterAll(closeHarness);

const phone = { width: 390, height: 844, touch: true, reducedMotion: true };
type Page = Awaited<ReturnType<typeof openManual>>;
const stage = async (page: Page, demo: string) => {
	const found = page.raw.locator(`[data-demo="${demo}"] [data-stage]`);
	await found.locator('input, button').first().waitFor();
	return found;
};
const fits = (page: Page) => page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

describe('the pages of Choice, Checkbox and Switch in the manual', () => {
	it('lets a person choose one and several, open the fields of an option, choose of many in a sheet and see its error', async () => {
		const page = await openManual('components/choice', phone);
		try {
			const one = await stage(page, 'try-choice');
			await one.getByText('A domicilio').click();
			expect(await one.getByRole('radio', { name: 'A domicilio' }).isChecked()).toBe(true);
			const several = await stage(page, 'several');
			await several.getByText('Todos', { exact: true }).click();
			expect(await several.locator('input:checked').count()).toBe(4);
			const fields = await stage(page, 'fields');
			await fields.getByText('Transferencia', { exact: true }).click();
			await fields.getByLabel('CLABE').waitFor();
			await expect.poll(() => fields.getByLabel('Número de tarjeta').isVisible()).toBe(false);
			const many = await stage(page, 'more-than-six');
			await many.getByRole('button').click();
			const dialog = page.raw.locator('[role="dialog"]');
			await dialog.getByText('Jalisco').click();
			await dialog.getByText('Colima').click();
			await dialog.getByRole('button', { name: 'Listo' }).click();
			await dialog.waitFor({ state: 'detached' });
			expect(await many.getByRole('button').textContent()).toContain('Colima, Jalisco');
			const error = await stage(page, 'error');
			await error.getByRole('button', { name: 'Continuar' }).click();
			await error.getByText('Elige un tipo de cuenta.').waitFor();
			await error.getByText('Empresa').click();
			await expect.poll(() => error.locator('.t-help--error').count()).toBe(0);
			expect(await fits(page)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it('lets a person send Checkbox without its mark, and mark it', async () => {
		const page = await openManual('components/checkbox', phone);
		try {
			const error = await stage(page, 'error');
			await error.getByRole('button', { name: 'Continuar' }).click();
			await error.getByText('Acepta los términos para continuar.').waitFor();
			await error.getByText('Acepto los términos').click();
			await expect.poll(() => error.locator('.t-help--error').count()).toBe(0);
			expect(await fits(page)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it('lets a person turn Switch on, see it fail and go back, and try again', async () => {
		const page = await openManual('components/switch', phone);
		try {
			const error = await stage(page, 'error');
			const notices = error.getByRole('switch', { name: 'Recibir avisos' });
			await notices.click();
			await error.getByText('No se guardó. Prueba otra vez.').waitFor();
			expect([await notices.isChecked(), await notices.getAttribute('aria-invalid')]).toEqual([false, 'true']);
			await notices.click();
			await expect.poll(async () => [await notices.isChecked(), await notices.getAttribute('aria-invalid')]).toEqual([true, null]);
			expect(await fits(page)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('what the page of Choice lets a person try', () => {
	it.each([320, 390, 1280])('draws one, several and more than six in a box that stays as tall, whole and in its middle, at %i', async (width) => {
		const page = await openManual('components/choice', { width, height: 844, touch: width < 720 });
		try {
			const first = await drawnIn(page, 'try-choice', '.t-field');
			expect(first).toMatchObject({ middle: true, inside: true });
			const same = async (said: string) => expect(await drawnIn(page, 'try-choice', '.t-field'), said).toEqual(first);
			await flip(page, 'try-choice', 'Error');
			await same('with its error');
			await pick(page, 'try-choice', 'Se eligen', 'Varias');
			await same('several');
			await flip(page, 'try-choice', 'Fila que marca todas');
			await same('with the row that marks them all');
			await pick(page, 'try-choice', 'Se eligen', 'Más de seis');
			await same('more than six');
			await flip(page, 'try-choice', 'Error');
			await pick(page, 'try-choice', 'Al abrir', 'Con lo elegido');
			await same('with what is chosen');
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('says in the layer and in the code the words that the product gives', async () => {
		const page = await openManual('components/choice', { width: 1280, height: 844, reducedMotion: true });
		try {
			await pick(page, 'try-choice', 'Se eligen', 'Más de seis');
			await pick(page, 'try-choice', 'Al abrir', 'Con lo elegido');
			for (const name of ['Otras palabras', 'Otros botones']) await flip(page, 'try-choice', name);
			const row = demoOf(page, 'try-choice').locator('[data-stage]').getByRole('button');
			await expect.poll(() => row.innerText()).toMatch(/Martes y Jueves\s+Elegiste 2 de 7/);
			const code = await codeIn(page, 'try-choice');
			for (const said of ['multiple', 'summary={', 'count={', 'doneLabel="Usar estos"', 'closeLabel="Salir"', 'bind:value={choices}']) expect(code).toContain(said);
			expect(code).not.toMatch(/\{#if|words|choice =/);
			await row.click();
			await page.raw.getByRole('dialog').getByRole('button', { name: 'Usar estos' }).click();
			await page.raw.getByRole('dialog').waitFor({ state: 'detached' });
		} finally {
			await page.close();
		}
	}, 60000);

	it('holds each state in the option that is not chosen, and updates the total with the plan', async () => {
		const page = await openManual('components/choice', { width: 390, height: 844, touch: true });
		try {
			const table = page.raw.locator('[data-state-table]');
			for (const held of ['.t-line.is-hover', '.t-line.is-active', 'input.is-focus']) expect(await table.locator(`${held}:not(:checked)`).count(), held).toBe(2);
			const total = demoOf(page, 'with-a-total');
			expect(await total.locator('dd').innerText()).toBe('$1,200');
			await total.getByRole('radio', { name: 'Mensual' }).click();
			await expect.poll(() => total.locator('dd').innerText()).toBe('$120');
		} finally {
			await page.close();
		}
	}, 60000);

	it('answers to the addresses it had, in the page and from a screen of its own', () =>
		leads('choice', [['?doc=components/choice#one', '#try-it'], ['?doc=components/choice#demo-one', '#try-it'], ['?screen=components/choice/one', '#try-it'], ['?doc=components/choice#choice-props', '#props'], ...['several', 'fields', 'more-than-six', 'error'].map((id): [string, string] => [`?doc=components/choice#${id}`, `#${id}`])]), 120000);
});
