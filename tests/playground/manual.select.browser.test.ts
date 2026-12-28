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

describe('what the page of Select says of its list', () => {
	it.each(sizes)('is what its Select does on %s, also with options of only a name', async (_, size) => {
		const page = await openManual('components/select', size);
		try {
			const words = (await page.raw.locator('main').innerText()).replace(/\s+/g, ' ');
			expect(words).toContain('En una computadora y en un teléfono sale la de Telar, también con opciones de solo nombre.');
			// Nothing else in the page gives a phone, or an option without icon, another list
			expect(words.split(/(?<=\.) /).filter((said) => /tel[ée]fono/i.test(said) && /salvo|la suya|solo si/i.test(said))).toEqual([]);

			const pick = page.raw.locator('[data-demo="in-a-row"] select').first();
			expect(await pick.locator('option svg, option small').count()).toBe(0);
			await (size.touch ? pick.tap() : pick.click());
			await expect.poll(() => pick.locator('option').first().evaluate((one: HTMLElement) => one.offsetHeight)).toBeGreaterThan(40);
			expect(await pick.evaluate((one) => getComputedStyle(one).appearance)).toBe('base-select');
		} finally {
			await page.close();
		}
	}, 60000);
});
