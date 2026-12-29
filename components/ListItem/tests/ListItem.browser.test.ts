import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, currentEngine, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';

afterAll(closeHarness);

const start = (props: Record<string, string> = {}, options: OpenOptions = {}) => openFixture('ListRowsFixture', { width: 390, props, ...options });
const row = (page: FixturePage, at: number) => page.raw.locator('li>*').nth(at);
const heights = (page: FixturePage) => page.raw.locator('li').evaluateAll((all) => all.map((one) => one.getBoundingClientRect().height));
const look = (page: FixturePage, at: number, names = ['backgroundColor', 'backgroundImage', 'boxShadow', 'color', 'cursor', 'opacity']) =>
	row(page, at).evaluate((one, names) => Object.fromEntries(names.map((name) => [name, getComputedStyle(one)[name as 'color']])), names);

describe('the size of a ListItem', () => {
	it.each(['open', 'fact', 'off'])('is 48 when it is of the kind %s', async (kind) => {
		const page = await start({ kind });
		try {
			expect(new Set(await heights(page))).toEqual(new Set([48]));
		} finally {
			await page.close();
		}
	});

	it('is 68 with a second line', async () => {
		const [page, fact] = [await start({ detail: '1' }), await start({ kind: 'fact', detail: '1' })];
		try {
			expect(await heights(page)).toEqual([68, 68, 68]);
			expect(await heights(fact)).toEqual([48, 68, 48]);
			expect(await page.style('small', ['fontSize', 'lineHeight'])).toEqual({ fontSize: '13px', lineHeight: '18px' });
		} finally {
			await page.close();
			await fact.close();
		}
	});
});

describe('a ListItem that opens something', () => {
	it('is a link or a button, touched from its first pixel to its last one, with its arrow at the end', async () => {
		const page = await start({}, { touch: true });
		try {
			expect(await page.raw.getByRole('link').evaluateAll((all) => all.map((one) => one.textContent!.trim()))).toEqual(['Perfil', 'Contraseña']);
			expect(await page.raw.getByRole('button', { name: 'Idioma Español', exact: true }).count()).toBe(1);
			const list = await page.rect('ul');
			for (const at of [0, 1, 2]) {
				const box = (await row(page, at).boundingBox())!;
				expect([box.x, box.width]).toEqual([list.left + 8, list.width - 16]);
				const arrow = (await row(page, at).locator('svg').boundingBox())!;
				expect([arrow.width, box.x + box.width - arrow.x - arrow.width]).toEqual([20, 8]);
				expect(await row(page, at).evaluate((one) => one.lastElementChild!.matches('svg[aria-hidden="true"]'))).toBe(true);
			}
			const middle = (await row(page, 1).boundingBox())!;
			// Its corners are round: the edges are touched by their middle
			for (const [x, y] of [[1, 24], [middle.width - 1, 24], [middle.width / 2, middle.height - 1]]) await page.raw.touchscreen.tap(middle.x + x, middle.y + y);
			const first = (await row(page, 0).boundingBox())!;
			await page.raw.touchscreen.tap(first.x + first.width / 2, first.y + 1);
			await expect.poll(() => page.attribute('.telar', 'data-touched')).toBe('idioma idioma idioma #perfil');
		} finally {
			await page.close();
		}
	});

	it('opens with the keyboard', async () => {
		const page = await start();
		try {
			await page.raw.getByRole('button').focus();
			await page.raw.keyboard.press('Enter');
			await page.raw.getByRole('link', { name: 'Contraseña' }).focus();
			await page.raw.keyboard.press('Enter');
			await expect.poll(() => page.attribute('.telar', 'data-touched')).toBe('idioma #contrasena');
		} finally {
			await page.close();
		}
	});
});

describe('a ListItem that only says something', () => {
	it.each(['light', 'dark'] as const)('has no arrow and does not change when it is pointed at or pressed, in %s', async (theme) => {
		const page = await start({ kind: 'fact' }, { theme });
		try {
			expect(await page.raw.locator('li svg, li a, li button').count()).toBe(0);
			const before = [await look(page, 1), await look(page, 2)];
			expect(before[0].backgroundImage).toContain('gradient');
			await row(page, 1).hover();
			await page.settled();
			expect([await look(page, 1), await look(page, 2)]).toEqual(before);
			await page.raw.mouse.down();
			await page.settled();
			expect([await look(page, 1), await look(page, 2)]).toEqual(before);
		} finally {
			await page.close();
		}
	});
});

