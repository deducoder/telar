import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const options = [{ value: 'cash', label: 'Efectivo' }, { value: 'terminal', label: 'Terminal', disabled: true, detail: 'No disponible hoy' }, { value: 'card', label: 'Tarjeta' }, { value: 'transfer', label: 'Transferencia' }];
async function open(given: object, act: (page: FixturePage) => Promise<void>) {
	const page = await openFixture('SelectFixture', { width: 1280, props: { given: JSON.stringify({ options, value: 'cash', ...given }) } });
	try {
		await page.raw.focus('#pick');
		await act(page);
	} finally {
		await page.close();
	}
}
const isOpen = (page: FixturePage) => page.raw.evaluate(() => document.querySelector('#pick')!.matches(':open'));
const at = (page: FixturePage) => page.raw.evaluate(() => (document.activeElement as HTMLOptionElement).value);
const value = (page: FixturePage) => page.raw.textContent('#value');

describe.each([['the field', false], ['the loose form', true]])('Select with the keyboard: %s', (_, compact) => {
	it('opens, goes past the option that is off, chooses and closes, with the focus back in it', async () => {
		await open({ compact }, async (page) => {
			await page.raw.keyboard.press('Space');
			await expect.poll(() => isOpen(page)).toBe(true);
			await expect.poll(() => at(page)).toBe('cash');
			await page.raw.keyboard.press('ArrowDown');
			await expect.poll(() => at(page)).toBe('card');
			// The current one is marked with the gray of what is pointed at, never in blue
			const colors = await page.raw.evaluate(() => {
				const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
				probe.style.backgroundColor = 'color-mix(in srgb,var(--text) 6%,transparent)';
				const both = [document.activeElement!, probe].map((one) => getComputedStyle(one).backgroundColor);
				probe.remove();
				return both;
			});
			expect(colors[0]).toBe(colors[1]);
			expect(await value(page)).toBe('"cash"');
			await page.raw.keyboard.press('Enter');
			await expect.poll(() => value(page)).toBe('"card"');
			await expect.poll(() => isOpen(page)).toBe(false);
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('pick');
		});
	});

	it('closes with Escape and leaves what was chosen', async () => {
		await open({ compact }, async (page) => {
			await page.raw.keyboard.press('Space');
			await expect.poll(() => isOpen(page)).toBe(true);
			await page.raw.keyboard.press('ArrowDown');
			await page.raw.keyboard.press('Escape');
			await expect.poll(() => isOpen(page)).toBe(false);
			expect([await value(page), await page.raw.evaluate(() => document.activeElement!.id)]).toEqual(['"cash"', 'pick']);
		});
	});

	it('is a list with its name and its value for a screen reader, which hears neither the drawing of the change nor the icons', async () => {
		await open({ compact, icon: 'M0 0h1' }, async (page) => {
			const heard = () => page.raw.locator('.t-select').ariaSnapshot();
			expect(await heard()).toMatch(/^- combobox "Forma de pago"/);
			expect(await heard()).toMatch(/Efectivo/);
			await page.raw.selectOption('#pick', 'card');
			await expect.poll(async () => /Efectivo" \[selected\]/.test(await heard())).toBe(false);
			expect(await heard()).toMatch(/Tarjeta/);
			expect(await page.raw.getByRole('combobox', { name: 'Forma de pago' }).evaluate((one) => (one as HTMLSelectElement).selectedOptions[0].label.trim())).toBe('Tarjeta');
			expect((await heard()).match(/combobox/g)).toHaveLength(1);
		});
	});
});
