import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const layers = [
	{ name: 'sheet', open: '#open-sheet', first: '.t-sheet-head button' },
	{ name: 'dialog', open: '#open-dialog', first: '.t-dialog .t-btn--primary' },
	{ name: 'destructive dialog', open: '#open-destructive', first: '.t-dialog .t-btn--secondary' },
	{ name: 'sheet with the actions of the product', open: '#open-actions', first: '.t-sheet [data-initial]' }
];

// What the focused control draws: an outline of none is no ring, in either engine
const ring = (page: FixturePage) =>
	page.evaluate(() => {
		const el = document.activeElement as HTMLElement;
		return { is: el.className, drawn: getComputedStyle(el).outlineStyle !== 'none' };
	});

// A finger or a mouse on Safari of an iPhone does not focus the button that opens the layer, so the layer's own focus is the first one
const withoutFocusOnPress = (page: FixturePage) =>
	page.evaluate(() => document.addEventListener('mousedown', (event) => event.preventDefault(), true));

const open = async (page: FixturePage, how: 'click' | 'tap' | 'keyboard', opener: string, first: string) => {
	await withoutFocusOnPress(page);
	if (how === 'click') await page.raw.click(opener);
	else if (how === 'tap') await page.raw.tap(opener);
	else {
		await page.raw.focus(opener);
		await page.raw.keyboard.press('Enter');
	}
	await page.raw.waitForSelector(first);
	await page.raw.waitForFunction((selector) => document.activeElement === document.querySelector(selector), first);
};

describe.each(layers)('$name opened by', ({ open: opener, first }) => {
	for (const how of ['click', 'tap'] as const) {
		it(`${how} focuses its first control without the ring`, async () => {
			const page = await openFixture('FocusFixture', { touch: how === 'tap' });
			try {
				await open(page, how, opener, first);
				expect((await ring(page)).drawn).toBe(false);
			} finally {
				await page.close();
			}
		});
	}

	it('a key after opening it shows the ring on the focused control', async () => {
		const page = await openFixture('FocusFixture');
		try {
			await open(page, 'click', opener, first);
			await page.raw.keyboard.press('Shift');
			expect((await ring(page)).drawn).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('the keyboard shows the ring from the moment it opens', async () => {
		const page = await openFixture('FocusFixture');
		try {
			await open(page, 'keyboard', opener, first);
			expect((await ring(page)).drawn).toBe(true);
		} finally {
			await page.close();
		}
	});
});

describe('a sheet that is open when the page loads', () => {
	it('focuses its first control without the ring', async () => {
		const page = await openFixture('FocusFixture', { props: { loaded: 'sheet' } });
		try {
			await page.raw.waitForFunction(() => document.activeElement === document.querySelector('.t-sheet-head button'));
			expect((await ring(page)).drawn).toBe(false);
		} finally {
			await page.close();
		}
	});
});

describe('the destructive dialog', () => {
	it('keeps Cancel focused as a secondary button, with no ring until the keyboard is used', async () => {
		const page = await openFixture('FocusFixture', { touch: true });
		try {
			await open(page, 'tap', '#open-destructive', '.t-dialog .t-btn--secondary');
			const before = await ring(page);
			expect(before.is).toContain('t-btn--secondary');
			expect(before.drawn).toBe(false);
			await page.raw.keyboard.press('Shift');
			expect((await ring(page)).drawn).toBe(true);
		} finally {
			await page.close();
		}
	});
});

describe('a sheet of a phone that opens on a field', () => {
	// What the field shows at the moment it is focused: Safari of an iPhone opens its keyboard then, and scrolls the screen
	// to a field that is not on it
	const record = (page: FixturePage) =>
		page.evaluate(() => {
			const focus = HTMLElement.prototype.focus;
			HTMLElement.prototype.focus = function (options) {
				if (this.id === 'query') {
					const box = this.getBoundingClientRect();
					(window as unknown as { __focused: unknown }).__focused = { onScreen: box.top >= 0 && box.bottom <= innerHeight, preventScroll: options?.preventScroll === true };
				}
				focus.call(this, options);
			};
		});

	for (const engine of ['chromium', 'webkit'] as const) {
		it(`focuses it where the sheet ends and not below the screen where it starts, and the sheet still rises (${engine})`, async () => {
			const page = await openFixture('SheetSearchFixture', { engine, width: 390, height: 844, touch: true });
			try {
				await page.raw.evaluate(() => scrollTo(0, 400));
				await record(page);
				await page.raw.tap('#open');
				await page.raw.waitForFunction(() => document.activeElement?.id === 'query');
				expect(await page.evaluate(() => (window as unknown as { __focused: unknown }).__focused)).toEqual({ onScreen: true, preventScroll: true });
				// It is still on its way up from below, with nothing of what held it in place for the focus left behind
				const sheet = () => page.evaluate(() => {
					const sheet = document.querySelector<HTMLElement>('.t-sheet')!;
					return { moving: sheet.getAnimations().length > 0, held: sheet.style.translate, top: Math.round(sheet.getBoundingClientRect().top) };
				});
				expect(await sheet()).toMatchObject({ moving: true, held: '' });
				await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
				expect(await sheet()).toEqual({ moving: false, held: '', top: 24 });
				await page.raw.tap('.t-sheet-head button');
				await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
				expect(await page.evaluate(() => scrollY)).toBe(400);
			} finally {
				await page.close();
			}
		});
	}
});

describe('Tab in a layer whose title has the focus', () => {
	it.each([
		['Shift+Tab', 'goes to its last control'],
		['Tab', 'goes to its first control']
	])('%s stays in the layer and %s', async (keys) => {
		const page = await openFixture('DialogAskFixture', { width: 1280, height: 800, props: { destructive: 'yes', alone: 'yes' } });
		try {
			await page.raw.focus('#ask');
			await page.raw.keyboard.press('Enter');
			await page.raw.waitForFunction(() => document.activeElement?.tagName === 'H4');
			await page.raw.keyboard.press(keys);
			expect(await page.raw.evaluate(() => document.activeElement!.textContent)).toBe('Eliminar');
		} finally {
			await page.close();
		}
	});
});
