import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

const sizes = [['the narrowest phone', 320], ['a phone', 390], ['a computer', 1280]] as const;
const open = (width: number) => openManual('components/chip', { width, height: 844, touch: width < 720 });
const box = (page: FixturePage, id: string) => page.raw.locator(`[data-demo="${id}"]`);
const pick = (page: FixturePage, id: string, name: string, value: string) => box(page, id).getByLabel(name, { exact: true }).selectOption({ label: value });
const code = (page: FixturePage, id: string) => box(page, id).locator('pre').first().innerText();

describe('the page of Chip in the manual', () => {
	it('is tried as a filter with its controls, and its code says what is chosen', async () => {
		const page = await open(1280);
		try {
			const demo = box(page, 'try-chip');
			const chip = demo.locator('[data-stage] .t-chip');
			await chip.click();
			expect(await chip.getAttribute('aria-pressed')).toBe('true');
			await pick(page, 'try-chip', 'Al inicio', 'Un Avatar');
			await pick(page, 'try-chip', 'Tamaño', 'Chico, 32');
			await demo.getByRole('switch', { name: 'Con cuántos hay' }).click();
			expect(await chip.innerText()).toMatch(/Ana Ruiz\s*12$/);
			await expect.poll(() => code(page, 'try-chip')).toContain('<Avatar name="Ana Ruiz" decorative />');
			expect(await code(page, 'try-chip')).toMatch(/label="Ana Ruiz"\s+\d*\s*size="small"\s+\d*\s*count=\{12\}/);
			expect(await code(page, 'try-chip')).not.toMatch(/begins|kind|\{#if|there/);
		} finally {
			await page.close();
		}
	}, 60000);

	it('names Chip or ChipGroup in the title of each code, not what is inside', async () => {
		const page = await open(1280);
		try {
			await pick(page, 'try-chip', 'Al inicio', 'Un Avatar');
			await box(page, 'try-chip').getByText('Componente Chip', { exact: true }).waitFor();
			await pick(page, 'try-chip', 'Para qué', 'Se quita');
			await expect.poll(() => code(page, 'try-chip')).toContain('Volver a ponerlo');
			expect(await box(page, 'try-chip').getByText('Componente Chip', { exact: true }).count()).toBe(1);
			await box(page, 'try-chip-group').getByText('Componente ChipGroup', { exact: true }).waitFor();
		} finally {
			await page.close();
		}
	}, 60000);

	it('is tried as one that is removed, which comes back, and what only a filter has does not apply', async () => {
		const page = await open(1280);
		try {
			const demo = box(page, 'try-chip');
			await pick(page, 'try-chip', 'Para qué', 'Se quita');
			for (const name of ['Encendido', 'Con cuántos hay']) expect(await demo.getByRole('switch', { name }).isDisabled()).toBe(true);
			await expect.poll(() => code(page, 'try-chip')).toContain('removeLabel="Quitar Diseño"');
			await demo.getByRole('button', { name: 'Quitar Diseño' }).click();
			await demo.getByRole('button', { name: 'Volver a ponerlo' }).click();
			await demo.getByRole('button', { name: 'Quitar Diseño' }).waitFor();
		} finally {
			await page.close();
		}
	}, 60000);

	it('removes them from the group one by one, puts them back, and filters in one line', async () => {
		const page = await open(390);
		try {
			const demo = box(page, 'try-chip-group');
			const chips = demo.locator('.t-chip');
			for (let left = await chips.count(); left; left--) {
				await demo.locator('.t-chip-x').first().click();
				await expect.poll(() => chips.count()).toBe(left - 1);
			}
			await demo.getByRole('button', { name: 'Volver a ponerlos' }).click();
			expect(await chips.count()).toBe(5);
			await pick(page, 'try-chip-group', 'Para qué', 'Filtran');
			await demo.getByRole('switch', { name: 'En una línea' }).click();
			const row = demo.getByRole('group', { name: 'Filtrar' });
			expect(await row.evaluate((one) => one.scrollWidth > one.clientWidth)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it('filters its list at the touch, with what each one says there is', async () => {
		const page = await open(390);
		try {
			const demo = box(page, 'filter-a-list');
			const rows = () => demo.locator('.t-row small').allInnerTexts();
			expect(await rows()).toEqual(['Activos', 'Activos']);
			await demo.getByRole('button', { name: 'Agotados' }).click();
			expect(await rows()).toEqual(['Activos', 'Activos', 'Agotados']);
			await demo.getByRole('button', { name: 'Activos' }).click();
			await demo.getByRole('button', { name: 'Agotados' }).click();
			expect(await rows()).toHaveLength(4);
			expect(await demo.locator('.t-chip-count').allInnerTexts()).toEqual(['2', '1', '1']);
		} finally {
			await page.close();
		}
	}, 60000);

	it.each(sizes)('keeps the box of each one as tall, with the piece whole and in its middle, whatever is chosen, on %s', async (_, width) => {
		const page = await open(width);
		try {
			const seen = (id: string, piece: string) =>
				box(page, id).evaluate((one, piece) => {
					const stage = one.querySelector('[data-stage]')!.getBoundingClientRect();
					const drawn = one.querySelector(`[data-stage] ${piece}`)!.getBoundingClientRect();
					const off = [drawn.left + drawn.width / 2 - stage.left - stage.width / 2, drawn.top + drawn.height / 2 - stage.top - stage.height / 2];
					return { height: stage.height, middle: off.every((by) => Math.abs(by) <= 1), inside: drawn.left >= stage.left && drawn.right <= stage.right && drawn.top >= stage.top && drawn.bottom <= stage.bottom };
				}, piece);
			await box(page, 'try-chip').locator('.t-chip').waitFor();
			const first = await seen('try-chip', '.t-chip');
			expect(first).toMatchObject({ middle: true, inside: true });
			for (const kind of ['Filtra', 'Se quita'])
				for (const begins of ['Nada', 'Un símbolo', 'Un Avatar'])
					for (const size of ['Normal, 40', 'Chico, 32']) {
						for (const [name, value] of [['Para qué', kind], ['Al inicio', begins], ['Tamaño', size]]) await pick(page, 'try-chip', name, value);
						// The value of a control changes with a fade, and picking them this fast piles them up
						await page.settled();
						expect(await seen('try-chip', '.t-chip'), `${kind}, ${begins}, ${size}`).toEqual(first);
					}
			const group = await seen('try-chip-group', '.t-chips');
			expect(group).toMatchObject({ middle: true, inside: true });
			for (const kind of ['Se quitan', 'Filtran']) {
				await pick(page, 'try-chip-group', 'Para qué', kind);
				expect(await seen('try-chip-group', '.t-chips'), kind).toEqual(group);
				await box(page, 'try-chip-group').getByRole('switch').click();
				expect(await seen('try-chip-group', '.t-chips'), `${kind}, in one line`).toEqual(group);
				await box(page, 'try-chip-group').getByRole('switch').click();
			}
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it.each(sizes)('puts the three forms of each state side by side, apart and inside the table, on %s', async (_, width) => {
		const page = await open(width);
		try {
			await page.raw.locator('[data-state-table] .t-chip').first().waitFor();
			const found = await page.raw.locator('[data-state-table]').evaluate((table) => {
				const edge = table.querySelector('[data-stage]')!.getBoundingClientRect().right;
				return [...table.querySelectorAll('tbody tr')].map((row) => {
					const all = [...row.querySelectorAll('.t-chip')].map((one) => one.getBoundingClientRect());
					return { count: all.length, level: new Set(all.map((one) => Math.round(one.top))).size, apart: all.every((one, at) => !at || one.left >= all[at - 1].right + 8), inside: all.at(-1)!.right <= edge - 8 };
				});
			});
			expect(found).toEqual(Array(5).fill({ count: 3, level: 1, apart: true, inside: true }));
		} finally {
			await page.close();
		}
	}, 60000);
});
