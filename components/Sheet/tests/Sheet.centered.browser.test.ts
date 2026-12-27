import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

const CENTERED = 'Sheet: the centered form it takes from 1024 is deprecated, use `Dialog`; it is removed in v0.16.0.';

async function open(fixture: string, width: number) {
	const told: string[] = [];
	const page = await openFixture(fixture, { width, height: 800, prepare: async (raw) => void raw.on('console', (message) => message.type() === 'warning' && message.text().startsWith('Sheet:') && told.push(message.text())) });
	return { page, told };
}

describe('what an open Sheet says of its centered form while developing', () => {
	it.each([
		[1023, []],
		[1024, [CENTERED]]
	])('at %s', async (width, said) => {
		const { page, told } = await open('SheetFixture', width);
		try {
			const sheet = (await page.raw.locator('.t-sheet').boundingBox())!;
			expect(Math.round(sheet.width) === 560, 'centered').toBe(said.length > 0);
			await page.raw.waitForTimeout(100);
			expect(told).toEqual(said);
		} finally {
			await page.close();
		}
	});

	it('speaks when the window grows with the sheet open, and only once', async () => {
		const { page, told } = await open('SheetFixture', 390);
		try {
			await page.raw.locator('.t-sheet--stage').waitFor();
			expect(told).toEqual([]);
			for (const width of [1440, 390, 1024]) {
				await page.raw.setViewportSize({ width, height: 800 });
				await page.raw.locator(width < 1024 ? '.t-sheet--stage' : '.t-sheet:not(.t-sheet--stage)').waitFor();
			}
			await expect.poll(() => told).toEqual([CENTERED]);
		} finally {
			await page.close();
		}
	});

	it('does not speak where an Upload crops its photo, which is a Dialog in a wide window', async () => {
		const { page, told } = await open('UploadCropFixture', 1280);
		try {
			await page.raw.setInputFiles('input[type="file"]', { name: 'photo.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"/>') });
			await page.raw.locator('.t-dialog .t-crop-img').waitFor();
			await page.raw.waitForTimeout(100);
			expect(told).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('does not speak for the sheet of a SidePanel that turns into the panel when the window grows', async () => {
		const { page, told } = await open('SidePanelFixture', 1023);
		try {
			await page.raw.locator('.t-sheet').waitFor();
			await page.raw.setViewportSize({ width: 1024, height: 800 });
			await page.raw.locator('aside.t-sidepanel').waitFor();
			await page.raw.waitForTimeout(100);
			expect(told).toEqual([]);
		} finally {
			await page.close();
		}
	});
});
