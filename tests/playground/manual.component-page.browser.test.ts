import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

const sizes: [string, { width: number; height: number; touch?: boolean }][] = [
	['a phone', { width: 390, height: 844, touch: true }],
	['a computer', { width: 1440, height: 900 }]
];

describe('the examples of a component', () => {
	it.each(sizes)('take a whole row each, in the box of the one to try, with their code closed and their bar, on %s', async (_, size) => {
		const page = await openManual('components/select', size);
		try {
			const boxes = page.raw.locator('[data-demo]:not([data-try])');
			const wide = (await page.raw.locator('[data-try]').boundingBox())!.width;
			expect(await boxes.count()).toBe(5);
			const look = (selector: string) => page.raw.locator(`${selector} [data-stage]`).first().evaluate((one) => { const { boxShadow, borderRadius, margin } = getComputedStyle(one); return { boxShadow, borderRadius, margin: margin.split(' ')[0] }; });
			expect(await look('[data-demo]:not([data-try])')).toEqual(await look('[data-try]'));
			for (const box of await boxes.all()) {
				expect((await box.boundingBox())!.width).toBeCloseTo(wide, 0);
				expect(await box.locator('[data-code]').isVisible()).toBe(false);
				expect(await box.locator('[data-bar] button').evaluateAll((all) => all.map((one) => one.getAttribute('aria-label') ?? one.textContent!.trim()))).toEqual(['Ver código', 'Copiar código', 'Reiniciar ejemplo']);
			}
			// Its code is the Svelte to copy, and nothing else to choose
			await boxes.first().getByRole('button', { name: 'Ver código' }).click();
			await boxes.first().locator('[data-code] .ln').first().waitFor();
			expect(await boxes.first().locator('[role="tab"], [data-code] input').count()).toBe(0);
			// It is copied from the bar, always in sight: its code has no other button for the same
			for (const box of [boxes.first(), page.raw.locator('[data-try]')]) {
				if (!(await box.locator('[data-code]').isVisible())) await box.getByRole('button', { name: 'Ver código' }).click();
				await box.locator('[data-code] .ln').first().waitFor();
				expect(await box.getByRole('button', { name: 'Copiar código' }).count()).toBe(1);
				expect(await box.locator('[data-code] button').count()).toBe(0);
				expect((await box.locator('.t-codeblock-head').boundingBox())!.height).toBeLessThanOrEqual(45);
			}
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the states of a component', () => {
	it.each(sizes)('are all in one table, in a box whose bar only changes its mode, on %s', async (_, size) => {
		const page = await openManual('components/select', { ...size, theme: 'light' });
		try {
			const box = page.raw.locator('[data-state-table]');
			expect(await box.count()).toBe(1);
			const table = box.locator('table');
			expect(await table.locator('thead th').allTextContents()).toEqual(['Estado', 'Campo', 'Suelta']);
			expect(await table.locator('tbody th').allTextContents()).toEqual(['Reposo', 'Señalado', 'Presionado', 'Foco', 'Error', 'Revisando', 'Comprobado', 'Apagado']);
			expect(await box.locator('[data-bar] button').evaluateAll((all) => all.map((one) => one.getAttribute('aria-label')))).toEqual(['Cambiar el modo de los estados']);

			// Each one looks like its state, and none answers to a person
			const looks = (column: number) => table.locator(`tbody td:nth-child(${column}) select`).evaluateAll((all) => all.map((one) => { const { backgroundColor, boxShadow, borderColor, outline, opacity, color } = getComputedStyle(one); return JSON.stringify([backgroundColor, boxShadow, borderColor, outline, opacity, color]); }));
			// What is being checked looks as at rest: its text says it. The loose one has no place for what is checked or right, and says so
			for (const [column, drawn, different] of [[2, 8, 7], [3, 6, 6]]) {
				const seen = await looks(column);
				expect([seen.length, new Set(seen).size], `column ${column}`).toEqual([drawn, different]);
			}
			expect(await table.locator('tbody tr').evaluateAll((all) => all.filter((row) => row.textContent!.includes('No aplica')).map((row) => row.querySelector('th')!.textContent))).toEqual(['Revisando', 'Comprobado']);
			expect(await table.locator('select').evaluateAll((all) => all.every((one) => one.closest('[inert]')))).toBe(true);
			const fits = await table.locator('.t-select').evaluateAll((all) => all.every((one) => one.getBoundingClientRect().right <= one.closest('[data-stage]')!.getBoundingClientRect().right));
			expect(fits).toBe(true);

			const color = (selector: string) => page.raw.locator(selector).first().evaluate((one) => getComputedStyle(one).backgroundColor);
			const [light, frame] = [await color('[data-state-table] [data-stage]'), await color('main')];
			await box.locator('[data-bar] button').click();
			await expect.poll(() => color('[data-state-table] [data-stage]')).not.toBe(light);
			expect([await color('main'), await color('[data-try] [data-stage]')]).toEqual([frame, light]);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the end of the page of a component', () => {
	it('is its props, which one to use and its rules, as sections of the page', async () => {
		const page = await openManual('components/select', { width: 1440, height: 900 });
		try {
			const sections = await page.raw.locator('main h2').evaluateAll((all) => all.map((one) => one.id));
			expect(sections).toEqual(['try-it', 'examples', 'states', 'props', 'which-one', 'rules']);
			expect(await page.raw.locator('.t-toc a').allTextContents()).toEqual(expect.arrayContaining(['Props', 'Which one', 'Rules']));
			// Once, all in sight, with the events of the component after its props
			const api = page.raw.locator('[data-api]');
			expect(await api.count()).toBe(1);
			expect(await api.evaluate((one) => one.closest<HTMLElement>('[data-section]')?.dataset.section)).toBe('props');
			expect(await api.locator('table').count()).toBe(2);
			expect(await api.locator('td code').allTextContents()).toEqual(expect.arrayContaining(['options', 'compact', 'align', 'onchange']));
			expect(await page.raw.getByRole('heading', { name: /^Props/ }).count()).toBe(1);
			expect(await page.raw.locator('#select-events').getAttribute('aria-level')).toBe('3');
			expect(await page.raw.locator('[data-import]').count()).toBe(1);
		} finally {
			await page.close();
		}
	}, 60000);
});
