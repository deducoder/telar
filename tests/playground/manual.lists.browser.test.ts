import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';
import { codeIn, demoOf, flip, leads, pick } from './tried';

afterAll(closeHarness);

const TRY = 'try-list';
/** Its code, without the numbers of its lines. */
const code = async (page: FixturePage) => (await codeIn(page, TRY)).replace(/^\d+/gm, '');
const open = (width = 1280) => openManual('components/lists', { width, height: 900, touch: width < 720 });

describe('the page of List in the manual', () => {
	it('is tried with its controls, and its code says what is chosen', async () => {
		const page = await open();
		try {
			const stage = demoOf(page, TRY).locator('[data-stage]');
			expect(await stage.locator('li > a.t-dl-row').count()).toBe(3);
			await flip(page, TRY, 'Con detalle');
			await flip(page, TRY, 'Con título');
			await flip(page, TRY, 'Sin fondo');
			await flip(page, TRY, 'Una desactivada');
			await pick(page, TRY, 'Al inicio', 'Avatar');
			await expect.poll(() => code(page)).toMatch(/<List title="Mi espacio" plain>\n {2}<ListItem label="Ana Ruiz" detail="Diseño" href="#ana">\n {4}\{#snippet start\(\)\}<Avatar name="Ana Ruiz" decorative \/>/);
			expect(await code(page)).toMatch(/label="Luis Mora"[^>]* disabled>/);
			expect(await code(page)).not.toMatch(/#if|props|undefined|\$state|Switch|PERSON/);
			expect(await stage.locator('.t-list-title').textContent()).toBe('Mi espacio');
			expect(await stage.locator('.t-group').count()).toBe(0);
			expect(await stage.locator('li > .t-dl-row.is-off .t-list-text > span').allTextContents()).toEqual(['Luis Mora']);
			await pick(page, TRY, 'La fila', 'Enciende algo');
			await expect.poll(() => stage.getByRole('switch').count()).toBe(3);
			await pick(page, TRY, 'La fila', 'Dice un dato');
			await expect.poll(() => stage.locator('li > div.t-dl-row > .t-list-value').count()).toBe(3);
			// What does not apply to rows that only say something is off
			for (const name of ['Con detalle', 'Una desactivada']) expect(await demoOf(page, TRY).locator('.t-line', { hasText: name }).getByRole('switch').isDisabled(), name).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it.each([320, 390, 1280])('keeps its box as tall whatever is chosen, with the list whole in it, at %i', async (width) => {
		const page = await open(width);
		try {
			const seen = () =>
				demoOf(page, TRY).evaluate((one) => {
					const stage = one.querySelector('[data-stage]')!.getBoundingClientRect();
					const drawn = one.querySelector('[data-stage] .t-list')!.getBoundingClientRect();
					return { height: stage.height, inside: drawn.left >= stage.left && drawn.right <= stage.right && drawn.top >= stage.top && drawn.bottom <= stage.bottom };
				});
			await demoOf(page, TRY).locator('.t-list').waitFor();
			const first = await seen();
			expect(first.inside).toBe(true);
			for (const name of ['Con detalle', 'Con título']) await flip(page, TRY, name);
			for (const [name, value] of [['Al inicio', 'Símbolo'], ['Al inicio', 'Avatar'], ['La fila', 'Enciende algo'], ['La fila', 'Dice un dato']]) {
				await pick(page, TRY, name, value);
				await page.settled();
				expect(await seen(), `${name}: ${value}`).toEqual(first);
			}
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
		} finally {
			await page.close();
		}
	}, 90000);

	it('says once, under its name, what could not be saved, and takes a person out with the button of the row', async () => {
		const page = await open(390);
		try {
			const row = demoOf(page, 'what-applies-at-once').locator('li', { hasText: 'Resumen' });
			for (const [option, says] of [['Cada día', 'No se guardó. Elige otra vez.'], ['Nunca', '']]) {
				await row.getByRole('combobox').selectOption({ label: option });
				await expect.poll(() => row.getByRole('status').innerText()).toBe(says);
			}
			const team = demoOf(page, 'take-one-out');
			await team.getByRole('button', { name: 'Quitar a Luis Mora' }).click();
			await expect.poll(() => team.locator('li .t-list-text').allInnerTexts()).toEqual(['Ana Ruiz', 'Sara León']);
			// The keyboard goes on from the next one, from the one before it when it was the last, and then from what brings them back
			const focused = () => page.raw.evaluate(() => document.activeElement!.getAttribute('aria-label') ?? document.activeElement!.textContent!.trim());
			for (const next of ['Quitar a Sara León', 'Quitar a Ana Ruiz', 'Volver a ponerlos', 'Quitar a Ana Ruiz']) {
				await expect.poll(focused).toBe(next);
				await page.raw.keyboard.press('Enter');
			}
		} finally {
			await page.close();
		}
	}, 60000);

	it.each([390, 1280])('writes the rows of a list in a card where the title of the card is, at %i', async (width) => {
		const page = await open(width);
		try {
			const lefts = await demoOf(page, 'in-a-card').locator('.t-card').evaluate((card) => [...card.querySelectorAll('h3,h4,.t-list-text')].map((one) => { const range = document.createRange(); range.selectNodeContents(one); return Math.round(range.getBoundingClientRect().left); }));
			expect(lefts).toHaveLength(4);
			expect(new Set(lefts).size).toBe(1);
		} finally {
			await page.close();
		}
	}, 60000);

	it('keeps the address its states had', async () => {
		await leads('lists', [['?doc=components/lists#link-row-states', '#states'], ['?doc=components/lists#demo-link-row-states', '#states'], ['?doc=components/lists#row', '#row'], ['?doc=components/lists#sortable', '#sortable']]);
	}, 60000);
});
