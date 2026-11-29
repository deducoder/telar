import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`SidePanel confirmation (${theme})`, () => {
		it('opens the confirmation over the panel, which stays complete', async () => {
			const page = await openFixture('SidePanelFixture', { theme, width: 1440, height: 900 });
			try {
				const before = await page.rect('.t-sidepanel');
				await page.raw.click('[aria-label="Options"]');
				await page.raw.waitForSelector('[role="alertdialog"]');
				expect(await page.evaluate(() => document.querySelectorAll('.t-dialog').length)).toBe(1);
				expect(await page.rect('.t-sidepanel')).toEqual(before);
			} finally {
				await page.close();
			}
		});

		it('replaces the view dialog under the same veil and brings it back as it was', async () => {
			const page = await openFixture('SidePanelFixture', { theme, width: 1440, height: 900, props: { view: 'dialog' } });
			try {
				const before = await page.rect('.t-dialog--view');
				await page.raw.click('.t-dialog--view [aria-label="Options"]');
				await page.raw.waitForSelector('[role="alertdialog"]');
				expect(await page.evaluate(() => document.querySelectorAll('.t-dialog').length)).toBe(1);
				expect(await page.evaluate(() => document.querySelectorAll('.t-veil').length)).toBe(1);
				expect(await page.evaluate(() => document.querySelector('.t-dialog--view') === null)).toBe(true);
				expect(await page.evaluate(() => document.activeElement?.textContent)).toBe('Back');
				await page.raw.click('.t-dialog >> text=Back');
				await page.raw.waitForSelector('.t-dialog--view');
				await page.raw.waitForTimeout(300);
				expect(await page.rect('.t-dialog--view')).toEqual(before);
				expect(await page.evaluate(() => document.querySelectorAll('.t-dialog').length)).toBe(1);
			} finally {
				await page.close();
			}
		});
	});
}

const sizes = {
	phone: { width: 390, height: 844, touch: true },
	tablet: { width: 768, height: 1024, touch: true }
} as const;

for (const theme of behaviorThemes) {
	for (const [name, size] of Object.entries(sizes)) {
		describe(`SidePanel confirmation over the sheet on a ${name} (${theme})`, () => {
			it('opens the dialog on top of the sheet, which stays, and Back returns to the sheet as it was', async () => {
				const page = await openFixture('SidePanelFixture', { ...size, theme, props: { lines: '40' } });
				try {
					await page.raw.waitForSelector('.t-sheet .t-sidepanel-acts');
					await page.raw.waitForTimeout(450);
					const before = await page.rect('.t-sheet');
					// The tap scrolls the decision into view, at the end of the content: that is where the person is when the question opens.
					await page.raw.locator('.t-sidepanel-acts >> text=Reject').tap();
					await page.raw.waitForSelector('[role="alertdialog"]');
					await page.raw.waitForTimeout(450);
					const scrolled = await page.evaluate(() => document.querySelector('.t-sheet .body')!.scrollTop);
					expect(scrolled).toBeGreaterThan(100);
					// One dialog, over the sheet: the sheet is still there and complete, the dialog is the last layer and the one that is hit.
					expect(await page.evaluate(() => document.querySelectorAll('.t-dialog').length)).toBe(1);
					expect(await page.rect('.t-sheet')).toEqual(before);
					const layers = await page.evaluate(() => {
						const sheet = document.querySelector('.t-sheet')!;
						const dialog = document.querySelector('.t-dialog')!;
						const box = dialog.getBoundingClientRect();
						const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
						return { after: !!(sheet.compareDocumentPosition(dialog) & Node.DOCUMENT_POSITION_FOLLOWING), hit: !!hit && dialog.contains(hit), above: Number(getComputedStyle(dialog).zIndex) > Number(getComputedStyle(sheet).zIndex) };
					});
					expect(layers).toEqual({ after: true, hit: true, above: true });
					await page.raw.locator('.t-dialog >> text=Back').tap();
					await page.raw.waitForFunction(() => !document.querySelector('.t-dialog'));
					await page.raw.waitForTimeout(450);
					expect(await page.rect('.t-sheet')).toEqual(before);
					expect(await page.evaluate(() => document.querySelector('.t-sheet .body')!.scrollTop)).toBe(scrolled);
				} finally {
					await page.close();
				}
			});
		});
	}
}

for (const busy of ['', '1']) {
	describe(`Escape on a confirmation over the view dialog${busy ? ' while a decision runs' : ''}`, () => {
		it('goes back to the detail, which stays open, as Back does', async () => {
			const page = await openFixture('SidePanelFixture', { width: 768, height: 1024, touch: true, props: { busy, view: 'dialog' } });
			try {
				await page.raw.waitForSelector('.t-dialog--view');
				await page.raw.locator('.t-dialog--view .t-sidepanel-acts .t-btn--secondary').click();
				await page.raw.waitForSelector('[role="alertdialog"]');
				await page.raw.keyboard.press('Escape');
				await page.raw.waitForSelector('.t-dialog--view');
				expect(await page.evaluate(() => document.querySelectorAll('.t-dialog').length)).toBe(1);
				expect(await page.evaluate(() => document.querySelectorAll('.t-veil').length)).toBe(1);
			} finally {
				await page.close();
			}
		});
	});
}
