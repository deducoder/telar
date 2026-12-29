import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';

afterAll(closeHarness);

const start = (kind: string, props: Record<string, string> = {}, options: OpenOptions = {}) => openFixture('ListRowsFixture', { width: 390, height: 700, props: { kind, ...props }, ...options });
const heights = (page: FixturePage) => page.raw.locator('.t-list-rows>li').evaluateAll((all) => all.map((one) => one.getBoundingClientRect().height));
const boxes = (page: FixturePage, selector: string) => page.raw.locator(selector).evaluateAll((all) => all.map((one) => { const { left, right, top, bottom, width, height } = one.getBoundingClientRect(); return { left, right, middle: (top + bottom) / 2, width, height }; }));
const wide = (page: FixturePage) => page.raw.evaluate(() => document.documentElement.scrollWidth);

describe('what a ListItem has at its start', () => {
	it.each([
		['symbol', '.t-list-start>.t-ico', 24],
		['avatar', '.t-avatar', 48],
		['small', '.t-avatar', 32]
	])('is a %s before its name, the same in a row that opens and in one that does not', async (kind, piece, size) => {
		for (const [detail, height] of [['', 48], ['1', 68]] as const) {
			// The large avatar goes with a second line
			if (kind === 'avatar' && !detail) continue;
			const page = await start(kind, { detail });
			try {
				expect(await heights(page)).toEqual([height, height, height]);
				const [rows, pieces, names] = [await boxes(page, '.t-dl-row'), await boxes(page, piece), await boxes(page, '.t-list-text')];
				expect(pieces.length).toBe(3);
				rows.forEach((row, at) => {
					expect([pieces[at].width, pieces[at].height, pieces[at].left - row.left, names[at].left - pieces[at].right]).toEqual([size, size, 8, 16]);
					expect(pieces[at].middle).toBeCloseTo(row.middle, 1);
				});
				expect(await page.raw.getByRole('listitem').first().getByText('Ana Ruiz').count()).toBe(1);
			} finally {
				await page.close();
			}
		}
	});

	it('is a symbol in the color of a second line', async () => {
		const page = await start('symbol', { detail: '1' });
		try {
			for (const one of ['li:first-child .t-list-start>.t-ico', 'li:last-child .t-list-start>.t-ico']) expect(await page.style(one, ['color'])).toEqual(await page.style('small', ['color']));
		} finally {
			await page.close();
		}
	});
});

