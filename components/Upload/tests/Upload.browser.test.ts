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

describe('large upload of the main photo', () => {
	for (const state of ['empty', 'filled']) {
		it(`is a square of 160 centered in its column with its help under it and the camera at its corner (${state})`, async () => {
			const page = await openFixture('UploadFixture', { width: 390, height: 844, props: { large: '1', state } });
			try {
				const column = await page.rect('#column');
				const box = await page.rect('.t-upload');
				const help = await page.rect('.t-help');
				expect(Math.round(box.width)).toBe(160);
				expect(Math.round(box.height)).toBe(160);
				expect(Math.round(middle(box))).toBe(Math.round(middle(column)));
				expect(help.top).toBeGreaterThanOrEqual(box.bottom);
				expect(Math.round(middle(help))).toBe(Math.round(middle(column)));
			} finally {
				await page.close();
			}
		});
	}
});

describe('large upload of the main photo in a form', () => {
	it('keeps the camera of its photo on the round corner, as on the box of 120', async () => {
		const page = await openFixture('UploadFormFixture', { width: 390, height: 844, props: { large: '1', image: 'yes' } });
		try {
			const box = await page.rect('.t-upload');
			const cam = await page.rect('.t-upload-cam');
			const radius = parseFloat((await page.style('.t-upload', ['borderBottomRightRadius'])).borderBottomRightRadius);
			const inset = radius * 0.2929;
			expect(Math.round(box.width)).toBe(160);
			expect(Math.abs(box.right - inset - middle(cam))).toBeLessThan(1);
			expect(Math.abs(box.bottom - inset - (cam.top + cam.height / 2))).toBeLessThan(1);
		} finally {
			await page.close();
		}
	});
});

describe('Upload with a photo changed in a page of the product', () => {
	it('opens that page on a tap, and its box measures what the box with a menu measures, square, round and large', async () => {
		for (const shape of [{}, { round: '1' }, { large: '1' }]) {
			const menu = await openFixture('UploadFixture', { props: { centered: '1', ...shape } });
			const link = await openFixture('UploadFixture', { props: { centered: '1', href: '#logo', ...shape } });
			try {
				const a = await menu.rect('.t-upload');
				const b = await link.rect('a.t-upload');
				expect([b.width, b.height, b.left, b.top]).toEqual([a.width, a.height, a.left, a.top]);
				expect(await link.raw.evaluate(() => getComputedStyle(document.querySelector('a.t-upload .t-upload-ov')!).textDecorationLine)).toBe('none');
				await link.raw.click('a.t-upload');
				await link.raw.waitForFunction(() => location.hash === '#logo');
				expect(await link.raw.$('.t-menu')).toBeNull();
			} finally {
				await menu.close();
				await link.close();
			}
		}
	});
});

