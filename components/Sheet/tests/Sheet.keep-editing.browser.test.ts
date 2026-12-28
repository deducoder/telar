import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;
type Page = Awaited<ReturnType<typeof openFixture>>;

const settle = (page: Page) =>
	page.raw.waitForFunction(() => Array.from(document.querySelectorAll('.t-sheet')).every((s) => s.getAnimations().length === 0));
const goes = (page: Page, to: string) => page.raw.waitForFunction((now) => document.querySelector('.t-sheet-head h4')?.textContent === now, to);
const active = (page: Page) => page.raw.evaluate(() => document.activeElement?.id ?? document.activeElement?.tagName ?? '');
const head = (page: Page) => page.rect('.t-sheet-head h4').then((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }));

const log = (page: Page) => page.evaluate<string[]>(`window.__log`);

async function open(page: Page) {
	await page.raw.click('#open');
	await settle(page);
}

async function into(page: Page, name: 'One' | 'Two' | 'Three') {
	await page.raw.evaluate((id) => document.querySelector<HTMLElement>(id)!.click(), `#open-${name.toLowerCase()}`);
	await goes(page, name);
	await settle(page);
}

/** A finger that goes down `by` px from the head. */
async function pull(page: Page, by = 300) {
	const from = await head(page);
	const finger = await page.finger();
	await finger.down(from);
	for (const step of [0.25, 0.5, 0.75, 1]) await finger.move({ x: from.x, y: from.y + by * step });
	await finger.up();
	await settle(page);
}

/** The ways to ask before leaving, each one from the screen the person is on. */
const ways = {
	'pulling it down': (page: Page) => pull(page),
	'the arrow': (page: Page) => page.raw.locator('.t-sheet-head .t-iconbtn').first().click(),
	Escape: (page: Page) => page.raw.keyboard.press('Escape')
} as const;

const keep = async (page: Page) => {
	await page.raw.getByRole('alertdialog').waitFor();
	await page.raw.getByRole('button', { name: 'Seguir editando' }).click();
	await page.raw.getByRole('alertdialog').waitFor({ state: 'detached' });
	// The layer gives the focus back to what opened it after a tick: what is checked is what stays.
	await page.raw.waitForTimeout(100);
};

describe('keeping on editing, in the question the product asks, goes back to where the focus was: the field being typed in or, after a tap on the arrow, the arrow', () => {
	for (const [how, ask] of Object.entries(ways)) {
		for (const [whose, props, sections, title, field] of [
			['the sheet', { rootDirty: true }, [], 'Item', 'name'],
			['a section', { dirty: true }, ['One'], 'One', 'note'],
			['a section with changes under it too', { rootDirty: true, dirty: true }, ['One'], 'One', 'note'],
			['a third section, with changes under it too (TELAR-530)', { dirty: true, deepDirty: true }, ['One', 'Two', 'Three'], 'Three', 'deepest']
		] as const) {
			it(`in ${whose} after ${how}, with what was typed`, async () => {
				const page = await openFixture('SheetKeepFixture', { ...phone, props });
				try {
					await open(page);
					for (const name of sections) await into(page, name);
					await page.raw.click(`#${field}`);
					await page.raw.keyboard.type('Hola');
					await settle(page);
					await ask(page);
					await keep(page);
					if (how === 'the arrow') expect(await page.raw.evaluate(() => document.activeElement!.getAttribute('aria-label'))).toBe(sections.length ? 'Back' : 'Close');
					else expect(await active(page)).toBe(field);
					expect(await page.raw.locator(`#${field}`).inputValue()).toBe('Hola');
					expect(await page.raw.locator('.t-sheet-head h4').textContent()).toBe(title);
					expect(await log(page)).toEqual([]);
				} finally {
					await page.close();
				}
			});
		}

		it(`leaves the section as it was after ${how} when no field was typed in`, async () => {
			const page = await openFixture('SheetKeepFixture', { ...phone, props: { rootDirty: true, dirty: true } });
			try {
				await open(page);
				await into(page, 'One');
				await ask(page);
				await keep(page);
				expect(await page.raw.locator('.t-sheet-head h4').textContent()).toBe('One');
				expect(await page.raw.locator('.t-sheet').count()).toBe(1);
				expect(await log(page)).toEqual([]);
			} finally {
				await page.close();
			}
		});
	}
});
