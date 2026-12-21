import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

/** Where each part of the manual starts and ends across the screen, rounded to the pixel. */
const layout = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const span = (selector: string) => {
			const box = document.querySelector(selector)?.getBoundingClientRect();
			return box ? [Math.round(box.left), Math.round(box.right)] : null;
		};
		const parts = [...document.querySelectorAll('header.t-topbar > *')];
		return {
			bar: span('header.t-topbar'),
			brand: span('.t-topbar-brand')![0],
			lastButton: Math.round(parts[parts.length - 1].getBoundingClientRect().right),
			menu: span('.body > .menu'),
			page: span('.main'),
			contents: span('aside.toc'),
			foot: span('.foot')
		};
	});

describe('the manual on a screen up to the width of its block', () => {
	for (const [width, page, contents] of [
		[1440, [344, 1144], [1192, 1416]],
		[1460, [344, 1164], [1212, 1436]]
	] as const) {
		it(`looks as in v0.13.0, from edge to edge (${width})`, async () => {
			const manual = await openManual('components/buttons', { width, height: 900 });
			try {
				expect(await layout(manual)).toEqual({ bar: [0, width], brand: 24, lastButton: width - 24, menu: [24, 296], page, contents, foot: [0, width] });
			} finally {
				await manual.close();
			}
		}, 60000);
	}
});

describe('the manual on a phone', () => {
	it('looks as in v0.13.0: the compact bar, no menu beside the page, and the page and the footer inside 16 of each edge', async () => {
		const manual = await openManual('components/buttons', { width: 390, height: 844, touch: true });
		try {
			expect(await layout(manual)).toEqual({ bar: [0, 390], brand: 60, lastButton: 382, menu: null, page: [16, 374], contents: null, foot: [0, 390] });
			expect(await manual.raw.evaluate(() => document.querySelector('header.t-topbar')!.getBoundingClientRect().height)).toBe(56);
			const footer = await manual.raw.locator('.foot footer').boundingBox();
			expect([Math.round(footer!.x), Math.round(footer!.x + footer!.width)]).toEqual([16, 374]);
		} finally {
			await manual.close();
		}
	}, 60000);
});

const WIDE = { width: 2560, height: 1200 };

describe('a page of the manual without "En esta página", on a wide screen', () => {
	it('keeps the menu, the brand and the page where a page with it puts them, with that column empty', async () => {
		const withContents = await openManual('components/buttons', WIDE);
		const without = await openManual('foundations/no-such-page', WIDE);
		try {
			const a = await layout(withContents);
			const b = await layout(without);
			expect(b.contents).toBeNull();
			expect({ menu: b.menu, brand: b.brand, page: b.page![0], lastButton: b.lastButton }).toEqual({ menu: a.menu, brand: a.brand, page: a.page![0], lastButton: a.lastButton });
		} finally {
			await withContents.close();
			await without.close();
		}
	}, 60000);
});

describe('the manual on a screen wider than its block', () => {
	it('puts the menu, the page and "En esta página" in one block of 1412, centered with the same room on each side', async () => {
		const manual = await openManual('components/buttons', WIDE);
		try {
			const { menu, page, contents } = await layout(manual);
			expect(menu).toEqual([574, 846]);
			expect(page).toEqual([894, 1714]);
			expect(contents).toEqual([1762, 1986]);
			expect(menu![0]).toBe(2560 - contents![1]);
		} finally {
			await manual.close();
		}
	}, 60000);
});

describe('the top bar of the manual on a screen wider than its block', () => {
	it('lays its ground and its line from edge to edge, with the brand where the menu starts and the last button where "En esta página" ends', async () => {
		const manual = await openManual('components/buttons', WIDE);
		try {
			const { bar, brand, lastButton, menu, contents } = await layout(manual);
			expect(bar).toEqual([0, 2560]);
			expect(await manual.raw.evaluate(() => getComputedStyle(document.querySelector('header.t-topbar')!).borderBottomWidth)).toBe('1px');
			expect(brand).toBe(menu![0]);
			expect(lastButton).toBe(contents![1]);
		} finally {
			await manual.close();
		}
	}, 60000);
});

describe('the footer of the manual on a screen wider than its block', () => {
	it('has the width of the block and lines up with it', async () => {
		const manual = await openManual('components/buttons', WIDE);
		try {
			const { foot, menu, contents } = await layout(manual);
			const footer = await manual.raw.locator('.foot footer').boundingBox();
			expect([Math.round(footer!.x), Math.round(footer!.x + footer!.width)]).toEqual([menu![0], contents![1]]);
			expect(foot).toEqual([550, 2010]);
		} finally {
			await manual.close();
		}
	}, 60000);
});
