import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

describe('a save the server rejects for a field with a panel of Telar', () => {
	it.each(['day', 'time'])('gives the focus to the %s that a person reaches, not to the field of the browser under it', async (of) => {
		const page = await openFixture('SheetRejectedPickerFixture', { width: 1280, height: 800, props: { of } });
		try {
			await page.raw.locator(`#${of}`).waitFor();
			await page.raw.getByRole('button', { name: 'Guardar' }).click();
			await page.raw.getByText('Ya está ocupado').waitFor();
			await expect.poll(() => page.raw.evaluate(() => document.activeElement!.id)).toBe(of);
		} finally {
			await page.close();
		}
	});
});
