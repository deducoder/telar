import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

const DESKTOP = { width: 1440, height: 900 };

describe('the address of a page of the manual', () => {
	it('opens that page directly, and opens it again on reload', async () => {
		const page = await openManual('components/buttons', DESKTOP);
		try {
			expect(await page.raw.textContent('h1')).toBe('Buttons');
			await page.raw.reload();
			await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached' });
			expect(await page.raw.textContent('h1')).toBe('Buttons');
			expect(new URL(page.raw.url()).searchParams.get('doc')).toBe('components/buttons');
		} finally {
			await page.close();
		}
	}, 60000);
});
