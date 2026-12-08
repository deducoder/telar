import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

describe('a row that is not available', () => {
	it('is at half, does not respond and says why', async () => {
		const page = await openFixture('SegmentedFormFixture');
		try {
			const off = '#rows .t-choice.is-off';
			expect((await page.style(off, ['opacity'])).opacity).toBe('0.5');
			expect(await page.evaluate<string>(`document.querySelector('${off} .x').textContent`)).toBe('Cerrado hoy');
			await page.raw.click(off, { force: true });
			expect(await page.evaluate<string>(`new FormData(document.getElementById('form')).get('how')`)).toBe('a');
		} finally {
			await page.close();
		}
	});
});
