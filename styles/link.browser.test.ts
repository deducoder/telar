import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('a button with .t-link', () => {
	it('makes any button with .t-link look like a link', async () => {
		const page = await openFixture('ToastFixture');
		try {
			const bare = await page.raw.evaluate(() => {
				const style = getComputedStyle(document.querySelector('#bare')!);
				return { background: style.backgroundColor, border: style.borderTopWidth, cursor: style.cursor };
			});
			expect(bare).toEqual({ background: 'rgba(0, 0, 0, 0)', border: '0px', cursor: 'pointer' });
		} finally {
			await page.close();
		}
	});
});
