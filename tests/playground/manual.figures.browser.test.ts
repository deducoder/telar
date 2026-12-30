import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

describe('the page of Figures in the manual', () => {
	it('says on the page to show up to four figures', async () => {
		const page = await openManual('components/figures', { width: 390, height: 844, touch: true });
		try {
			await page.raw.locator('main').getByText('Pon hasta cuatro. Con más, ninguna destaca y se lee mejor una lista.').waitFor({ timeout: 8000 });
		} finally {
			await page.close();
		}
	}, 60000);

	it('lets a person try the piece: how many figures, with long values and with their change', async () => {
		const page = await openManual('components/figures', { width: 390, height: 844, touch: true });
		try {
			const demo = page.raw.locator('[data-demo="try-figures"]');
			const stage = demo.locator('[data-stage]');
			await stage.locator('.t-figs').waitFor();
			/** How many figures go in each line, the first value, the changes said, and whether something leaves the page. */
			const drawn = () =>
				stage.locator('.t-figs').evaluate((list) => {
					const lines = new Map<number, number>();
					for (const one of list.children) lines.set(Math.round(one.getBoundingClientRect().top), (lines.get(Math.round(one.getBoundingClientRect().top)) ?? 0) + 1);
					return { lines: [...lines.values()], first: list.querySelector('dd')!.textContent, changes: list.querySelectorAll('.t-figs-change').length, fits: document.documentElement.scrollWidth <= innerWidth };
				});
			const turn = (name: string) => demo.getByRole('switch', { name }).click();
			expect(await drawn()).toEqual({ lines: [3], first: '1,204', changes: 0, fits: true });
			await demo.getByLabel('Cuántas cifras', { exact: true }).selectOption({ label: 'Cuatro' });
			await expect.poll(drawn).toEqual({ lines: [2, 2], first: '1,204', changes: 0, fits: true });
			await turn('Con cambio');
			await expect.poll(drawn).toEqual({ lines: [2, 2], first: '1,204', changes: 4, fits: true });
			await turn('Valores largos');
			await expect.poll(drawn).toMatchObject({ first: '$1,250,000.00', changes: 4, fits: true });
			await demo.getByRole('button', { name: 'Ver código' }).click();
			await expect.poll(() => demo.locator('pre').first().innerText()).toContain("value: '$1,250,000.00', change: '35 más que ayer'");
		} finally {
			await page.close();
		}
	}, 60000);
});
