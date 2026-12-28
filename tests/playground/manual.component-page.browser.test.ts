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
		} finally {
			await page.close();
		}
	}, 60000);
});
