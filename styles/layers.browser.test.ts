import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760 } as const;

type Levels = { sheet: number; actsheet: number; dialog: number; toast: number };

/** Opens a sheet, an action sheet, a dialog and a toast (each by its own button, as a product would) and reads their levels. */
async function levelsWith(root: string, wrapper = ''): Promise<Levels> {
	const page = await openFixture('LayersFixture', phone);
	try {
		await page.raw.evaluate(`(() => {
			${root ? `document.documentElement.style.cssText += ${JSON.stringify(root)};` : ''}
			${wrapper ? `document.querySelector('.telar').style.cssText += ${JSON.stringify(wrapper)};` : ''}
		})()`);
		for (const id of ['open-sheet', 'open-actions', 'open-dialog', 'show-toast']) await page.raw.evaluate(`document.querySelector('#${id}').click()`);
		await page.raw.waitForSelector('.t-toast');
		await page.raw.waitForSelector('.t-dialog');
		await page.raw.waitForSelector('.t-actsheet');
		await page.raw.waitForSelector('.t-sheet');
		return await page.raw.evaluate(`(() => {
			const z = (s) => Number(getComputedStyle(document.querySelector(s)).zIndex);
			return { sheet: z('.t-sheet'), actsheet: z('.t-actsheet'), dialog: z('.t-dialog'), toast: z('.t-toast') };
		})()`);
	} finally {
		await page.close();
	}
}

describe('the levels of the layers', () => {
	it('are 3 for the sheet and the action sheet, 4 for the dialog and 5 for the toast when a product changes none', async () => {
		expect(await levelsWith('')).toEqual({ sheet: 3, actsheet: 3, dialog: 4, toast: 5 });
	});

	it('all rise from `--z-sheet` alone: the dialog is above the sheets and the toast above the dialog', async () => {
		expect(await levelsWith('--z-sheet:20')).toEqual({ sheet: 20, actsheet: 20, dialog: 21, toast: 22 });
	});

	it('rise too when the product raises `--z-sheet` on a wrapper and not on :root', async () => {
		expect(await levelsWith('', '--z-sheet:20')).toEqual({ sheet: 20, actsheet: 20, dialog: 21, toast: 22 });
	});

	it('use the level the product defines for the dialog or the toast', async () => {
		const own = await levelsWith('--z-sheet:20;--z-dialog:30;--z-toast:40');
		expect(own).toEqual({ sheet: 20, actsheet: 20, dialog: 30, toast: 40 });
	});

	it('keep the toast above the dialog when the product raises only `--z-dialog`', async () => {
		const own = await levelsWith('--z-dialog:30');
		expect(own.dialog).toBe(30);
		expect(own.toast).toBeGreaterThan(30);
	});
});

describe('a layer opened from another layer', () => {
	for (const [name, root] of [['Telar', ''], ['product', '--z-sheet:20']] as const) {
		it(`sits above the dialog it was opened from, with the levels of ${name}`, async () => {
			const page = await openFixture('DialogSheetFixture', { touch: true, ...phone });
			try {
				if (root) await page.raw.evaluate(`document.documentElement.style.cssText += ${JSON.stringify(root)}`);
				await page.raw.locator('#open-sheet').tap();
				await page.raw.waitForSelector('.t-sheet');
				const z = await page.raw.evaluate(`(() => {
					const z = (s) => Number(getComputedStyle(document.querySelector(s)).zIndex);
					return { dialog: z('.t-dialog'), sheet: z('.t-sheet') };
				})()`);
				expect((z as { sheet: number; dialog: number }).sheet).toBeGreaterThan((z as { dialog: number }).dialog);
			} finally {
				await page.close();
			}
		});
	}
});
