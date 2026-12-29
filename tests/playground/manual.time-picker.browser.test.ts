import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { addressesLead } from './addresses';
import { chosen, hour, middle } from '../browser/columns';

afterAll(closeHarness);

describe('the page of TimePicker in the manual', () => {
	it('lets a person choose a time with the columns and by typing it on a computer, with the whole panel in sight', async () => {
		const page = await openManual('components/time-picker', { width: 1280, height: 800 });
		try {
			const demo = page.raw.locator('[data-demo="try-time-picker"]');
			const field = demo.locator('input[role="combobox"]');
			await field.click();
			await page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap:not(.is-closed) > .t-times')?.parentElement!.getAnimations().length === 0);
			// Nothing of the page cuts or covers it
			const seen = await demo.locator('.t-times').evaluate((node) => {
				const box = node.getBoundingClientRect();
				return [[box.left + 20, box.top + 4], [box.right - 20, box.top + 4], [box.left + 20, box.bottom - 4], [box.right - 20, box.bottom - 4]].map(([x, y]) => node.contains(document.elementFromPoint(x, y)));
			});
			expect(seen).toEqual([true, true, true, true]);
			const next = await middle(page, hour, 1);
			await page.raw.mouse.click(next.x, next.y);
			expect(await chosen(page)).toBe('11:00');
			expect(await field.inputValue()).toBe('11:00');
			await field.fill('5:20 pm');
			await page.raw.keyboard.press('Enter');
			expect(await field.inputValue()).toBe('17:20');
		} finally {
			await page.close();
		}
	}, 60000);

	it('sends in its form the time in one format, and says what is missing without one', async () => {
		const page = await openManual('components/time-picker', { width: 1280, height: 800 });
		try {
			const form = page.raw.locator('[data-demo="in-a-form"]');
			await form.getByRole('button', { name: 'Guardar' }).click();
			await form.getByText('Elige la hora en que empiezas.').waitFor();
			await form.locator('input[role="combobox"]').fill('5:20 pm');
			await form.getByRole('button', { name: 'Guardar' }).click();
			await form.getByText('Lo que recibe el producto: 17:20').waitFor();
		} finally {
			await page.close();
		}
	}, 60000);

	it('shows the field of the device on a phone', async () => {
		const page = await openManual('components/time-picker', { width: 390, height: 844, touch: true });
		try {
			const demo = page.raw.locator('[data-demo="try-time-picker"]');
			await demo.locator('input[type="time"]').first().fill('17:20');
			expect(await demo.locator('input[type="time"]').inputValue()).toBe('17:20');
			expect(await demo.locator('input[role="combobox"]').count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it.each([{ width: 1280, height: 900 }, { width: 390, height: 844, touch: true }])('draws the focus in its table of states at $width', async (size) => {
		const page = await openManual('components/time-picker', size);
		try {
			const edges = (row: string) =>
				page.raw.locator('[data-state-table] tbody tr', { hasText: row }).evaluate((one) => [...one.querySelectorAll('.t-input:not(.t-picker-native)')].map((field) => getComputedStyle(field).borderTopColor));
			await expect.poll(async () => (await edges('Foco')).length).toBe(2);
			const accent = await page.raw.locator('[data-state-table] td').first().evaluate((cell) => {
				const probe = cell.appendChild(document.createElement('i'));
				probe.style.color = 'var(--accent)';
				const { color } = getComputedStyle(probe);
				probe.remove();
				return color;
			});
			await expect.poll(() => edges('Foco')).toEqual([accent, accent]);
			expect(await edges('Reposo')).not.toContain(accent);
		} finally {
			await page.close();
		}
	}, 60000);

	it('takes each address it had to its topic', () =>
		addressesLead('components/time-picker', {
			sections: { 'time-picker': 'try-it', 'typed-and-12-hours': 'typed-and-12-hours', 'step-and-limits': 'step-and-limits', 'error-and-optional': 'states', 'time-picker-props': 'props', 'which-one': 'which-one', rules: 'rules' },
			demos: { 'time-picker': 'try-it', 'typed-and-12-hours': '', 'step-and-limits': '', 'error-and-optional': 'states' }
		}), 120000);
});
