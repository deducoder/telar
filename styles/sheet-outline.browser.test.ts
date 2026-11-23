import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760 } as const;
const desktop = { width: 1100, height: 760 } as const;
const shadow = (selector: string, pseudo = '') =>
	`(() => getComputedStyle(document.querySelector('${selector}')${pseudo ? `, '${pseudo}'` : ''}).boxShadow)()`;

describe('outline of a level 3 surface in dark', () => {
	it.each(['SheetFixture', 'ActionSheetFixture'])('%s on a phone has no outline, nor under its edge', async (fixture) => {
		const page = await openFixture(fixture, { ...phone, theme: 'dark' });
		try {
			const panel = fixture === 'SheetFixture' ? '.t-sheet' : '.t-actsheet';
			expect(await page.raw.evaluate(shadow(panel))).toBe('none');
			expect(await page.raw.evaluate(shadow(panel, '::after'))).toBe('none');
		} finally {
			await page.close();
		}
	});

	it('the sheet on desktop keeps its outline', async () => {
		const page = await openFixture('SheetFixture', { ...desktop, theme: 'dark' });
		try {
			expect(await page.raw.evaluate(shadow('.t-sheet'))).not.toBe('none');
		} finally {
			await page.close();
		}
	});

	it('the dialog keeps its outline on a phone', async () => {
		const page = await openFixture('MountedLayersFixture', { ...phone, theme: 'dark' });
		try {
			await page.raw.click('#mount-dialog');
			await page.raw.waitForSelector('.t-dialog');
			expect(await page.raw.evaluate(shadow('.t-dialog'))).not.toBe('none');
		} finally {
			await page.close();
		}
	});

	it('the sheet in light does not change: it has no outline', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			expect(await page.raw.evaluate(shadow('.t-sheet'))).toBe('none');
		} finally {
			await page.close();
		}
	});
});
