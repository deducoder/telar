import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

const TABLE = '[data-state-table]';
const FORMS = ['Tonal', 'Primaria', 'Secundaria', 'Sin fondo', 'Flotante', 'Quita algo'];
const STATES = { Reposo: '', Señalado: 'is-hover', Presionado: 'is-active', Foco: 'is-focus', Esperando: 'is-busy', Desactivado: ':disabled' };

describe('the page of IconButton in the manual', () => {
	it('shows each form in a column with its six states, each one with its name', async () => {
		const page = await openManual('components/icon-button', { width: 1280, height: 844 });
		try {
			await page.raw.locator(`${TABLE} .is-busy`).first().waitFor();
			expect((await page.raw.locator(`${TABLE} thead th`).allTextContents()).slice(1)).toEqual(FORMS);
			const rows = await page.raw.locator(`${TABLE} tbody tr`).evaluateAll((all) =>
				all.map((row) => ({
					name: row.querySelector('th')!.textContent,
					states: [...new Set([...row.querySelectorAll<HTMLButtonElement>('.t-iconbtn')].map((one) => (one.disabled ? ':disabled' : ([...one.classList].find((name) => name.startsWith('is-')) ?? ''))))],
					named: [...row.querySelectorAll('.t-iconbtn')].filter((one) => one.getAttribute('aria-label')).length
				}))
			);
			expect(rows).toEqual(Object.entries(STATES).map(([name, state]) => ({ name, states: [state], named: FORMS.length })));
		} finally {
			await page.close();
		}
	}, 60000);

	it.each([320, 390, 768, 1024])('puts the forms of a state in two lines of three in a window %i wide, within its box and with room for their rings', async (width) => {
		const page = await openManual('components/icon-button', { width, height: 700, touch: width < 1024 });
		try {
			const found = await page.raw.locator(`${TABLE} tbody tr`).evaluateAll((rows) => ({
				past: Math.max(...rows.flatMap((row) => [...row.querySelectorAll('.t-iconbtn')].map((one) => one.getBoundingClientRect().right))) - rows[0].closest('[data-stage]')!.getBoundingClientRect().right,
				lines: rows.map((row) => Object.values(Object.groupBy([...row.querySelectorAll('.t-iconbtn')], (one) => Math.round(one.getBoundingClientRect().top))).map((line) => line!.length)),
				// The ring of the focus goes 3.5 out of each one
				close: rows.flatMap((row) => {
					const all = [...row.querySelectorAll('.t-iconbtn')].map((one) => one.getBoundingClientRect());
					return all.flatMap((a, at) => all.slice(at + 1).filter((b) => a.right + 7 > b.left && b.right + 7 > a.left && a.bottom + 7 > b.top && b.bottom + 7 > a.top));
				}).length,
				page: document.documentElement.scrollWidth - innerWidth
			}));
			expect(found.past).toBeLessThan(0);
			expect(found.lines).toEqual(Array(6).fill([3, 3]));
			expect(found.close).toBe(0);
			expect(found.page).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('changes with its controls, and shows its name over the box of the example', async () => {
		const page = await openManual('components/icon-button', { width: 1280, height: 844 });
		try {
			const demo = page.raw.locator('[data-demo="try-icon-button"]');
			await demo.getByRole('combobox', { name: 'Forma' }).selectOption({ label: 'Primaria' });
			await demo.getByRole('switch', { name: 'Enlace' }).click();
			const link = demo.getByRole('link', { name: 'Compartir' });
			expect(await link.getAttribute('class')).toContain('t-iconbtn--primary');
			await expect.poll(() => demo.locator('pre').first().innerText()).toMatch(/variant="primary"\s+href="#compartir"/);
			await link.hover();
			await expect.poll(() => demo.locator('.t-tip').evaluate((tip) => getComputedStyle(tip).opacity)).toBe('1');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('a small piece alone in its example', () => {
	it.each([
		['icon-button', 'try-icon-button', '.t-iconbtn', 1280],
		['icon-button', 'try-icon-button', '.t-iconbtn', 390],
		['icon-button', 'while-it-waits', '.t-iconbtn', 1280],
		['icon-button', 'over-an-image', '.t-imgwrap', 1280],
		['tooltip', 'try-tooltip', '.t-btn', 1280],
		['tooltip', 'try-tooltip', '.t-btn', 390]
	])('is in the middle of its box: %s, %s %s at %i', async (name, id, piece, width) => {
		const page = await openManual(`components/${name}`, { width, height: 844 });
		try {
			const off = await page.raw.locator(`[data-demo="${id}"] [data-stage]`).evaluate((stage, piece) => {
				const [box, one] = [stage.getBoundingClientRect(), stage.querySelector(piece)!.getBoundingClientRect()];
				return [one.left + one.right - box.left - box.right, one.top + one.bottom - box.top - box.bottom].map((both) => Math.abs(both / 2));
			}, piece);
			expect(Math.max(...off)).toBeLessThanOrEqual(1);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the page of Tooltip in the manual', () => {
	it('names Tooltip in the title of its code, not the button inside it', async () => {
		const page = await openManual('components/tooltip', { width: 1280, height: 844 });
		try {
			await page.raw.locator('[data-demo="try-tooltip"]').getByText('Componente Tooltip', { exact: true }).waitFor();
		} finally {
			await page.close();
		}
	}, 60000);

	it.each([1280, 390])('shows the arrow at its control, with the text open and in each open state, at %i', async (width) => {
		const page = await openManual('components/tooltip', { width, height: 844 });
		/** Each text that is seen in `zone`: the arrow under its box, out of it by half a px, and over the button it is of. */
		const arrows = (zone: string) =>
			page.raw.locator(`${zone} .t-tip`).evaluateAll((tips) =>
				tips
					.filter((tip) => getComputedStyle(tip).visibility === 'visible')
					.map((tip) => {
						const [box, arrow, button] = [tip, tip.querySelector('.t-arrow')!, tip.parentElement!.querySelector('button')!].map((one) => one.getBoundingClientRect());
						const x = (arrow.left + arrow.right) / 2;
						return [Math.round((arrow.top + arrow.bottom - 2 * box.bottom) * 2) / 4, box.bottom <= button.top, x > button.left + button.width / 4 && x < button.right - button.width / 4, x > box.left + 8 && x < box.right - 8];
					})
			);
		try {
			const demo = '[data-demo="try-tooltip"]';
			await page.raw.locator(`${demo} .t-tipped button`).hover();
			await expect.poll(() => arrows(demo)).toEqual([[0.5, true, true, true]]);
			await page.raw.locator('[data-state-table] .t-tip.is-on').first().waitFor();
			expect(await arrows('[data-state-table]')).toEqual([
				[0.5, true, true, true],
				[0.5, true, true, true]
			]);
			await page.raw.locator('#try-it').locator('..').getByText('flecha').first().waitFor({ timeout: 5000 });
		} finally {
			await page.close();
		}
	}, 60000);

	it('changes with its controls, and explains also a button that is off', async () => {
		const page = await openManual('components/tooltip', { width: 1280, height: 844 });
		try {
			const demo = page.raw.locator('[data-demo="try-tooltip"]');
			await demo.getByRole('combobox', { name: 'Texto' }).selectOption({ label: 'Largo' });
			await demo.getByRole('switch', { name: 'Botón desactivado' }).click();
			const box = (await demo.getByRole('button', { name: 'Publicar' }).boundingBox())!;
			await page.raw.mouse.move(box.x + 20, box.y + 20);
			await page.raw.mouse.move(box.x + 22, box.y + 20);
			const tip = demo.locator('.t-tip');
			await expect.poll(() => tip.evaluate((one) => getComputedStyle(one).opacity)).toBe('1');
			expect(await tip.innerText()).toContain('todas las personas');
			expect(await tip.evaluate((one) => one.getBoundingClientRect().left >= 0 && one.getBoundingClientRect().right <= innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);
});
