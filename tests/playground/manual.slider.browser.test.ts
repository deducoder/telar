import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

const sizes = [['the narrowest phone', 320], ['a phone', 390], ['a computer', 1280]] as const;
const open = (width: number) => openManual('components/slider', { width, height: 844, touch: width < 720 });
const box = (page: FixturePage, id: string) => page.raw.locator(`[data-demo="${id}"]`);
const pick = (page: FixturePage, name: string, value: string) => box(page, 'try-slider').getByLabel(name, { exact: true }).selectOption({ label: value });
const turn = (page: FixturePage, name: string) => box(page, 'try-slider').getByRole('switch', { name }).click();
const code = (page: FixturePage) => box(page, 'try-slider').locator('pre').first().innerText();
const read = (page: FixturePage, id: string) => box(page, id).locator('.t-slider-value').allInnerTexts();

describe('the page of Slider in the manual', () => {
	it('is tried with its controls, and its code says what is chosen', async () => {
		const page = await open(1280);
		try {
			const slider = box(page, 'try-slider').getByRole('slider');
			await slider.press('ArrowRight');
			expect(await read(page, 'try-slider')).toEqual(['25 km']);
			await pick(page, 'Cómo salta', 'Una lista');
			await pick(page, 'Tamaño', 'Chico, 16');
			await turn(page, 'Marcas');
			await turn(page, 'Botones');
			await expect.poll(() => code(page)).toMatch(/const values = \[[^\]]*25,/);
			const said = await code(page);
			for (const one of ['size="small"', 'marks', 'buttons', 'valueText={(km) => `${km} km`}', 'bind:value']) expect(said).toContain(one);
			expect(said).not.toMatch(/range|step=|max=|min=|\{#if/);
			expect(await box(page, 'try-slider').locator('[data-stage] .t-slider-draw > .t-slider-mark').count()).toBe(5);
		} finally {
			await page.close();
		}
	}, 60000);

	it('is tried as a range, where what only one circle has does not apply', async () => {
		const page = await open(1280);
		try {
			await pick(page, 'Círculos', 'Dos, un rango');
			expect(await read(page, 'try-slider')).toEqual(['10 km a 30 km']);
			for (const name of ['Color desde un punto', 'Botones']) expect(await box(page, 'try-slider').getByRole('switch', { name }).isDisabled()).toBe(true);
			await turn(page, 'Distancia mínima');
			await expect.poll(() => code(page)).toMatch(/<Slider\s+\d*\s*range/);
			const said = await code(page);
			for (const one of ['startLabel="Desde"', 'endLabel="Hasta"', 'minGap={5}', 'bind:start', 'bind:end']) expect(said).toContain(one);
			expect(said).not.toMatch(/bind:value|let value/);
		} finally {
			await page.close();
		}
	}, 60000);

	it.each(sizes)('keeps its box as tall whatever is chosen, with the piece whole in it, on %s', async (_, width) => {
		const page = await open(width);
		try {
			const seen = () =>
				box(page, 'try-slider').evaluate((one) => {
					const stage = one.querySelector('[data-stage]')!.getBoundingClientRect();
					const drawn = one.querySelector('[data-stage] .t-slider')!.getBoundingClientRect();
					return { height: stage.height, inside: drawn.left >= stage.left && drawn.right <= stage.right && drawn.top >= stage.top && drawn.bottom <= stage.bottom };
				});
			await box(page, 'try-slider').locator('.t-slider').waitFor();
			const first = await seen();
			expect(first.inside).toBe(true);
			for (const name of ['Marcas', 'Botones', 'Textos en los extremos', 'Error']) await turn(page, name);
			for (const [name, value] of [['Cómo salta', 'Libre'], ['Dónde va el valor', 'Sobre el círculo'], ['Cómo se lee', 'Pesos'], ['Tamaño', 'Chico, 16'], ['Círculos', 'Dos, un rango']]) {
				await pick(page, name, value);
				await page.settled();
				expect(await seen(), `${name}: ${value}`).toEqual(first);
			}
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
		} finally {
			await page.close();
		}
	}, 60000);

	it('filters its list with the two ends, and saves once when it is let go', async () => {
		const page = await open(390);
		try {
			const rows = () => box(page, 'filter-by-price').locator('.t-row > span').evaluateAll((all) => all.map((one) => one.firstChild!.textContent));
			expect(await rows()).toEqual(['Elemento dos', 'Elemento tres']);
			await box(page, 'filter-by-price').getByRole('slider', { name: 'Hasta' }).press('End');
			expect(await rows()).toEqual(['Elemento dos', 'Elemento tres', 'Elemento cuatro']);
			const saves = box(page, 'little-by-little');
			await saves.getByRole('button', { name: 'Más' }).click();
			await saves.getByText('Guardado: 60 min').waitFor();
		} finally {
			await page.close();
		}
	}, 60000);

	it('gives the names of a list to who reads and its values to the product', async () => {
		const page = await open(390);
		try {
			expect(await read(page, 'a-list-with-names')).toEqual(['30 min', 'Normal']);
			await box(page, 'a-list-with-names').getByRole('slider', { name: 'Aviso antes' }).press('End');
			expect(await read(page, 'a-list-with-names')).toEqual(['1 día', 'Normal']);
		} finally {
			await page.close();
		}
	}, 60000);
});
