import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

describe('small Stepper from 0 in a line', () => {
	it('sits at the right of the line with less disabled at 0, in light and dark', async () => {
		for (const theme of behaviorThemes) {
			const page = await openFixture('ExtraFixture', { theme });
			try {
				const line = await page.rect('.t-line');
				const stepper = await page.rect('.t-stepper');
				expect(stepper.right, theme).toBeGreaterThan(line.right - 12);
				expect(await page.raw.locator('.t-stepper button').first().isDisabled(), theme).toBe(true);
				expect(await page.raw.locator('.t-stepper button').last().isDisabled(), theme).toBe(false);
			} finally {
				await page.close();
			}
		}
	});

	it('counts up to the max, turns off more there and goes back to 0 without removing the line', async () => {
		const page = await openFixture('ExtraFixture', { touch: true });
		try {
			const [less, more] = [page.raw.locator('.t-stepper button').first(), page.raw.locator('.t-stepper button').last()];
			await more.tap();
			await more.tap();
			expect(await page.raw.locator('#value').textContent()).toBe('2');
			expect(await more.isDisabled()).toBe(true);
			expect(await page.raw.locator('.t-vh[aria-live="polite"]').textContent()).toBe('Max 2');
			await less.tap();
			await less.tap();
			expect(await page.raw.locator('#value').textContent()).toBe('0');
			expect(await less.isDisabled()).toBe(true);
			expect(await page.raw.locator('.t-line').count()).toBe(1);
		} finally {
			await page.close();
		}
	});
});

describe('a field Stepper with a name in a form', () => {
	it('sends the number that was typed when Enter submits the form', async () => {
		const page = await openFixture('StepperFormFixture');
		try {
			const input = page.raw.locator('.t-stepper input[type="text"]');
			await input.fill('7');
			await input.press('Enter');
			await page.raw.waitForFunction(() => document.querySelector('#times')!.textContent === '1');
			expect(await page.raw.locator('#sent').textContent()).toBe('7');
			expect(await input.inputValue()).toBe('7');
		} finally {
			await page.close();
		}
	});

	it('does not send the form when Enter is pressed on a number out of its range, and marks the field', async () => {
		const page = await openFixture('StepperFormFixture');
		try {
			const input = page.raw.locator('.t-stepper input[type="text"]');
			await input.fill('40');
			await input.press('Enter');
			await page.raw.waitForSelector('.t-stepper.is-error');
			expect(await page.raw.locator('#times').textContent()).toBe('0');
			expect(await input.getAttribute('aria-invalid')).toBe('true');
		} finally {
			await page.close();
		}
	});
});
