import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;
type Page = Awaited<ReturnType<typeof openFixture>>;

const settle = (page: Page) =>
	page.raw.waitForFunction(() => Array.from(document.querySelectorAll('.t-sheet')).every((s) => s.getAnimations().length === 0));
const goes = (page: Page, to: string) => page.raw.waitForFunction((now) => document.querySelector('.t-sheet-head h4')?.textContent === now, to);
const log = (page: Page) => page.evaluate<string[]>(`window.__log`);

async function into(page: Page, ...sections: string[]) {
	await page.raw.click('#open');
	await settle(page);
	for (const name of sections) {
		await page.raw.evaluate((id) => document.querySelector<HTMLElement>(id)!.click(), `#open-${name.toLowerCase()}`);
		await goes(page, name);
		await settle(page);
	}
}

describe('going back one step from a section', () => {
	for (const [how, press] of [
		['Escape', (page: Page) => page.raw.keyboard.press('Escape')],
		['the arrow', (page: Page) => page.raw.getByRole('button', { name: 'Back' }).click()]
	] as const) {
		it(`goes back to the sheet with ${how}, calls onclose of the section and does not close the sheet`, async () => {
			const page = await openFixture('SheetKeepFixture', phone);
			try {
				await into(page, 'One');
				await press(page);
				await goes(page, 'Item');
				await settle(page);
				expect(await log(page)).toEqual(['one']);
				expect(await page.raw.locator('.t-sheet').count()).toBe(1);
			} finally {
				await page.close();
			}
		});

		it(`goes back from the second section to the first with ${how}, one step at a time`, async () => {
			const page = await openFixture('SheetKeepFixture', phone);
			try {
				await into(page, 'One', 'Two');
				await press(page);
				await goes(page, 'One');
				await settle(page);
				expect(await log(page)).toEqual(['two']);
				await press(page);
				await goes(page, 'Item');
				expect(await log(page)).toEqual(['two', 'one']);
			} finally {
				await page.close();
			}
		});
	}

	for (const [how, press] of [
		['Escape', (page: Page) => page.raw.keyboard.press('Escape')],
		['the arrow', (page: Page) => page.raw.getByRole('button', { name: 'Back' }).click()]
	] as const) {
		it(`goes back from the third section to the second as it was with ${how} (TELAR-530)`, async () => {
			const page = await openFixture('SheetKeepFixture', phone);
			try {
				await into(page, 'One', 'Two');
				await page.raw.fill('#kept', 'Hola');
				await page.raw.click('#open-three');
				await goes(page, 'Three');
				await settle(page);
				await press(page);
				await goes(page, 'Two');
				await settle(page);
				expect(await page.raw.inputValue('#kept')).toBe('Hola');
				expect(await page.raw.locator('#deep').isVisible()).toBe(true);
				await page.raw.waitForFunction(() => document.activeElement?.id === 'open-three');
				expect(await log(page)).toEqual(['three']);
			} finally {
				await page.close();
			}
		});

		it(`asks before leaving a third section with changes with ${how}: keep editing stays, discard goes back to the second (TELAR-530)`, async () => {
			const page = await openFixture('SheetKeepFixture', { ...phone, props: { deepDirty: true } });
			try {
				await into(page, 'One', 'Two', 'Three');
				await press(page);
				await page.raw.getByRole('alertdialog').waitFor();
				await page.raw.getByRole('button', { name: 'Seguir editando' }).click();
				await page.raw.getByRole('alertdialog').waitFor({ state: 'detached' });
				expect(await page.raw.locator('.t-sheet-head h4').textContent()).toBe('Three');
				expect(await log(page)).toEqual([]);
				await press(page);
				await page.raw.getByRole('alertdialog').waitFor();
				await page.raw.getByRole('button', { name: 'Descartar' }).click();
				await goes(page, 'Two');
				expect(await log(page)).toEqual(['three']);
			} finally {
				await page.close();
			}
		});
	}

	it('closes the sheet with Escape once no section is left', async () => {
		const page = await openFixture('SheetKeepFixture', phone);
		try {
			await into(page, 'One');
			await page.raw.keyboard.press('Escape');
			await goes(page, 'Item');
			await settle(page);
			await page.raw.keyboard.press('Escape');
			await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
			expect(await log(page)).toEqual(['one', 'root']);
		} finally {
			await page.close();
		}
	});

	it('asks before leaving a section with changes: keep editing stays, discard goes back', async () => {
		const page = await openFixture('SheetKeepFixture', { ...phone, props: { dirty: true } });
		try {
			await into(page, 'One');
			await page.raw.keyboard.press('Escape');
			await page.raw.getByRole('alertdialog').waitFor();
			await page.raw.getByRole('button', { name: 'Seguir editando' }).click();
			await page.raw.getByRole('alertdialog').waitFor({ state: 'detached' });
			expect(await page.raw.locator('.t-sheet-head h4').textContent()).toBe('One');
			expect(await log(page)).toEqual([]);
			await page.raw.getByRole('button', { name: 'Back' }).click();
			await page.raw.getByRole('alertdialog').waitFor();
			await page.raw.getByRole('button', { name: 'Descartar' }).click();
			await goes(page, 'Item');
			expect(await log(page)).toEqual(['one']);
		} finally {
			await page.close();
		}
	});

	it('does not go back with Escape nor close with the veil while the section is busy', async () => {
		const page = await openFixture('SheetChooseFixture', { ...phone, props: { slow: true } });
		try {
			await settle(page);
			await page.raw.click('#more');
			await goes(page, 'Options');
			await settle(page);
			await page.raw.getByRole('button', { name: 'Done' }).click();
			await page.raw.keyboard.press('Escape');
			await page.raw.evaluate(() => document.querySelector<HTMLElement>('.t-veil')!.click());
			await page.raw.waitForTimeout(150);
			expect(await page.raw.locator('.t-sheet-head h4:visible').textContent()).toBe('Options');
			await goes(page, 'Item');
		} finally {
			await page.close();
		}
	});

	it('closes the sections deepest first when the sheet is closed from the code', async () => {
		const page = await openFixture('SheetKeepFixture', phone);
		try {
			await into(page, 'One', 'Two');
			await page.raw.evaluate(() => document.querySelector<HTMLElement>('#shut')!.click());
			await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
			expect(await log(page)).toEqual(['two', 'one']);
		} finally {
			await page.close();
		}
	});
});

