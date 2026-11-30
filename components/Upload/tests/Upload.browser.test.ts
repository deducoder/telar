import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const middle = (box: { left: number; width: number }) => box.left + box.width / 2;

describe('Upload of a profile photo', () => {
	it('stays on the left in a form', async () => {
		const page = await openFixture('UploadFixture');
		try {
			const column = await page.rect('#column');
			expect((await page.rect('.t-upload')).left).toBeCloseTo(column.left, 0);
		} finally {
			await page.close();
		}
	});

	it('can be centered, with its menu centered under it', async () => {
		const page = await openFixture('UploadFixture', { props: { centered: '1' } });
		try {
			const column = await page.rect('#column');
			const photo = await page.rect('.t-upload');
			expect(middle(photo)).toBeCloseTo(middle(column), 0);
			await page.raw.click('.t-upload');
			await page.raw.waitForSelector('.t-menu');
			const menu = await page.rect('.t-menu');
			expect(middle(menu)).toBeCloseTo(middle(photo), 0);
			expect(menu.top).toBeGreaterThanOrEqual(photo.bottom);
		} finally {
			await page.close();
		}
	});
});
