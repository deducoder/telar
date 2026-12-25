import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

describe('a table inside a section of a page of components', () => {
	for (const width of [390, 1440]) {
		it(`leaves 20 before what follows it, as a paragraph does (${width})`, async () => {
			const page = await openManual('components/qr-code', { width, height: 900 });
			try {
				const gap = await page.raw.$eval('[data-section="long-texts"] > .scroll', (table) => Math.round(table.nextElementSibling!.getBoundingClientRect().top - table.getBoundingClientRect().bottom));
				expect(gap).toBe(20);
			} finally {
				await page.close();
			}
		}, 90000);
	}
});
