import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { codeIn, demoOf, drawnIn, flip, leads, pick } from './tried';

afterAll(closeHarness);

describe('the page of Selection in the manual', () => {
	it.each([320, 390, 1280])('tries OptionGroup and Days in boxes that stay as tall, with the piece whole and in its middle, at %i', async (width) => {
		const page = await openManual('components/selection', { width, height: 844, touch: width < 720 });
		try {
			const group = await drawnIn(page, 'try-option-group', '[role="radiogroup"]');
			expect(group).toMatchObject({ middle: true, inside: true });
			for (const look of ['Muestras', 'Mosaicos', 'Segmentado']) {
				await pick(page, 'try-option-group', 'Forma', look);
				expect(await drawnIn(page, 'try-option-group', '[role="radiogroup"]'), look).toEqual(group);
			}
			const days = await drawnIn(page, 'try-days', '.t-field');
			expect(days).toMatchObject({ middle: true, inside: true });
			for (const chosen of ['Entre semana', 'Todos', 'Ninguno']) {
				await pick(page, 'try-days', 'Al abrir', chosen);
				expect(await drawnIn(page, 'try-days', '.t-field'), chosen).toEqual(days);
			}
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('says in each code what is chosen', async () => {
		const page = await openManual('components/selection', { width: 1280, height: 844 });
		try {
			await pick(page, 'try-option-group', 'Forma', 'Mosaicos');
			await flip(page, 'try-option-group', 'En un formulario');
			await expect.poll(() => codeIn(page, 'try-option-group')).toMatch(/name="letra"/);
			expect(await codeIn(page, 'try-option-group')).toMatch(/kind="tiles"/);
			await flip(page, 'try-option-group', 'Cada una en su letra');
			await expect.poll(() => codeIn(page, 'try-option-group')).not.toContain('font:');
			await pick(page, 'try-days', 'Idioma', 'Inglés');
			await demoOf(page, 'try-days').locator('[data-stage]').getByText('When').waitFor();
			await expect.poll(() => codeIn(page, 'try-days')).toContain("name: 'Monday'");
			expect(await codeIn(page, 'try-days')).not.toMatch(/Lunes|\{#if|props/);
		} finally {
			await page.close();
		}
	}, 60000);

	it('keeps the chosen one of each form in the table, and holds its states in another', async () => {
		const page = await openManual('components/selection', { width: 1280, height: 844 });
		try {
			const table = page.raw.locator('[data-state-table]');
			await table.locator('input').first().waitFor();
			expect(await table.locator('button.is-active').count()).toBe(3);
			expect(await table.locator('input.is-focus:not(:checked)').count()).toBe(3);
			expect(await table.locator('input:checked').count()).toBe(3);
			// The ring of the chosen one takes 4.5 and the one of the focus 7.5: neither reaches the next
			const gaps = await table.locator('.t-swatches').evaluateAll((all) => all.map(({ children: [one, other] }) => other.getBoundingClientRect().left - one.getBoundingClientRect().right));
			expect(Math.min(...gaps)).toBeGreaterThan(12);
		} finally {
			await page.close();
		}
	}, 60000);

	it('changes the view, names the color, joins days in one touch and asks for one', async () => {
		const page = await openManual('components/selection', { width: 390, height: 844, touch: true });
		try {
			const view = demoOf(page, 'change-the-view');
			await view.getByRole('radio', { name: 'Cuadrícula' }).click();
			expect(await view.locator('.t-card').count()).toBe(4);
			const color = demoOf(page, 'swatch');
			await color.getByRole('radio', { name: 'Verde' }).click();
			await color.getByText('Color: Verde').waitFor();
			for (const id of ['typeface', 'try-option-group']) {
				if (id === 'try-option-group') await pick(page, id, 'Forma', 'Mosaicos');
				const families = await demoOf(page, id).locator('.t-tile b').evaluateAll((all) => all.map((one) => getComputedStyle(one).fontFamily));
				expect([families.length, new Set(families).size], id).toEqual([3, 3]);
			}
			const sets = demoOf(page, 'days-with-shortcuts');
			await sets.getByRole('radio', { name: 'Todos', exact: true }).click();
			expect(await sets.locator('.t-days [aria-pressed="true"]').count()).toBe(7);
			for (const day of ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes']) await sets.getByRole('button', { name: day }).click();
			await expect.poll(() => sets.getByRole('radio', { name: 'Sá y Do' }).getAttribute('aria-checked')).toBe('true');
			const one = demoOf(page, 'days-that-need-one');
			await one.getByRole('button', { name: 'Guardar' }).click();
			await one.getByText('Elige al menos un día.').waitFor();
			await one.getByRole('button', { name: 'Lunes' }).click();
			await expect.poll(() => one.getByText('Elige al menos un día.').count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('answers to the addresses it had, in the page and from a screen of its own', () =>
		leads('selection', [['?doc=components/selection#demo-days-of-the-week', '#days-of-the-week'], ['?screen=components/selection/days-of-the-week', '#days-of-the-week'], ...['pill-and-segmented', 'swatch', 'days-of-the-week', 'fields-that-open', 'option-group-props', 'days-props'].map((id): [string, string] => [`?doc=components/selection#${id}`, `#${id}`])]), 120000);
});
