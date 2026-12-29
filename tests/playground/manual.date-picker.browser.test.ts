import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { addressesLead } from './addresses';

afterAll(closeHarness);

describe('the page of DatePicker in the manual', () => {
	it('lets a person choose a day of another year on a computer, with the whole calendar in sight', async () => {
		const page = await openManual('components/date-picker', { width: 1280, height: 800 });
		try {
			const demo = page.raw.locator('[data-demo="try-date-picker"]');
			await demo.locator('button.t-date').first().click();
			const calendar = demo.locator('.t-cal');
			await page.raw.waitForFunction(() => document.activeElement!.matches('[data-day]'));
			// As a person, who touches what is already still
			const still = () => page.raw.waitForFunction(() => document.querySelector('.t-cal')!.parentElement!.getAnimations({ subtree: true }).length === 0);
			await still();
			await calendar.locator('.t-cal-title').click();
			await calendar.locator('.t-cal-choices button', { hasText: '2031' }).waitFor();
			await still();
			await calendar.locator('.t-cal-choices button', { hasText: '2031' }).click();
			await calendar.locator('.t-cal-choices button', { hasText: 'Mayo' }).waitFor();
			await still();
			await calendar.locator('.t-cal-choices button', { hasText: 'Mayo' }).click();
			await calendar.locator('[data-day="2031-05-05"]').waitFor();
			await still();
			// Nothing of the page cuts or covers it
			const seen = await calendar.evaluate((node) => {
				const box = node.getBoundingClientRect();
				return [[box.left + 20, box.top + 4], [box.right - 20, box.top + 4], [box.left + 20, box.bottom - 4], [box.right - 20, box.bottom - 4]].map(([x, y]) => node.contains(document.elementFromPoint(x, y)));
			});
			expect(seen).toEqual([true, true, true, true]);
			await calendar.locator('[data-day="2031-05-05"]').click();
			expect((await demo.locator('button.t-date').first().textContent())!.trim()).toBe('5 de mayo de 2031');
		} finally {
			await page.close();
		}
	}, 60000);

	it('sends in its form the day with its year first, and says what is missing without one', async () => {
		const page = await openManual('components/date-picker', { width: 390, height: 844, touch: true });
		try {
			const form = page.raw.locator('[data-demo="in-a-form"]');
			await form.getByRole('button', { name: 'Guardar' }).tap();
			await form.getByText('Elige el día en que empiezas.').waitFor();
			await form.locator('input[type="date"]').fill('2031-05-05');
			await form.getByRole('button', { name: 'Guardar' }).tap();
			await form.getByText('Lo que recibe el producto: 2031-05-05').waitFor();
		} finally {
			await page.close();
		}
	}, 60000);

	it('shows the field of the device on a phone', async () => {
		const page = await openManual('components/date-picker', { width: 390, height: 844, touch: true });
		try {
			const demo = page.raw.locator('[data-demo="try-date-picker"]');
			await demo.locator('input[type="date"]').first().fill('2031-05-05');
			expect(await demo.locator('input[type="date"]').inputValue()).toBe('2031-05-05');
			expect(await demo.locator('button.t-date').count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it.each([{ width: 1280, height: 900 }, { width: 390, height: 844, touch: true }])('draws the focus in its table of states at $width', async (size) => {
		const page = await openManual('components/date-picker', size);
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
		addressesLead('components/date-picker', {
			sections: { 'date-picker': 'try-it', 'another-year': 'another-year', limits: 'limits', 'error-and-optional': 'states', 'date-picker-props': 'props', 'which-one': 'which-one', rules: 'rules' },
			demos: { 'date-picker': 'try-it', 'another-year': '', limits: '', 'error-and-optional': 'states' }
		}), 120000);
});
