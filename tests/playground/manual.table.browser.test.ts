import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

const TRY = 'try-table';
const open = (width = 1440) => openManual('components/table', { width, height: 900, touch: width < 720, reducedMotion: true });
const box = (page: FixturePage, id = TRY) => page.raw.locator(`[data-demo="${id}"]`);
const pick = (page: FixturePage, name: string, value: string) => box(page).getByLabel(name, { exact: true }).selectOption({ label: value });
const turn = (page: FixturePage, name: string) => box(page).getByRole('switch', { name, exact: true }).click();
const code = async (page: FixturePage) => (await box(page).locator('pre').allTextContents()).join('\n');

describe('the page of Table in the manual', () => {
	it('draws the table that is chosen and writes its code', async () => {
		const page = await open();
		try {
			const table = box(page).locator('[data-stage] .t-table');
			await table.waitFor();
			// In columns, as a computer shows it
			expect(await table.locator('thead .t-table-sort').first().isVisible()).toBe(true);
			await expect.poll(() => code(page)).toMatch(/import Table, \{ type Column \} from '@deducoder\/telar\/components\/Table\.svelte';/);
			await turn(page, 'Se eligen varias');
			await expect.poll(() => table.locator('tbody .t-check').count()).toBe(4);
			await expect.poll(() => code(page)).toMatch(/bind:selected/);
			await pick(page, 'Datos', 'Sin filas');
			await expect.poll(() => table.locator('.t-table-empty').count()).toBe(1);
			await expect.poll(() => code(page)).toMatch(/\{#snippet empty\(\)\}/);
			await pick(page, 'Datos', 'En camino');
			await expect.poll(() => table.locator('.t-skel').count()).toBeGreaterThan(8);
			await pick(page, 'Datos', 'Con filas');
			await pick(page, 'Para qué', 'Registros de un grupo');
			await expect.poll(() => table.locator('tfoot').count()).toBe(1);
			await expect.poll(() => code(page)).toMatch(/kind="group"/);
		} finally {
			await page.close();
		}
	}, 60000);

	it('filters and acts on each row in the example to try, and writes both', async () => {
		const page = await open();
		try {
			const stage = box(page).locator('[data-stage]');
			await turn(page, 'Con filtros');
			await expect.poll(() => code(page)).toMatch(/<Toolbar searchLabel="Buscar" \{filters\} bind:chosen \/>/);
			await expect.poll(() => code(page)).toMatch(/const filters = \[/);
			await stage.getByRole('combobox', { name: 'Categoría' }).selectOption({ label: 'Casa' });
			await expect.poll(() => stage.locator('tbody tr').count()).toBe(2);
			expect(await stage.locator('.t-table-count').innerText()).toBe('2 de 4');
			await turn(page, 'Con acciones por fila');
			expect(await stage.getByRole('button', { name: 'Editar Mantel bordado' }).isVisible()).toBe(true);
			await expect.poll(() => code(page)).toMatch(/rowActions=\{/);
			await turn(page, 'Solo al señalarla');
			await expect.poll(() => code(page)).toContain('quiet');
		} finally {
			await page.close();
		}
	}, 60000);

	it('filters from the title and gathers what is done with a row on a phone, in a sheet when it is chosen', async () => {
		const page = await open(390);
		try {
			const stage = box(page).locator('[data-stage]');
			for (const name of ['Con filtros', 'Con acciones por fila', 'En una hoja']) await turn(page, name);
			expect(await stage.locator('.t-toolbar').isVisible()).toBe(false);
			await stage.getByRole('button', { name: 'Acciones de Mantel bordado' }).click();
			const actions = page.raw.getByRole('dialog', { name: 'Mantel bordado' });
			await actions.getByRole('button', { name: 'Pausar' }).click();
			await expect.poll(() => page.raw.getByRole('dialog').count()).toBe(0);
			await stage.getByRole('button', { name: 'Filtrar' }).click();
			await page.raw.getByRole('radio', { name: 'Casa' }).check();
			await page.raw.getByRole('button', { name: 'Ver 2 filas' }).click();
			await expect.poll(() => stage.locator('tbody tr').count()).toBe(2);
		} finally {
			await page.close();
		}
	}, 60000);

	it('has an example whose filters and actions change its rows', async () => {
		const page = await open();
		try {
			const example = box(page, 'filters-and-actions');
			await example.scrollIntoViewIfNeeded();
			await example.getByRole('button', { name: 'Quitar Taza de barro' }).click();
			await expect.poll(() => example.locator('tbody tr').count()).toBe(4);
			await example.getByRole('button', { name: 'Pausar Rebozo de algodón' }).click();
			await expect.poll(() => example.getByRole('button', { name: 'Pausar Rebozo de algodón' }).isDisabled()).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it('marks the row whose detail is open', async () => {
		const page = await open();
		try {
			await pick(page, 'Al tocar una fila', 'Abre un panel');
			await box(page).getByRole('button', { name: 'Mantel bordado' }).click();
			await expect.poll(() => box(page).locator('[data-stage] tr.is-current').innerText()).toContain('Mantel bordado');
		} finally {
			await page.close();
		}
	}, 60000);

	it('shows in its states only the rows, and the chosen one as chosen', async () => {
		const page = await open();
		try {
			const states = page.raw.locator('[data-state-table]');
			await states.scrollIntoViewIfNeeded();
			await states.locator('.t-table').first().waitFor();
			expect(await states.locator('.t-table tr.is-current').count()).toBe(2);
			expect(await states.getByRole('row', { name: 'Elegido' }).locator('tr.is-current').count()).toBe(2);
			expect(await states.locator('.t-table-head').evaluateAll((all) => all.filter((one) => one.checkVisibility()).length)).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('has a place where only the list scrolls', async () => {
		const page = await open();
		try {
			const place = box(page, 'in-its-place');
			await place.scrollIntoViewIfNeeded();
			const head = place.locator('thead');
			await head.waitFor();
			const top = (await head.boundingBox())!.y;
			await place.locator('.t-table-box').evaluate((one) => one.scrollTo(0, 500));
			await expect.poll(() => place.locator('.t-table.is-under').count()).toBe(1);
			expect((await head.boundingBox())!.y).toBe(top);
		} finally {
			await page.close();
		}
	}, 60000);

	it('has a phone where the title of the table takes the place of AppBar', async () => {
		const page = await open();
		try {
			const phone = box(page, 'on-a-phone');
			await phone.scrollIntoViewIfNeeded();
			const back = phone.getByRole('link', { name: 'Regresar a Inicio' });
			await back.waitFor();
			await phone.locator('.scroll').evaluate((one) => one.scrollTo(0, 420));
			await expect.poll(() => back.isVisible()).toBe(false);
			await expect.poll(() => phone.getByRole('button', { name: 'Ir al inicio de Productos' }).isVisible()).toBe(true);
			// What is done with the chosen rows is in that phone, not in the window
			await phone.getByRole('button', { name: 'Elegir varias' }).click();
			await phone.locator('tbody .t-check').nth(5).check();
			const bar = phone.locator('.t-chosenbar');
			await expect.poll(async () => (await bar.count()) && (await bar.first().boundingBox())!.y).toBeGreaterThan(0);
			const [screen, actions] = [await phone.locator('.box').boundingBox(), await bar.first().boundingBox()];
			expect(actions!.y + actions!.height).toBeLessThanOrEqual(screen!.y + screen!.height);
			expect(actions!.x).toBeGreaterThanOrEqual(screen!.x);
		} finally {
			await page.close();
		}
	}, 60000);
});
