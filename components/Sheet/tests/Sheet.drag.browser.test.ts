import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;
type Page = Awaited<ReturnType<typeof openFixture>>;

const settle = (page: Page) =>
	page.raw.waitForFunction(() => Array.from(document.querySelectorAll('.t-sheet')).every((s) => s.getAnimations().length === 0));
const goes = (page: Page, to: string) => page.raw.waitForFunction((now) => document.querySelector('.t-sheet-head h4')?.textContent === now, to);
const top = (page: Page) => page.raw.evaluate(() => Math.round(document.querySelector('.t-sheet')!.getBoundingClientRect().top));
const log = (page: Page) => page.evaluate<string[]>(`window.__log`);
// A sheet that closes plays its exit (slide 400): what is left is read once it would have ended.
const gone = (page: Page) =>
	page.raw.waitForFunction(() => document.querySelectorAll('.t-sheet').length === 0, undefined, { timeout: 1500 }).catch(() => undefined);

async function section(page: Page, size: 'half' | 'full') {
	await page.raw.click('#open');
	await settle(page);
	if (size === 'full') {
		await page.raw.click('#grow');
		await settle(page);
	}
	await page.raw.evaluate(() => document.querySelector<HTMLElement>('#open-one')!.click());
	await goes(page, 'One');
	await settle(page);
}

/** A finger that goes down `by` px from `from`. */
async function pull(page: Page, from: { x: number; y: number }, by: number) {
	const finger = await page.finger();
	await finger.down(from);
	for (const step of [0.25, 0.5, 0.75, 1]) await finger.move({ x: from.x, y: from.y + by * step });
	await finger.up();
	await settle(page);
}

const head = (page: Page) => page.rect('.t-sheet-head h4').then((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }));
const content = (page: Page) => page.rect('#note').then((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }));

describe('a section takes the height of its sheet', () => {
	it('ignores its own size: a section that asks for full inside a half sheet stays half', async () => {
		const page = await openFixture('SheetKeepFixture', phone);
		try {
			await page.raw.click('#open');
			await settle(page);
			const half = await top(page);
			await page.raw.evaluate(() => document.querySelector<HTMLElement>('#open-one')!.click());
			await goes(page, 'One');
			await settle(page);
			expect(await top(page)).toBe(half);
		} finally {
			await page.close();
		}
	});

	it('is resized by the head, and the sheet keeps that height when it goes back', async () => {
		const page = await openFixture('SheetKeepFixture', phone);
		try {
			await section(page, 'half');
			await pull(page, await head(page), -300);
			expect(await top(page)).toBe(24);
			await page.raw.getByRole('button', { name: 'Back' }).click();
			await goes(page, 'Item');
			await settle(page);
			expect(await top(page)).toBe(24);
		} finally {
			await page.close();
		}
	});
});

describe('pulling a section down', () => {
	for (const [where, point] of [
		['the head', head],
		['its content, when it is at the top', content]
	] as const) {
		it(`closes the whole sheet from ${where} at half height: the gesture hides, it does not go back`, async () => {
			const page = await openFixture('SheetKeepFixture', phone);
			try {
				await section(page, 'half');
				await pull(page, await point(page), 300);
				await gone(page);
				expect(await page.raw.locator('.t-sheet').count()).toBe(0);
				expect((await log(page)).sort()).toEqual(['one', 'root']);
			} finally {
				await page.close();
			}
		});

		it(`goes to half from ${where} when the sheet is full, and stays in the section`, async () => {
			const page = await openFixture('SheetKeepFixture', phone);
			try {
				await section(page, 'full');
				const full = await top(page);
				await pull(page, await point(page), 300);
				expect(await page.raw.locator('.t-sheet-head h4').textContent()).toBe('One');
				expect(await top(page)).toBeGreaterThan(full + 100);
				expect(await log(page)).toEqual([]);
			} finally {
				await page.close();
			}
		});
	}

	it('closes the whole sheet from a second section at half height', async () => {
		const page = await openFixture('SheetKeepFixture', phone);
		try {
			await section(page, 'half');
			await page.raw.evaluate(() => document.querySelector<HTMLElement>('#open-two')!.click());
			await goes(page, 'Two');
			await settle(page);
			await pull(page, await head(page), 300);
			await gone(page);
			expect(await page.raw.locator('.t-sheet').count()).toBe(0);
			expect((await log(page)).sort()).toEqual(['one', 'root', 'two']);
		} finally {
			await page.close();
		}
	});

	for (const [whose, props] of [
		['the section', { dirty: true }],
		['the sheet under it', { rootDirty: true }]
	] as const) {
		it(`asks before it closes when ${whose} has unsaved changes, and closes all once they are discarded`, async () => {
			const page = await openFixture('SheetKeepFixture', { ...phone, props });
			try {
				await section(page, 'half');
				await pull(page, await head(page), 300);
				await page.raw.getByRole('alertdialog').waitFor({ timeout: 1500 }).catch(() => undefined);
				expect(await page.raw.getByRole('alertdialog').count()).toBe(1);
				expect(await page.raw.locator('.t-sheet-head h4').textContent()).toBe('One');
				expect(await log(page)).toEqual([]);
				await page.raw.getByRole('button', { name: 'Descartar' }).click();
				await gone(page);
				expect(await page.raw.locator('.t-sheet').count()).toBe(0);
				expect((await log(page)).sort()).toEqual(['one', 'root']);
			} finally {
				await page.close();
			}
		});
	}

	it('does not take the gesture from the content when it is scrolled', async () => {
		const page = await openFixture('SheetKeepFixture', phone);
		try {
			await section(page, 'full');
			await page.raw.evaluate(() => (document.querySelector('.t-sheet > .body:not([style*="none"])') as HTMLElement).scrollBy(0, 200));
			const body = await page.rect('.t-sheet > .body:not([style*="none"])');
			const before = await top(page);
			await pull(page, { x: body.left + body.width / 2, y: body.top + 120 }, 200);
			expect(await top(page)).toBe(before);
			expect(await page.raw.locator('.t-sheet-head h4').textContent()).toBe('One');
		} finally {
			await page.close();
		}
	});
});

