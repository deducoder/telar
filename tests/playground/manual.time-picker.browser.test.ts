import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { chosen, hour, middle } from '../browser/columns';

afterAll(closeHarness);

describe('the page of TimePicker in the manual', () => {
	it('lets a person choose a time with the columns and by typing it on a computer, with the whole panel in sight', async () => {
		const page = await openManual('components/time-picker', { width: 1280, height: 800 });
		try {
			const demo = page.raw.locator('[data-demo="time-picker"]');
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
			expect(await chosen(page)).toBe('11:30');
			expect(await field.inputValue()).toBe('11:30');
			await demo.getByText('Lo que recibe el producto: 11:30').waitFor();
			await field.fill('5:20 pm');
			await page.raw.keyboard.press('Enter');
			await demo.getByText('Lo que recibe el producto: 17:20').waitFor();
		} finally {
			await page.close();
		}
	}, 60000);

	it('shows the field of the device on a phone', async () => {
		const page = await openManual('components/time-picker', { width: 390, height: 844, touch: true });
		try {
			const demo = page.raw.locator('[data-demo="time-picker"]');
			await demo.locator('input[type="time"]').first().fill('17:20');
			await demo.getByText('17:20').waitFor();
			expect(await demo.locator('input[role="combobox"]').count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);
});
