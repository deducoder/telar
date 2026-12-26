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
			const demo = page.raw.locator('[data-demo="figures"]');
			await demo.locator('.t-figs').waitFor();
			/** How many figures go in each line, the first value, the changes said, and whether something leaves the page. */
			const drawn = () =>
				demo.locator('.t-figs').evaluate((list) => {
					const lines = new Map<number, number>();
					for (const one of list.children) lines.set(Math.round(one.getBoundingClientRect().top), (lines.get(Math.round(one.getBoundingClientRect().top)) ?? 0) + 1);
					return { lines: [...lines.values()], first: list.querySelector('dd')!.textContent, changes: list.querySelectorAll('.t-figs-change').length, fits: document.documentElement.scrollWidth <= innerWidth };
				});
			expect(await drawn()).toEqual({ lines: [3], first: '1,204', changes: 0, fits: true });
			await demo.getByText('4', { exact: true }).click();
			expect(await drawn()).toEqual({ lines: [2, 2], first: '1,204', changes: 0, fits: true });
			await demo.getByLabel('Con cambio').click();
			expect(await drawn()).toEqual({ lines: [2, 2], first: '1,204', changes: 4, fits: true });
			await demo.getByLabel('Valores largos').click();
			expect(await drawn()).toMatchObject({ first: '$1,250,000.00', changes: 4, fits: true });
		} finally {
			await page.close();
		}
	}, 60000);
});
