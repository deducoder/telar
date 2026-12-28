import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

const sizes: [string, { width: number; height: number; touch?: boolean }][] = [
	['a phone', { width: 390, height: 844, touch: true }],
	['a computer', { width: 1280, height: 800 }]
];

/** Where each part of an example is, from the box of the example: its container and each piece that holds a place. */
const places = (page: FixturePage, id: string, parts: string) =>
	page.raw.locator(`[data-demo="${id}"] [aria-busy]`).evaluate((box, parts) => {
		const { left, top } = box.getBoundingClientRect();
		return [box, ...box.querySelectorAll(parts)].map((one) => {
			const rect = one.getBoundingClientRect();
			return [rect.left - left, rect.top - top, rect.height].map(Math.round);
		});
	}, parts);

describe('the examples of Skeleton in the manual', () => {
	it.each(sizes)('keep the place of the rows of a list when the data arrives on %s', async (_, size) => {
		const page = await openManual('components/skeleton', size);
		try {
			const parts = '.t-row, .t-row>:first-child, .t-row>:nth-child(2), .t-row small';
			const loading = await places(page, 'in-a-list', parts);
			await page.raw.locator('[data-demo="in-a-list"]').getByRole('switch', { name: 'Cargando' }).click();
			await page.raw.locator('[data-demo="in-a-list"] .t-skel').first().waitFor({ state: 'detached' });
			expect(await places(page, 'in-a-list', parts)).toEqual(loading);
		} finally {
			await page.close();
		}
	}, 60000);

	it.each(sizes)('keep the place of a card with photo when the data arrives on %s', async (_, size) => {
		const page = await openManual('components/skeleton', size);
		try {
			const card = () => places(page, 'in-a-card', '.t-card, .t-card>:first-child');
			const loading = await card();
			await page.raw.locator('[data-demo="in-a-card"]').getByRole('switch', { name: 'Cargando' }).click();
			await page.raw.locator('[data-demo="in-a-card"] .t-skel').first().waitFor({ state: 'detached' });
			expect(await card()).toEqual(loading);
		} finally {
			await page.close();
		}
	}, 60000);

	it.each(sizes)('keep the place of each person when the data arrives on %s', async (_, size) => {
		const page = await openManual('components/skeleton', size);
		try {
			const people = () => places(page, 'in-people', ':scope>div, :scope>div>:first-child, :scope>div>:nth-child(2)');
			// A name is as wide as its words and its shape is not, and a bar of 12 goes in the middle of its line of 20: what stays is the middle of each
			const stay = async () => (await people()).map(([, top, height]) => top + height / 2);
			const loading = await stay();
			await page.raw.locator('[data-demo="in-people"]').getByRole('switch', { name: 'Cargando' }).click();
			await page.raw.locator('[data-demo="in-people"] .t-skel').first().waitFor({ state: 'detached' });
			expect(await stay()).toEqual(loading);
		} finally {
			await page.close();
		}
	}, 60000);

	it.each(sizes)('draws every shape with a size on %s', async (_, size) => {
		const page = await openManual('components/skeleton', size);
		try {
			await page.raw.locator('[data-demo="in-a-text"] .t-skel').first().waitFor();
			const unseen = await page.raw.locator('[data-demo] .t-skel, [data-state-table] .t-skel').evaluateAll((all) => all.filter((one) => !one.clientWidth || !one.clientHeight).length);
			expect(unseen).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it.each([...sizes, ['the narrowest phone', { width: 320, height: 800, touch: true }] as (typeof sizes)[number]])('keep the box of Try it as tall and its form in the middle, whatever is chosen, on %s', async (_, size) => {
		const page = await openManual('components/skeleton', size);
		try {
			const box = page.raw.locator('[data-try]');
			const pick = (name: string, value: string) => box.getByLabel(name, { exact: true }).selectOption({ label: value });
			const seen = () =>
				box.evaluate((one) => {
					const stage = one.querySelector('[data-stage]')!.getBoundingClientRect();
					const form = one.querySelector('.t-skel')!.getBoundingClientRect();
					const off = [form.left + form.width / 2 - stage.left - stage.width / 2, form.top + form.height / 2 - stage.top - stage.height / 2].map(Math.abs);
					return { stage: stage.height, middle: Math.max(...off) <= 1, inside: form.height <= stage.height - 48 };
				});
			const first = await seen();
			expect(first).toMatchObject({ middle: true, inside: true });
			for (const shape of ['Rectángulo', 'Línea', 'Píldora', 'Círculo']) {
				await pick('Forma', shape);
				for (const [name, values] of [['Ancho', ['60 %', '160', '48', 'El de su forma']], ['Alto', ['48', '160', 'El de su forma']]] as const) {
					for (const value of values) {
						if (!(await box.getByLabel(name, { exact: true }).locator('option', { hasText: value }).count())) continue;
						await pick(name, value);
						expect(await seen(), `${shape}, ${name} ${value}`).toEqual(first);
					}
				}
			}
		} finally {
			await page.close();
		}
	}, 60000);
});
