import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, currentEngine, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';

afterAll(closeHarness);

const start = (props: Record<string, string> = {}, options: OpenOptions = {}) => openFixture('ListRowsFixture', { width: 390, props: { kind: 'switch', ...props }, ...options });
const heights = (page: FixturePage) => page.raw.locator('.t-list-rows>li').evaluateAll((all) => all.map((one) => one.getBoundingClientRect().height));
const lines = (page: FixturePage) => page.raw.locator('.t-list-rows>li>:is(.t-dl-row,.t-line)').evaluateAll((all) => all.flatMap((one, at) => (getComputedStyle(one).backgroundImage === 'none' ? [] : [at])));

describe('a Switch as a row of a List', () => {
	it('is as tall as the other rows: 48, or 68 with a second line', async () => {
		const [page, detail] = [await start(), await start({ detail: '1' })];
		try {
			expect(await heights(page)).toEqual([48, 48, 48, 48, 48]);
			expect(await heights(detail)).toEqual([68, 48, 68, 68, 48]);
		} finally {
			await page.close();
			await detail.close();
		}
	});

	it('is one of its items, with its name where the others have theirs and its switch where they end', async () => {
		const page = await start({ detail: '1' });
		try {
			expect(await page.raw.getByRole('list', { name: 'Cuenta' }).getByRole('listitem').count()).toBe(5);
			expect(await page.raw.locator('.t-list-rows>:not(li)').count()).toBe(0);
			const edges = await page.raw.locator('.t-list-rows>li>*').evaluateAll((all) => all.map((one) => [one.firstElementChild!.getBoundingClientRect().left, one.lastElementChild!.getBoundingClientRect().right]));
			for (const one of edges) expect(one).toEqual(edges[1]);
			const letter = ['fontSize', 'lineHeight', 'color', 'fontWeight'];
			expect(await page.style('.t-line small', letter)).toEqual({ fontSize: '13px', lineHeight: '18px', color: (await page.style('.t-list-value', ['color'])).color, fontWeight: '400' });
		} finally {
			await page.close();
		}
	});

	it('changes with a touch on any part of its row', async () => {
		const page = await start({}, { touch: true });
		try {
			const box = await page.rect('.t-list-rows>li>.t-line');
			await page.raw.touchscreen.tap(box.left + 60, box.top + 1);
			await expect.poll(() => page.attribute('.telar', 'data-on')).toBe('true');
			await page.raw.touchscreen.tap(box.left + 60, box.bottom - 1);
			await expect.poll(() => page.attribute('.telar', 'data-on')).toBe('false');
		} finally {
			await page.close();
		}
	});

	it('has the line of any row, which hides next to the one that is touched', async () => {
		const page = await start();
		try {
			expect(await lines(page)).toEqual([1, 2, 3, 4]);
			await page.raw.getByRole('link', { name: 'Perfil' }).hover();
			await page.settled();
			expect(await lines(page)).toEqual([3, 4]);
		} finally {
			await page.close();
		}
	});

	it('grows only for its error', async () => {
		const page = await start({ error: 'No se guardó. Prueba otra vez.' });
		try {
			await page.settled();
			// The 18 of its line and the 2 over it
			expect(await heights(page)).toEqual([68, 48, 48, 48, 48]);
		} finally {
			await page.close();
		}
	});

	// WebKit has no forced colors to emulate
	it.skipIf(currentEngine() === 'webkit')('has its border and its height with forced colors', async () => {
		const page = await start({}, { prepare: (raw) => raw.emulateMedia({ forcedColors: 'active' }) });
		try {
			expect(await heights(page)).toEqual([48, 48, 48, 48, 48]);
			expect(await page.raw.locator('.t-list-rows>li>*').evaluateAll((all) => all.map((one) => getComputedStyle(one).borderTopWidth))).toEqual(['0px', '1px', '1px', '1px', '1px']);
		} finally {
			await page.close();
		}
	});
});
