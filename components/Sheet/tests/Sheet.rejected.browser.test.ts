import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import { answers } from '../../../tests/browser/product';

afterAll(closeHarness);

describe('a save the server rejects, whose field the product gives the focus to', () => {
	it.each(['day', 'time'])('leaves the focus on the %s once the sheet is no longer busy', async (of) => {
		const page = await openFixture('SheetRejectedPickerFixture', { width: 1280, height: 800, props: { of } });
		try {
			await page.raw.locator(`#${of}`).waitFor();
			await page.raw.getByRole('button', { name: 'Guardar' }).click();
			await answers(page);
			await page.raw.getByText('Ya está ocupado').waitFor();
			await page.quiet();
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe(of);
		} finally {
			await page.close();
		}
	});
});
