import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const layers = [
	{ name: 'sheet', open: '#open-sheet', first: '.t-sheet-head button' },
	{ name: 'dialog', open: '#open-dialog', first: '.t-dialog .t-btn--primary' },
	{ name: 'destructive dialog', open: '#open-destructive', first: '.t-dialog .t-btn--text' },
	{ name: 'action sheet', open: '#open-actions', first: '.t-actsheet [data-initial]' }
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
	it('keeps Cancel focused as a text button, with no ring until the keyboard is used', async () => {
		const page = await openFixture('FocusFixture', { touch: true });
		try {
			await open(page, 'tap', '#open-destructive', '.t-dialog .t-btn--text');
			const before = await ring(page);
			expect(before.is).toContain('t-btn--text');
			expect(before.drawn).toBe(false);
			await page.raw.keyboard.press('Shift');
			expect((await ring(page)).drawn).toBe(true);
		} finally {
			await page.close();
		}
	});
});
