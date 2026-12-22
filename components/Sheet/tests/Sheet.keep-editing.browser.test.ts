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

/** Types in a field and leaves it, as a person does before reaching for the arrow: nothing has the focus when the notice asks. */
async function type(page: Page, field: string, text: string) {
	await page.raw.locator(field).fill(text);
	await page.raw.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
}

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

describe('keeping on editing returns to the last field typed in', () => {
	for (const [how, ask] of Object.entries(ways)) {
		it(`focuses the field of the sheet that was typed in after ${how}`, async () => {
			const page = await openFixture('SheetKeepFixture', { ...phone, props: { rootDirty: true } });
			try {
				await open(page);
				await type(page, '#name', 'Ana');
				await ask(page);
				await keep(page);
				expect(await active(page)).toBe('name');
			} finally {
				await page.close();
			}
		});

		it(`focuses the field of the section that was typed in after ${how}`, async () => {
			const page = await openFixture('SheetKeepFixture', { ...phone, props: { dirty: true } });
			try {
				await open(page);
				await into(page, 'One');
				await type(page, '#note', 'Hola');
				await ask(page);
				await keep(page);
				expect(await active(page)).toBe('note');
				expect(await page.raw.locator('.t-sheet-head h4').textContent()).toBe('One');
			} finally {
				await page.close();
			}
		});
	}

	it('focuses the last of two fields typed in on the same screen', async () => {
		const page = await openFixture('SheetKeepFixture', { ...phone, props: { dirty: true } });
		try {
			await open(page);
			await into(page, 'One');
			await type(page, '#note', 'Hola');
			await page.raw.evaluate(() => {
				const other = document.createElement('input');
				other.id = 'later';
				other.className = 't-input';
				document.querySelector('#note')!.after(other);
			});
			await type(page, '#later', 'Mas');
			await type(page, '#note', 'Hola otra vez');
			await type(page, '#later', 'Mas otra vez');
			await page.raw.keyboard.press('Escape');
			await keep(page);
			expect(await active(page)).toBe('later');
		} finally {
			await page.close();
		}
	});

	it('focuses the field inside the click itself, so a phone opens the keyboard there', async () => {
		const page = await openFixture('SheetKeepFixture', { ...phone, props: { rootDirty: true } });
		try {
			await open(page);
			await type(page, '#name', 'Ana');
			await page.raw.keyboard.press('Escape');
			await page.raw.getByRole('alertdialog').waitFor();
			// A phone only opens the keyboard for a focus given while the tap is being handled: read it before anything else runs.
			const now = await page.raw.evaluate(() => {
				const button = Array.from(document.querySelectorAll<HTMLElement>('[role="alertdialog"] button')).find((one) => one.textContent?.trim() === 'Seguir editando')!;
				button.click();
				return document.activeElement?.id;
			});
			expect(now).toBe('name');
		} finally {
			await page.close();
		}
	});

	it('shows the field when it was scrolled out of the view', async () => {
		const page = await openFixture('SheetKeepFixture', { ...phone, props: { rootDirty: true } });
		try {
			await open(page);
			await type(page, '#name', 'Ana');
			await page.raw.evaluate(() => {
				document.querySelector<HTMLElement>('.t-sheet .body')!.scrollTop = 600;
			});
			await page.raw.keyboard.press('Escape');
			await keep(page);
			const seen = await page.raw.evaluate(() => {
				const field = document.querySelector('#name')!.getBoundingClientRect();
				const body = document.querySelector('.t-sheet .body')!.getBoundingClientRect();
				return field.top >= body.top - 1 && field.bottom <= body.bottom + 1;
			});
			expect(seen).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('leaves the sheet as it was when there is no field typed in', async () => {
		const page = await openFixture('SheetKeepFixture', { ...phone, props: { rootDirty: true } });
		try {
			await open(page);
			await page.raw.keyboard.press('Escape');
			await keep(page);
			expect(await active(page)).not.toBe('name');
			expect(await page.raw.locator('.t-sheet-head h4').textContent()).toBe('Item');
			expect(await page.raw.locator('.t-sheet').count()).toBe(1);
		} finally {
			await page.close();
		}
	});
});

const log = (page: Page) => page.evaluate<string[]>(`window.__log`);
const value = (page: Page, field: string) => page.raw.locator(field).inputValue();
const shown = (page: Page, to: string) => goes(page, to).then(() => settle(page));

describe('keeping on editing goes back to the nearest screen with unsaved changes', () => {
	// The arrow and Escape leave a section with no changes without asking: only pulling the sheet down reaches the notice there.
	{
		const how = 'pulling it down';
		const ask = ways[how];
		it(`goes back from a section with no changes to the sheet under it, whose field takes the focus, after ${how}`, async () => {
			const page = await openFixture('SheetKeepFixture', { ...phone, props: { rootDirty: true } });
			try {
				await open(page);
				await type(page, '#name', 'Ana');
				await into(page, 'One');
				await ask(page);
				await keep(page);
				await shown(page, 'Item');
				await page.raw.waitForFunction(() => document.activeElement?.id === 'name');
				expect(await value(page, '#name')).toBe('Ana');
				expect(await log(page)).toEqual(['one']);
				expect(await page.raw.locator('.t-sheet').count()).toBe(1);
			} finally {
				await page.close();
			}
		});
	}

	it('goes back past the two sections that have no changes, one after the other', async () => {
		const page = await openFixture('SheetKeepFixture', { ...phone, props: { rootDirty: true } });
		try {
			await open(page);
			await type(page, '#name', 'Ana');
			await into(page, 'One');
			await into(page, 'Two');
			await ways['pulling it down'](page);
			await keep(page);
			await shown(page, 'Item');
			await page.raw.waitForFunction(() => document.activeElement?.id === 'name');
			expect(await log(page)).toEqual(['two', 'one']);
		} finally {
			await page.close();
		}
	});

	for (const [how, ask] of Object.entries(ways)) {
		it(`focuses the field of a third section that was typed in, with changes under it too, after ${how} (TELAR-530)`, async () => {
			const page = await openFixture('SheetKeepFixture', { ...phone, props: { dirty: true, deepDirty: true } });
			try {
				await open(page);
				await into(page, 'One');
				await type(page, '#note', 'Hola');
				await into(page, 'Two');
				await into(page, 'Three');
				await type(page, '#deepest', 'Aqui');
				await ask(page);
				await keep(page);
				expect(await active(page)).toBe('deepest');
				expect(await page.raw.locator('.t-sheet-head h4').textContent()).toBe('Three');
				expect(await log(page)).toEqual([]);
			} finally {
				await page.close();
			}
		});
	}

	it('goes back from a third section with no changes past the second to the first, whose field takes the focus (TELAR-530)', async () => {
		const page = await openFixture('SheetKeepFixture', { ...phone, props: { dirty: true } });
		try {
			await open(page);
			await into(page, 'One');
			await type(page, '#note', 'Hola');
			await into(page, 'Two');
			await into(page, 'Three');
			await ways['pulling it down'](page);
			await keep(page);
			await shown(page, 'One');
			await page.raw.waitForFunction(() => document.activeElement?.id === 'note');
			expect(await log(page)).toEqual(['three', 'two']);
			expect(await value(page, '#note')).toBe('Hola');
		} finally {
			await page.close();
		}
	});

	it('stays in the section asking when it has changes but no field typed in, so its changes are not dropped', async () => {
		const page = await openFixture('SheetKeepFixture', { ...phone, props: { rootDirty: true, dirty: true } });
		try {
			await open(page);
			await type(page, '#name', 'Ana');
			await into(page, 'One');
			await ways['the arrow'](page);
			await keep(page);
			expect(await page.raw.locator('.t-sheet-head h4').textContent()).toBe('One');
			expect(await log(page)).toEqual([]);
		} finally {
			await page.close();
		}
	});

	for (const [how, ask] of Object.entries(ways)) {
		it(`takes the field of the visible screen when the one under it has changes too, after ${how}`, async () => {
			const page = await openFixture('SheetKeepFixture', { ...phone, props: { rootDirty: true, dirty: true } });
			try {
				await open(page);
				await type(page, '#name', 'Ana');
				await into(page, 'One');
				await type(page, '#note', 'Hola');
				await ask(page);
				await keep(page);
				expect(await active(page)).toBe('note');
				expect(await page.raw.locator('.t-sheet-head h4').textContent()).toBe('One');
				expect(await log(page)).toEqual([]);
			} finally {
				await page.close();
			}
		});
	}

	it('stops at the nearest screen with a field typed in when the visible one has none', async () => {
		const page = await openFixture('SheetKeepFixture', { ...phone, props: { rootDirty: true, dirty: true } });
		try {
			await open(page);
			await type(page, '#name', 'Ana');
			await into(page, 'One');
			await type(page, '#note', 'Hola');
			await into(page, 'Two');
			await ways['pulling it down'](page);
			await keep(page);
			await shown(page, 'One');
			await page.raw.waitForFunction(() => document.activeElement?.id === 'note');
			expect(await log(page)).toEqual(['two']);
			expect(await value(page, '#note')).toBe('Hola');
		} finally {
			await page.close();
		}
	});

	it('leaves the sections as they were when the changes have no field typed in', async () => {
		const page = await openFixture('SheetKeepFixture', { ...phone, props: { rootDirty: true, dirty: true } });
		try {
			await open(page);
			await into(page, 'One');
			await ways['the arrow'](page);
			await keep(page);
			expect(await page.raw.locator('.t-sheet-head h4').textContent()).toBe('One');
			expect(await log(page)).toEqual([]);
		} finally {
			await page.close();
		}
	});
});
