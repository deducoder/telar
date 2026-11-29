import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

describe('Scanner with a finger', () => {
	it('closes when the finger swipes down on the camera', async () => {
		const page = await openFixture('ScannerFixture', { width: 360, height: 760, touch: true });
		try {
			await page.raw.waitForSelector('.t-scanner > .cam > video');
			await page.swipe({ x: 180, y: 200 }, { x: 180, y: 420 });
			expect(await page.evaluate(() => (window as unknown as { __closed: boolean }).__closed)).toBe(true);
		} finally {
			await page.close();
		}
	});
});
