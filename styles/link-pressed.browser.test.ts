import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

/** The most a test of a page kept busy may take: each look waits for frames that a busy page draws far apart. */
const LOADED = 120_000;

type Page = Awaited<ReturnType<typeof openFixture>>;

const CLEAR = 'rgba(0, 0, 0, 0)';

/** The color the browser computes for a background written with tokens, to compare with what a piece paints. */
const paint = (page: Page, value: string) =>
	page.raw.evaluate((value) => {
		const probe = document.createElement('i');
		probe.style.background = value;
		document.querySelector('.telar')!.append(probe);
		const color = getComputedStyle(probe).backgroundColor;
		probe.remove();
		return color;
	}, value);

/** A share of the text color over a base. */
const mark = (share: number, base = 'transparent') => `color-mix(in srgb, var(--text) ${share}%, ${base})`;

const background = async (page: Page, selector: string) => (await page.style(selector, ['backgroundColor'])).backgroundColor;

const size = (page: Page, selector: string) => page.raw.locator(selector).evaluate((el) => [el.getBoundingClientRect().width, el.getBoundingClientRect().height, getComputedStyle(el).borderRadius]);

/** What the piece paints while the mouse holds the button down, and its size then. It leaves without releasing over it, so nothing is followed. */
async function held(page: Page, selector: string) {
	await page.raw.hover(selector);
	await page.raw.mouse.down();
	await page.settled();
	const seen = { color: await background(page, selector), size: await size(page, selector), shadow: (await page.style(selector, ['boxShadow'])).boxShadow };
	await page.raw.mouse.move(1, 1);
	await page.raw.mouse.up();
	await page.settled();
	return seen;
}

async function over(page: Page, selector: string) {
	await page.raw.hover(selector);
	await page.settled();
	const color = await background(page, selector);
	await page.raw.mouse.move(1, 1);
	await page.settled();
	return color;
}

/** The ring of the link that has the focus after moving to it with the keyboard. */
async function ring(page: Page, id: string) {
	await page.raw.evaluate((id) => {
		const all = [...document.querySelectorAll<HTMLElement>('a[href]')];
		const before = all[all.findIndex((one) => one.id === id) - 1];
		if (before) before.focus();
		else (document.activeElement as HTMLElement | null)?.blur();
	}, id);
	// WebKit skips links with Tab alone
	await page.raw.keyboard.press(page.engine === 'webkit' ? 'Alt+Tab' : 'Tab');
	expect(await page.raw.evaluate(() => document.activeElement?.id)).toBe(id);
	return page.style(`#${id}`, ['outlineStyle', 'outlineWidth', 'outlineOffset']);
}

/** Telar's ring of 1.5 as this browser computes it (Chromium rounds it to whole pixels on a screen of one dot per pixel), inside or outside the piece. */
const telarRing = (page: Page, offset: '-1.5px' | '2px') =>
	page.raw.evaluate((offset) => {
		const probe = document.createElement('i');
		probe.style.cssText = `outline:1.5px solid;outline-offset:${offset}`;
		document.querySelector('.telar')!.append(probe);
		const { outlineStyle, outlineWidth, outlineOffset } = getComputedStyle(probe);
		probe.remove();
		return { outlineStyle, outlineWidth, outlineOffset };
	}, offset);

const open = (theme: string, touch = false, busy = 0) => openFixture('PressedLinksFixture', { theme: theme as 'light', touch, width: 390, height: 900, busy });

