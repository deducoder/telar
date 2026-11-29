import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760 } as const;

for (const theme of behaviorThemes) {
	describe(`a sheet made only of switches (${theme})`, () => {
		it('has no primary button, closes with the X and says that changes apply on tap', async () => {
			const page = await openFixture('SwitchesSheetFixture', { theme, ...phone });
			try {
				expect(await page.evaluate<number>(`document.querySelectorAll('[role="dialog"] .t-btn--primary, [role="dialog"] .t-iconbtn--primary').length`)).toBe(0);
				expect(await page.evaluate<string>(`document.querySelector('#help').textContent`)).toBe('Los cambios se aplican al tocar.');
				const help = await page.rect('#help');
				const panel = await page.rect('[role="dialog"]');
				expect(help.bottom).toBeLessThanOrEqual(panel.bottom - 16);
				await page.raw.click('[aria-label="Cerrar"]');
				await page.raw.waitForSelector('[role="dialog"]', { state: 'detached' });
			} finally {
				await page.close();
			}
		});

		it('has only the X in its head: no check to save, because nothing waits to be saved', async () => {
			const page = await openFixture('SwitchesSheetFixture', { theme, ...phone });
			try {
				expect(await page.evaluate<string[]>(`[...document.querySelectorAll('.t-sheet-head button')].map((button) => button.getAttribute('aria-label'))`)).toEqual(['Cerrar']);
			} finally {
				await page.close();
			}
		});

		it('applies a switch at the moment it is tapped', async () => {
			const page = await openFixture('SwitchesSheetFixture', { theme, ...phone });
			try {
				await page.raw.click('#sw');
				await page.raw.click('#sw');
				expect(await page.evaluate<boolean[]>(`window.__applied`)).toEqual([false, true]);
			} finally {
				await page.close();
			}
		});
	});

	describe(`a sheet that mixes switches and fields (${theme})`, () => {
		it('applies a switch on tap, closes without asking and saves only the fields', async () => {
			const page = await openFixture('SwitchesSheetFixture', { theme, props: { mixed: 'yes' }, ...phone });
			try {
				await page.raw.click('#sw');
				expect(await page.evaluate<boolean[]>(`window.__applied`)).toEqual([false]);
				expect(await page.evaluate<string[]>(`window.__saved`)).toEqual([]);
				await page.raw.fill('#name', 'Otra');
				await page.raw.click('[aria-label="Guardar"]');
				expect(await page.evaluate<string[]>(`window.__saved`)).toEqual(['Otra']);
				expect(await page.evaluate<number>(`document.querySelectorAll('[role="dialog"] .t-iconbtn--primary').length`)).toBe(1);
			} finally {
				await page.close();
			}
		});
	});
}