describe('what a ListItem has at its end', () => {
	it('is a badge before the arrow, or a button in one that opens nothing, and no row grows', async () => {
		const page = await start('end', { detail: '1' });
		try {
			expect(await heights(page)).toEqual([68, 48, 48, 48]);
			const [rows, badges] = [await boxes(page, '.t-dl-row'), await boxes(page, '.t-badge')];
			const arrows = await boxes(page, 'a>svg:last-child');
			expect([badges[0].right, badges[1].right]).toEqual([arrows[0].left - 16, arrows[1].left - 16]);
			expect(badges[2].right).toBe(rows[2].right - 8);
			// Its value goes before it
			expect((await boxes(page, '.t-list-value'))[0].right).toBe(badges[2].left - 16);
			const button = (await boxes(page, 'li:last-child button'))[0];
			expect([button.width, button.height, button.right]).toEqual([44, 44, rows[3].right - 8]);
			// Nor does what goes before it take the room of the name
			const [person, name, value] = [(await boxes(page, 'li:last-child .t-avatar'))[0], (await boxes(page, 'li:last-child .t-list-text'))[0], (await boxes(page, 'li:last-child .t-list-value'))[0]];
			expect([person.left - rows[3].left, name.left - person.right, value.left - name.right, button.left - value.right]).toEqual([8, 16, 16, 16]);
			expect(value.width).toBeLessThan(60);
			await page.raw.getByRole('button', { name: 'Quitar a Ana Ruiz' }).click();
			expect(await page.attribute('.telar', 'data-touched')).toBe('quitar');
		} finally {
			await page.close();
		}
	});

	it.each([320, 390])('leaves a long name its room next to a badge, at %i', async (width) => {
		const page = await start('end', { long: '1' }, { width });
		try {
			expect(await wide(page)).toBe(width);
			const [name, badge, arrow] = [(await boxes(page, '.t-list-text'))[1], (await boxes(page, '.t-badge'))[1], (await boxes(page, 'a>svg:last-child'))[1]];
			expect(name.width).toBeGreaterThan(100);
			expect([badge.left - name.right, arrow.left - badge.right]).toEqual([16, 16]);
			// With room for both, the word of the badge is whole
			if (width === 390) expect(await page.raw.locator('.t-badge').nth(1).evaluate((one) => one.scrollWidth <= one.clientWidth)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it.each([320, 390])('keeps its badge and its arrow in the row next to a long value, at %i', async (width) => {
		const page = await start('both', {}, { width });
		try {
			expect(await wide(page)).toBe(width);
			const [rows, names, values, badges, arrows] = await Promise.all(['.t-dl-row', '.t-list-text', '.t-list-value', '.t-badge', 'a>svg:last-child'].map((parts) => boxes(page, parts)));
			for (const at of [0, 1]) {
				expect(arrows[at].right).toBe(rows[at].right - 8);
				// Three long texts do not fit at 320: the badge is cut there, and still seen
				expect(badges[at].width).toBeGreaterThan(30);
				expect(values[at].width).toBeGreaterThan(30);
				expect(names[at].width).toBeGreaterThan(30);
				expect(values[at].left).toBeGreaterThanOrEqual(names[at].right);
			}
			// One that fits is not cut nor broken
			expect(await page.raw.locator('.t-badge').nth(1).evaluate((one) => one.scrollWidth <= one.clientWidth)).toBe(true);
			expect(values[1].height).toBeLessThan(30);
		} finally {
			await page.close();
		}
	});
});

describe('a ListItem with a loose Select', () => {
	it.each([['', 48], ['1', 68]] as const)('has its name at the left and its value where a switch ends, with a second line or not: %s', async (detail, height) => {
		const page = await start('select', { detail });
		try {
			expect(await heights(page)).toEqual([height, height, 48]);
			const [control, sw, names, row] = [(await boxes(page, '.t-select'))[0], (await boxes(page, '.t-switch'))[0], await boxes(page, '.t-line>span,.t-list-text'), (await boxes(page, '.t-dl-row'))[0]];
			expect(control.right).toBe(sw.right);
			expect(control.height).toBe(44);
			expect(control.middle).toBeCloseTo(row.middle, 1);
			expect(names[1].left).toBe(names[0].left);
			expect(names[1].right).toBeLessThanOrEqual(control.left);
			await page.raw.getByRole('combobox', { name: 'Resumen' }).selectOption('week');
			expect(await page.attribute('.telar', 'data-often')).toBe('week');
			await page.settled();
			expect((await boxes(page, '.t-select'))[0].right).toBe(sw.right);
		} finally {
			await page.close();
		}
	});

	it('opens its list from the end of its row', async () => {
		const page = await start('select');
		try {
			// Where the browser draws the list of Telar
			if (!(await page.raw.evaluate(() => CSS.supports('appearance', 'base-select')))) return;
			await page.raw.getByRole('combobox').click();
			await page.settled();
			const [option] = await boxes(page, 'option:not([hidden])');
			// Its rows are 9 inside it
			expect(option.right + 9).toBeCloseTo((await boxes(page, '.t-select'))[0].right, 0);
		} finally {
			await page.close();
		}
	});

	it('does not change when it is pointed at or pressed, nor when its Select has the focus', async () => {
		const page = await start('select');
		try {
			const look = () => page.style('.t-dl-row', ['backgroundColor', 'backgroundImage', 'boxShadow']);
			const before = await look();
			const at = (await page.raw.locator('.t-dl-row').first().boundingBox())!;
			await page.raw.mouse.move(at.x + 20, at.y + 24);
			await page.raw.mouse.down();
			await page.settled();
			expect(await look()).toEqual(before);
			await page.raw.mouse.up();
			await page.raw.getByRole('combobox').focus();
			expect(await look()).toEqual(before);
		} finally {
			await page.close();
		}
	});

	it.each([320, 390])('breaks a long name and cuts a long value, and the page never scrolls sideways, at %i', async (width) => {
		const page = await start('select', { long: '1', detail: '1' }, { width });
		try {
			expect(await wide(page)).toBe(width);
			const [control, sw, name] = [(await boxes(page, '.t-select'))[0], (await boxes(page, '.t-switch'))[0], (await boxes(page, '.t-list-text'))[0]];
			expect(control.right).toBe(sw.right);
			expect(name.right).toBeLessThanOrEqual(control.left);
			expect(name.width).toBeGreaterThan(80);
		} finally {
			await page.close();
		}
	});
});