describe('the line between two rows', () => {
	it.each(['open', 'fact'])('goes from edge to edge of what they say, and not over the first one, with the kind %s', async (kind) => {
		const page = await start({ kind });
		try {
			const names = ['backgroundImage', 'backgroundSize', 'backgroundPosition', 'backgroundRepeat'];
			expect((await look(page, 0, names)).backgroundImage).toBe('none');
			for (const at of [1, 2]) {
				const line = await look(page, at, names);
				expect(line.backgroundImage).toContain('gradient');
				expect(line).toMatchObject({ backgroundSize: 'calc(100% - 16px) 1px', backgroundPosition: '8px 0px', backgroundRepeat: 'no-repeat' });
			}
			// It starts with the name and ends with what is last in the row
			const box = (await row(page, 1).boundingBox())!;
			const [first, last] = await row(page, 1).evaluate((one) => [one.firstElementChild!.getBoundingClientRect().left, one.lastElementChild!.getBoundingClientRect().right]);
			expect([first - box.x, box.x + box.width - last]).toEqual([8, 8]);
		} finally {
			await page.close();
		}
	});

	// WebKit has no forced colors to emulate
	it.skipIf(currentEngine() === 'webkit')('is a border with forced colors', async () => {
		const page = await start({}, { prepare: (raw) => raw.emulateMedia({ forcedColors: 'active' }) });
		try {
			expect([(await look(page, 0, ['borderTopWidth'])).borderTopWidth, (await look(page, 1, ['borderTopWidth'])).borderTopWidth]).toEqual(['0px', '1px']);
			expect(await heights(page)).toEqual([48, 48, 48]);
		} finally {
			await page.close();
		}
	});
});

describe('a ListItem that is off', () => {
	it.each(['light', 'dark'])('looks as a Switch that is off, with its line whole, in %s', async (theme) => {
		const [page, other] = await Promise.all([start({ kind: 'off', theme }), start({ kind: 'switch', theme })]);
		try {
			const looks = (from: FixturePage, name: string) => from.raw.locator('li>*', { hasText: name }).evaluate((one) => [getComputedStyle(one.querySelector('span')!).color, getComputedStyle(one).opacity, getComputedStyle(one).backgroundImage]);
			const off = await looks(other, 'Sonido');
			for (const name of ['Idioma', 'Avisos']) expect(await looks(page, name)).toEqual(off);
			// Its arrow says less than the one of a row that opens
			const arrows = await page.raw.locator('li>*>.t-ico').evaluateAll((all) => all.map((one) => getComputedStyle(one).color));
			expect(arrows[1]).toBe(arrows[2]);
			expect(arrows[1]).not.toBe(arrows[0]);
		} finally {
			await Promise.all([page.close(), other.close()]);
		}
	});

	it('looks off and is not touched, nor with the keyboard', async () => {
		const page = await start({ kind: 'off' });
		try {
			for (const at of [1, 2]) expect((await look(page, at, ['color'])).color).not.toBe((await look(page, 0, ['color'])).color);
			for (const role of ['link', 'button'] as const) expect(await page.raw.getByRole(role, { disabled: true }).count()).toBe(1);
			for (const at of [1, 2]) {
				const box = (await row(page, at).boundingBox())!;
				await page.raw.mouse.click(box.x + 40, box.y + 24);
				await page.settled();
				expect((await look(page, at)).backgroundColor).toBe('rgba(0, 0, 0, 0)');
			}
			// From the first one, the next one that answers is the last one
			await page.raw.locator('a').first().focus();
			await page.raw.keyboard.press(currentEngine() === 'webkit' ? 'Alt+Tab' : 'Tab');
			expect(await page.raw.evaluate(() => document.activeElement!.textContent!.trim())).toBe('Contraseña');
			expect(await page.attribute('.telar', 'data-touched')).toBe('');
		} finally {
			await page.close();
		}
	});
});

it.each([320, 390])('breaks a long text with no spaces and never scrolls the page sideways, at %i', async (width) => {
	const page = await start({ kind: 'long' }, { width });
	try {
		expect(await page.raw.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
		const inside = await page.raw.locator('li>*').evaluateAll((all) => all.every((one) => [...one.children].every((part) => part.getBoundingClientRect().right <= one.getBoundingClientRect().right - 7.5 && part.scrollWidth <= part.clientWidth + 1)));
		expect(inside).toBe(true);
	} finally {
		await page.close();
	}
});