describe.each(behaviorThemes)('the link being pressed in %s', (theme) => {
	// The page is also kept busy at each frame, as a loaded machine does: its transitions start late and its frames come far apart
	it.each([0, 250])('is marked in the side navigation without changing shape, the page that is open too (page busy %i ms)', { timeout: LOADED }, async (busy) => {
		const page = await open(theme, false, busy);
		try {
			for (const [one, base] of [['#side', 'transparent'], ['#side-current', 'var(--accent-tint)']]) {
				const rest = await size(page, one);
				const pressed = await held(page, one);
				expect(pressed.color, one).toBe(await paint(page, mark(12, base)));
				expect(pressed.size, one).toEqual(rest);
			}
		} finally {
			await page.close();
		}
	});

	it('shows a softer mark under a pointer in the side navigation, and none on the page that is open', async () => {
		const page = await open(theme);
		try {
			expect(await background(page, '#side')).toBe(CLEAR);
			expect(await over(page, '#side')).toBe(await paint(page, mark(6)));
			expect(await over(page, '#side-current')).toBe(await paint(page, 'var(--accent-tint)'));
		} finally {
			await page.close();
		}
	});

	it('draws the whole ring of a link of the side navigation inside it, and none where the product asks for quiet', async () => {
		const page = await open(theme);
		try {
			expect(await ring(page, 'side')).toEqual(await telarRing(page, '-1.5px'));
			expect((await ring(page, 'side-quiet')).outlineStyle).toBe('none');
		} finally {
			await page.close();
		}
	});

	it('is marked in the contents of a page, as a list and in a sheet, the section on screen too', async () => {
		const page = await open(theme);
		try {
			for (const one of ['#toc', '#toc-current', '#sheet', '#sheet-current']) {
				const rest = await size(page, one);
				const pressed = await held(page, one);
				expect(pressed.color, one).toBe(await paint(page, mark(12)));
				expect(pressed.size.slice(0, 2), one).toEqual(rest.slice(0, 2));
				// The line at the left stays straight and the mark is rounded away from it
				expect(pressed.size[2], one).toBe('0px 8px 8px 0px');
			}
		} finally {
			await page.close();
		}
	});

	it('shows a softer mark under a pointer in the contents of a page', async () => {
		const page = await open(theme);
		try {
			for (const one of ['#toc', '#sheet']) {
				expect(await background(page, one)).toBe(CLEAR);
				expect(await over(page, one), one).toBe(await paint(page, mark(6)));
			}
		} finally {
			await page.close();
		}
	});

	it('draws the whole ring of a link of the contents inside it, and none where the product asks for quiet', async () => {
		const page = await open(theme);
		try {
			expect(await ring(page, 'toc')).toEqual(await telarRing(page, '-1.5px'));
			expect((await ring(page, 'toc-quiet')).outlineStyle).toBe('none');
		} finally {
			await page.close();
		}
	});

	/** The mix every row of an opaque color of Telar takes toward its state. */
	const toward = (base: string, keep: number) => `color-mix(in srgb, ${base} ${keep}%, var(--state-to))`;

	it('is marked on a tracker and on a wide row without changing shape, the chosen row too with its edge', async () => {
		const page = await open(theme);
		try {
			for (const [one, color] of [
				['#tracker', mark(12, 'var(--surface-raised)')],
				['#tracker-ready', mark(12, 'var(--surface-raised)')],
				['#wide', toward('var(--surface-alt)', 88)],
				['#wide-current', toward('var(--accent-tint)', 88)]
			]) {
				const rest = await size(page, one);
				const { boxShadow } = await page.style(one, ['boxShadow']);
				const pressed = await held(page, one);
				expect(pressed.color, one).toBe(await paint(page, color));
				expect(pressed.size, one).toEqual(rest);
				expect(pressed.shadow, one).toBe(boxShadow);
			}
		} finally {
			await page.close();
		}
	});

	it('shows a softer mark under a pointer on a tracker and on a wide row, and none on the chosen row', async () => {
		const page = await open(theme);
		try {
			expect(await over(page, '#tracker')).toBe(await paint(page, mark(6, 'var(--surface-raised)')));
			expect(await over(page, '#wide')).toBe(await paint(page, toward('var(--surface-alt)', 94)));
			expect(await over(page, '#wide-current')).toBe(await paint(page, 'var(--accent-tint)'));
		} finally {
			await page.close();
		}
	});

	it('draws the whole ring around a tracker and a wide row, and none where the product asks for quiet', async () => {
		const page = await open(theme);
		try {
			for (const one of ['tracker', 'wide']) {
				expect(await ring(page, one), one).toEqual(await telarRing(page, '2px'));
				expect((await ring(page, `${one}-quiet`)).outlineStyle, one).toBe('none');
			}
		} finally {
			await page.close();
		}
	});
});
