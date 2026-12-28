import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

const sizes: [string, { width: number; height: number; touch?: boolean }][] = [
	['a phone', { width: 390, height: 844, touch: true }],
	['a computer', { width: 1280, height: 800 }]
];

describe('the page of Select in the manual', () => {
	const demo = (page: FixturePage, id: string) => page.raw.locator(`[data-demo="${id}"]`);

	it('says what is missing in its form, and what it sent', async () => {
		const page = await openManual('components/select', sizes[1][1]);
		try {
			const form = demo(page, 'in-a-form');
			await form.getByRole('button', { name: 'Guardar' }).click();
			await form.getByText('Elige cada cuándo.').waitFor();
			await form.locator('select').selectOption({ label: 'Cada semana' });
			await form.getByRole('button', { name: 'Guardar' }).click();
			await form.getByText('Se envió: Cada semana').waitFor();
		} finally {
			await page.close();
		}
	}, 60000);

	it.each(sizes)('keeps every example inside its box on %s', async (_, size) => {
		const page = await openManual('components/select', size);
		try {
			const out = await page.raw.locator('[data-demo] .t-select').evaluateAll((all) => all.filter((one) => {
				const [piece, box] = [one.getBoundingClientRect(), one.closest('[data-demo]')!.getBoundingClientRect()];
				return piece.left < box.left || piece.right > box.right;
			}).length);
			expect(out).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);
});
