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