describe('closing the whole sheet with its veil from a section (TELAR-455)', () => {
	const veil = (page: Page) => page.raw.evaluate(() => document.querySelector<HTMLElement>('.t-veil')!.click());

	for (const sections of [['One'], ['One', 'Two'], ['One', 'Two', 'Three']]) {
		it(`closes the sheet with its ${['section', 'two sections', 'three sections'][sections.length - 1]} in one tap when nothing is unsaved: the sheet says it closed, then its sections, deepest first`, async () => {
			const page = await openFixture('SheetKeepFixture', phone);
			try {
				await into(page, ...sections);
				await veil(page);
				await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
				expect(await page.raw.getByRole('alertdialog').count()).toBe(0);
				expect(await log(page)).toEqual(['root', ...sections.map((name) => name.toLowerCase()).reverse()]);
			} finally {
				await page.close();
			}
		});
	}

	for (const [whose, props, sections] of [
		['a section', { dirty: true }, ['One', 'Two']],
		['a third section', { deepDirty: true }, ['One', 'Two', 'Three']],
		['the sheet', { rootDirty: true }, ['One']]
	] as const) {
		it(`asks first when ${whose} has unsaved changes, as a pull down does: keep editing stays where it was, discard closes it all`, async () => {
			const page = await openFixture('SheetKeepFixture', { ...phone, props });
			try {
				await into(page, ...sections);
				await veil(page);
				await page.raw.getByRole('alertdialog').waitFor();
				await page.raw.getByRole('button', { name: 'Seguir editando' }).click();
				await page.raw.getByRole('alertdialog').waitFor({ state: 'detached' });
				await settle(page);
				expect(await page.raw.locator('.t-sheet').count()).toBe(1);
				expect(await log(page)).toEqual([]);
				await veil(page);
				await page.raw.getByRole('alertdialog').waitFor();
				await page.raw.getByRole('button', { name: 'Descartar' }).click();
				await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
				expect(await log(page)).toEqual(['root', ...sections.map((name) => name.toLowerCase()).reverse()]);
			} finally {
				await page.close();
			}
		});
	}
});
