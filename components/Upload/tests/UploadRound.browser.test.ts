import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760 };

for (const theme of behaviorThemes) {
	describe(`round upload (${theme})`, () => {
		it('is the 120 box with a round edge, and the photo fills the circle', async () => {
			const page = await openFixture('UploadFixture', { theme, props: { round: '1' }, ...phone });
			try {
				const box = await page.rect('.t-upload');
				expect(Math.round(box.width)).toBe(120);
				expect(Math.round(box.height)).toBe(120);
				const style = await page.style('.t-upload', ['borderTopLeftRadius', 'overflow']);
				expect(parseFloat(style.borderTopLeftRadius)).toBeGreaterThanOrEqual(60);
				expect(style.overflow).toBe('hidden');
				expect((await page.style('.t-upload .img', ['objectFit'])).objectFit).toBe('cover');
			} finally {
				await page.close();
			}
		});

		it('keeps the bar of the upload inside the circle: 28 on the sides and 22 from the bottom', async () => {
			const page = await openFixture('UploadFixture', { theme, props: { round: '1', state: 'busy' }, ...phone });
			try {
				const box = await page.rect('.t-upload');
				const bar = await page.rect('.t-upload .bar');
				expect(Math.round(bar.left - box.left)).toBe(28);
				expect(Math.round(box.right - bar.right)).toBe(28);
				expect(Math.round(box.bottom - bar.bottom)).toBe(22);
			} finally {
				await page.close();
			}
		});

		it('keeps the bar of the square upload at 12', async () => {
			const page = await openFixture('UploadFixture', { theme, props: { state: 'busy' }, ...phone });
			try {
				const box = await page.rect('.t-upload');
				const bar = await page.rect('.t-upload .bar');
				expect(Math.round(bar.left - box.left)).toBe(12);
				expect(Math.round(box.bottom - bar.bottom)).toBe(12);
			} finally {
				await page.close();
			}
		});

		it('shows the dark layer with Edit on hover, clipped to the circle', async () => {
			const page = await openFixture('UploadFixture', { theme, props: { round: '1' }, ...phone });
			try {
				expect((await page.style('.t-upload-ov', ['opacity'])).opacity).toBe('0');
				await page.raw.hover('.t-upload');
				await page.raw.waitForFunction(() => getComputedStyle(document.querySelector('.t-upload-ov')!).opacity === '1');
				expect((await page.style('.t-upload-ov', ['opacity'])).opacity).toBe('1');
			} finally {
				await page.close();
			}
		});

		it('opens its menu centered under the photo', async () => {
			const page = await openFixture('UploadFixture', { theme, props: { round: '1' }, ...phone });
			try {
				await page.raw.click('button.t-upload');
				await page.raw.waitForSelector('.t-menu');
				// Its place is read once it arrived: it comes 8 px from the photo
				await page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap')!.getAnimations({ subtree: true }).length === 0);
				const box = await page.rect('.t-upload');
				const menu = await page.rect('.t-menu');
				expect(Math.round(menu.left + menu.width / 2)).toBe(Math.round(box.left + box.width / 2));
				expect(Math.round(menu.top - box.bottom)).toBe(8);
			} finally {
				await page.close();
			}
		});
	});
}

describe('a round upload outside Identity', () => {
	it('shows the same image as the logo of Identity: it fills the circle, over the background of the cards where it is transparent', async () => {
		const loose = await openFixture('UploadFixture', { props: { round: '1' }, ...phone });
		const inside = await openFixture('IdentityFixture', { props: { logo: '1' }, ...phone });
		try {
			const keys = ['objectFit', 'objectPosition', 'paddingTop', 'paddingLeft', 'backgroundColor', 'backgroundImage', 'width', 'height'];
			expect(await loose.style('.t-upload .img', keys)).toEqual(await inside.style('.t-ident-img', keys));
		} finally {
			await loose.close();
			await inside.close();
		}
	});
});
