import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openPiece } from '../browser/harness';

afterAll(closeHarness);

describe('the gallery of Pagination in the playground', () => {
	it('has a check for each state that only that state meets', async () => {
		const page = await openPiece('Pagination', { width: 1100, height: 900 });
		try {
			const met = await page.raw.evaluate(() => {
				const { checks } = (window as unknown as { __piece: { checks: Record<string, string> } }).__piece;
				const states = [...document.querySelectorAll('[data-state]')];
				return Object.entries(checks).map(([state, check]) => [state, states.filter((one) => one.querySelector(check)).map((one) => one.getAttribute('data-state'))]);
			});
			expect(met).toEqual(met.map(([state]) => [state, [state]]));
		} finally {
			await page.close();
		}
	}, 60000);
});