const desktop = { width: 1024, height: 760 } as const;
const selected = (page: Page) => page.raw.evaluate(() => getSelection()!.toString());
/** The middle of the text of `selector`, not of its box, which may be wider. */
const onText = (page: Page, selector: string) =>
	page.raw.evaluate((selector) => {
		const range = document.createRange();
		range.selectNodeContents(document.querySelector(selector)!);
		const { left, top, width, height } = range.getBoundingClientRect();
		return { x: left + width / 2, y: top + height / 2 };
	}, selector);

async function opened(fixture: string, props?: Record<string, string>) {
	const page = await openFixture(fixture, { ...desktop, props });
	await page.raw.click('#open');
	await settle(page);
	return page;
}

/** A mouse that goes down and aside from the text of `selector` and comes back up before it lets go, so the sheet stays: how far it went while held. */
async function tug(page: Page, selector: string) {
	const from = await onText(page, selector);
	const rest = await top(page);
	await page.raw.mouse.move(from.x, from.y);
	await page.raw.mouse.down();
	await page.raw.mouse.move(from.x + 40, from.y + 40, { steps: 8 });
	const moved = (await top(page)) - rest;
	await page.raw.mouse.move(from.x + 40, from.y, { steps: 8 });
	await page.raw.mouse.up();
	await settle(page);
	return moved;
}

/** A mouse that sweeps across the text of `selector`. */
async function sweep(page: Page, selector: string) {
	const box = await page.rect(selector);
	const y = box.top + box.height / 2;
	await page.raw.mouse.move(box.left + 1, y);
	await page.raw.mouse.down();
	await page.raw.mouse.move(box.left + Math.min(box.width - 1, 120), y, { steps: 8 });
	await page.raw.mouse.up();
}

describe('dragging with a mouse from the head', () => {
	for (const [whose, fixture, title] of [
		['the head of Telar', 'SheetKeepFixture', '.t-sheet-head h4'],
		['the head of the product', 'SheetZonesFixture', '#head h2']
	] as const) {
		it(`selects no text of ${whose}, and moves the sheet the second time too`, async () => {
			const page = await opened(fixture);
			try {
				expect(await tug(page, title)).toBeGreaterThan(20);
				expect(await selected(page)).toBe('');
				expect(await tug(page, title)).toBeGreaterThan(20);
				expect(await selected(page)).toBe('');
			} finally {
				await page.close();
			}
		});

		it(`moves the sheet from ${whose} with all its text selected before`, async () => {
			const page = await opened(fixture);
			try {
				await page.raw.evaluate(() => getSelection()!.selectAllChildren(document.querySelector('.t-sheet')!));
				expect(await tug(page, title)).toBeGreaterThan(20);
			} finally {
				await page.close();
			}
		});
	}

	it('moves the sheet from the head of the product of a section with all its text selected before', async () => {
		const page = await opened('SheetZonesFixture', { one: 'free' });
		try {
			await page.raw.click('#to-one');
			await page.raw.locator('#one-head').waitFor();
			await settle(page);
			await page.raw.evaluate(() => getSelection()!.selectAllChildren(document.querySelector('.t-sheet')!));
			expect(await tug(page, '#one-head h2')).toBeGreaterThan(20);
		} finally {
			await page.close();
		}
	});

	it('leaves the text of the content to be selected', async () => {
		const page = await opened('SheetZonesFixture');
		try {
			await sweep(page, '#first');
			expect(await selected(page)).toContain('cambies');
		} finally {
			await page.close();
		}
	});

	it('lets a word be carried inside a title that can be written, and not one that cannot', async () => {
		const page = await opened('SheetZonesFixture');
		try {
			// The browser says that the text itself, not its element, is what the mouse carries
			const carried = (editable: boolean) =>
				page.raw.evaluate((on) => {
					const title = document.querySelector<HTMLElement>('#head h2')!;
					title.contentEditable = on ? 'true' : 'false';
					title.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, isPrimary: true, pointerType: 'mouse', pointerId: 1 }));
					const event = new DragEvent('dragstart', { bubbles: true, cancelable: true });
					title.firstChild!.dispatchEvent(event);
					title.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, isPrimary: true, pointerType: 'mouse', pointerId: 1 }));
					return !event.defaultPrevented;
				}, editable);
			expect(await carried(false)).toBe(false);
			expect(await carried(true)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('leaves the field and the button of the head of the product working', async () => {
		const page = await opened('SheetZonesFixture', { find: 'head' });
		try {
			await page.raw.click('#find');
			await page.raw.keyboard.type('abcdefgh');
			await sweep(page, '#find');
			expect(await page.raw.locator('#find').evaluate((el: HTMLInputElement) => el.value.slice(el.selectionStart!, el.selectionEnd!))).toContain('bcd');
			await page.raw.click('#head-act');
			await gone(page);
			expect(await page.raw.locator('.t-sheet').count()).toBe(0);
		} finally {
			await page.close();
		}
	});
});
