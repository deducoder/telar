import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** The answers of the dialog and the width of its content, as the person sees them at 390. */
async function read() {
	const page = await openFixture('DialogFixture', { width: 390, height: 844, theme: behaviorThemes[0] });
	try {
		await page.raw.waitForSelector('.t-dialog');
		await page.raw.waitForTimeout(400);
		return await page.raw.evaluate(() => {
			const dialog = document.querySelector<HTMLElement>('.t-dialog')!;
			const style = getComputedStyle(dialog);
			const full = Math.round(dialog.getBoundingClientRect().width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight));
			const buttons = [...dialog.querySelectorAll<HTMLElement>('button')].map((button) => {
				const at = button.getBoundingClientRect();
				return { top: at.top, width: Math.round(at.width) };
			});
			return { full, buttons };
		});
	} finally {
		await page.close();
	}
}

describe('the answers of a Dialog', () => {
	it('stack at full width with the one that confirms on top when their labels do not fit side by side', async () => {
		const { full, buttons } = await read();
		const [other, confirm] = buttons;
		expect([other.width, confirm.width]).toEqual([full, full]);
		expect(confirm.top).toBeLessThan(other.top);
	});
});
