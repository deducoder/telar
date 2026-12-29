import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openFixture, still, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const TRIGGER = 'button[aria-label="More"]';
const WRAP = '.t-menu-wrap:not(.t-holdmenu)';
const MENU = `${WRAP}>.t-menu`;

const shown = (page: FixturePage) => page.raw.waitForFunction((wrap) => document.querySelector(`${wrap}:not(.is-closed)`)?.getAnimations().length === 0, WRAP);
const open = async (page: FixturePage) => {
	await page.raw.click(TRIGGER);
	await shown(page);
};
const frames = (page: FixturePage) => page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
const expanded = (page: FixturePage) => page.attribute(TRIGGER, 'aria-expanded');

/** How much of the menu a person sees and touches: its four corners, and both ends of every option. */
const whole = (page: FixturePage) =>
	page.raw.evaluate((menu) => {
		const panel = document.querySelector(menu)!;
		const reached = (one: Element, inset: number) => {
			const { left, right, top, bottom } = one.getBoundingClientRect();
			return [left + inset, right - inset].every((x) => [top + inset, bottom - inset].every((y) => one.contains(document.elementFromPoint(x, y))));
		};
		return reached(panel, 6) && [...panel.querySelectorAll('[role="menuitem"]')].every((one) => reached(one, 6));
	}, MENU);
/** Both are measured at once: the page may still be moving to show the menu. */
const between = async (page: FixturePage) => {
	const [button, menu] = await page.raw.evaluate((all) => all.map((one) => document.querySelector(one)!.getBoundingClientRect().toJSON() as DOMRect), [TRIGGER, MENU]);
	return { under: menu.top - button.bottom, over: button.top - menu.bottom, right: menu.right - button.right, button, menu };
};

describe('a menu inside what scrolls', () => {
	const boxes = [
		{ name: 'the content of a panel', props: { box: 'panel' }, layer: '.t-sidepanel-body', width: 1440, height: 900 },
		{ name: 'the head of a short dialog', props: { box: 'head' }, layer: '.t-dialog', width: 640, height: 320 },
		{ name: 'the foot of a short dialog', props: { box: 'foot' }, layer: '.t-dialog', width: 640, height: 320 },
		{ name: 'a box of the product', props: { before: '200' }, layer: '#zone', width: 1024, height: 900 },
		{ name: 'a box that clips', props: { before: '200', clip: '1' }, layer: '#zone', width: 1024, height: 900 }
	];

	it.each(boxes)('is whole in $name, every option too, and moves nothing of it', async ({ props, layer, width, height }) => {
		const page = await openFixture('MenuBoxFixture', { width, height, props });
		try {
			await page.raw.waitForSelector(TRIGGER);
			await still(page.raw, layer);
			const box = () => page.raw.evaluate((layer) => [layer, '#zone'].map((one) => document.querySelector(one)).map((one) => one && [one.scrollTop, one.scrollHeight, one.scrollWidth, one.getBoundingClientRect().top]), layer);
			const before = await box();
			await open(page);
			expect(await whole(page)).toBe(true);
			expect(await box()).toEqual(before);
			await page.raw.locator(`${MENU} [role="menuitem"]`).last().click({ position: { x: 6, y: 38 } });
			expect(await page.raw.textContent('#chosen')).toBe('Remove');
			expect(await expanded(page)).toBe('false');
		} finally {
			await page.close();
		}
	});

	// The last one is as near the left margin of the screen as its button allows
	it.each([
		{ ...boxes[0], margin: false },
		{ ...boxes[3], name: 'a box of the product, at its right', props: { ...boxes[3].props, side: 'right' }, margin: false },
		{ ...boxes[3], name: 'a box of the product, at its left', margin: true }
	])('is 8 under its button, at its right edge or at the margin of the screen, in $name', async ({ props, layer, width, height, margin }) => {
		const page = await openFixture('MenuBoxFixture', { width, height, props });
		try {
			await page.raw.waitForSelector(TRIGGER);
			await still(page.raw, layer);
			await open(page);
			const { under, right, menu } = await between(page);
			expect(under).toBeCloseTo(8, 0);
			if (margin) expect(menu.left).toBeCloseTo(16, 0);
			else expect(right).toBeCloseTo(0, 0);
		} finally {
			await page.close();
		}
	});

	it('is whole when the product opens it', async () => {
		const page = await openFixture('MenuBoxFixture', { width: 1440, height: 900, props: { box: 'panel' } });
		try {
			await page.raw.waitForSelector(TRIGGER);
			await page.raw.evaluate(() => (window as unknown as { __open: (value: boolean) => void }).__open(true));
			await shown(page);
			expect(await whole(page)).toBe(true);
			expect((await between(page)).under).toBeCloseTo(8, 0);
		} finally {
			await page.close();
		}
	});
});

describe('a menu inside what scrolls, where it was already whole', () => {
	/** Where the menu goes in a browser that cannot take it over its box: the place it always had. */
	const place = async (props: Record<string, string>, over: boolean, width: number, height: number) => {
		const page = await openFixture('MenuBoxFixture', {
			width,
			height,
			props,
			prepare: async (page) => {
				if (!over) await page.addInitScript(() => void delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover);
			}
		});
		try {
			await page.raw.waitForSelector(TRIGGER);
			await page.raw.waitForTimeout(700);
			await open(page);
			const { top, left, width, height } = await page.rect(MENU);
			return { at: { top, left, width, height }, whole: await whole(page), over: (await page.attribute(WRAP, 'popover')) !== null };
		} finally {
			await page.close();
		}
	};

	it.each([
		{ name: 'under its button', props: { side: 'right', after: '900' }, width: 1024, height: 900 },
		{ name: 'over its button, with room under the box', props: { side: 'right', before: '240', after: '40' }, width: 1024, height: 900 },
		{ name: 'centered', props: { center: '1', after: '900' }, width: 1024, height: 900 },
		{ name: 'at the left margin of the screen', props: { box: 'sheet', after: '900' }, width: 390, height: 800 },
		{ name: 'in a sheet', props: { box: 'sheet', side: 'right', after: '900' }, width: 390, height: 800 },
		{ name: 'in a panel', props: { box: 'panel', side: 'right', after: '900' }, width: 1440, height: 900, stays: true }
	])('stays in the same place: $name', async ({ props, width, height, stays = false }) => {
		const before = await place(props, false, width, height);
		const after = await place(props, true, width, height);
		// The panel grows with its page instead of scrolling: nothing there cuts the menu, which stays in it
		expect([before.whole, before.over, after.whole, after.over]).toEqual([true, false, true, !stays]);
		for (const side of ['top', 'left', 'width', 'height'] as const) expect(after.at[side], side).toBeCloseTo(before.at[side], 1);
	});

	it('stays in its box when nothing there scrolls or cuts it', async () => {
		const { over, whole } = await place({ side: 'right' }, true, 1024, 900);
		expect([over, whole]).toEqual([false, true]);
	});
});

describe('an open menu when what holds it scrolls', () => {
	const scrolled = async (props: Record<string, string> = {}) => {
		const page = await openFixture('MenuBoxFixture', { width: 1024, height: 900, props: { before: '100', after: '900', side: 'right', ...props } });
		await page.raw.waitForSelector(TRIGGER);
		return page;
	};
	const scroll = (page: FixturePage, to: number) => page.raw.evaluate((to) => void (document.querySelector('#zone')!.scrollTop = to), to);

	it('goes with its button and stays whole', async () => {
		const page = await scrolled();
		try {
			await open(page);
			const before = await between(page);
			await scroll(page, 60);
			await frames(page);
			const after = await between(page);
			expect(before.button.top - after.button.top).toBeCloseTo(60, 0);
			expect([after.under, after.right]).toEqual([before.under, before.right]);
			expect(await whole(page)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('closes when its button is no longer in sight, and moves nothing', async () => {
		const page = await scrolled();
		try {
			await open(page);
			await scroll(page, 400);
			await page.raw.waitForSelector(`${TRIGGER}[aria-expanded="false"]`, { timeout: 2000 });
			await frames(page);
			expect(await page.raw.evaluate(() => [document.activeElement!.getAttribute('aria-label'), document.querySelector('#zone')!.scrollTop])).toEqual(['More', 400]);
		} finally {
			await page.close();
		}
	});

	it('closes too when its box goes away with the page', async () => {
		const page = await scrolled();
		try {
			await open(page);
			await page.scrollTo(700);
			await page.raw.waitForSelector(`${TRIGGER}[aria-expanded="false"]`, { timeout: 2000 });
		} finally {
			await page.close();
		}
	});
});

describe('the layer under a menu that is over it', () => {
	it.each([
		['sheet', '.t-sheet', 390, 800],
		['head', '.t-dialog', 640, 320]
	])('hears neither its keys nor its Escape, and closes with the next one: %s', async (box, layer, width, height) => {
		const page = await openFixture('MenuBoxFixture', { width, height, props: { box, side: 'right', after: box === 'sheet' ? '900' : '0' } });
		const active = () => page.raw.evaluate(() => (document.activeElement!.textContent ?? '').trim());
		try {
			await page.raw.waitForSelector(TRIGGER);
			await still(page.raw, layer);
			await open(page);
			expect(await page.attribute(WRAP, 'popover')).toBe('manual');
			expect(await active()).toBe('Rename');
			await page.raw.keyboard.press('ArrowDown');
			expect(await active()).toBe('Duplicate');
			await page.raw.keyboard.press('End');
			expect(await active()).toBe('Remove');
			await page.raw.keyboard.press('Escape');
			expect([await expanded(page), await active(), await page.raw.locator(layer).count()]).toEqual(['false', '...', 1]);
			// Tab leaves the menu and the focus stays inside the layer
			await page.raw.keyboard.press('Enter');
			await shown(page);
			await page.raw.keyboard.press('Tab');
			expect(await expanded(page)).toBe('false');
			for (let i = 0; i < 4; i++) {
				await page.raw.keyboard.press('Tab');
				expect(await page.raw.evaluate((layer) => !!document.activeElement!.closest(layer), layer)).toBe(true);
			}
			// The last one leaves the focus on the button with a tooltip, which goes first
			const tip = () => page.raw.evaluate(() => document.querySelector<HTMLElement>('.t-tip')!.style.visibility);
			expect(await tip()).toBe('visible');
			await page.raw.keyboard.press('Escape');
			expect([await tip(), await page.raw.locator(`${layer}:not([inert])`).count()]).toEqual(['hidden', 1]);
			await page.raw.keyboard.press('Escape');
			await page.raw.waitForSelector(layer, { state: 'detached' });
		} finally {
			await page.close();
		}
	});

	it('takes the menu with it when the product closes it', async () => {
		const page = await openFixture('MenuBoxFixture', { width: 390, height: 800, props: { box: 'sheet', after: '900' } });
		try {
			await page.raw.waitForSelector(TRIGGER);
			await still(page.raw, '.t-sheet');
			await open(page);
			const whole = await page.raw.evaluate(
				(wrap) =>
					new Promise<number>((done) => {
						let open = 0;
						document.querySelector<HTMLElement>('#close-box')!.click();
						requestAnimationFrame(function look() {
							const menu = document.querySelector(wrap);
							if (!menu) return done(open);
							if (!menu.classList.contains('is-closed')) open++;
							requestAnimationFrame(look);
						});
					}),
				WRAP
			);
			expect(whole).toBeLessThanOrEqual(1);
		} finally {
			await page.close();
		}
	});

	it('closes only the menu with a touch in another place of it', async () => {
		const page = await openFixture('MenuBoxFixture', { width: 640, height: 320, props: { box: 'head' } });
		try {
			await page.raw.waitForSelector(TRIGGER);
			await still(page.raw, '.t-dialog');
			await open(page);
			const { right, top } = await page.rect('.t-dialog');
			await page.raw.mouse.click(right - 12, top + 12);
			expect([await expanded(page), await page.raw.locator('.t-dialog').count()]).toEqual(['false', 1]);
		} finally {
			await page.close();
		}
	});
});

describe('the menu of a held link that is an option of a menu over its box', () => {
	it.runIf(nativeTouch())('is over that menu, whole, and a touch out of it reaches nothing', async () => {
		const page = await openFixture('MenuBoxFixture', { width: 390, height: 800, touch: true, props: { box: 'sheet', side: 'right', after: '900', link: '1' } });
		try {
			await page.raw.waitForSelector(TRIGGER);
			await still(page.raw, '.t-sheet');
			await open(page);
			const link = await page.rect(`${MENU} a`);
			const finger = await page.finger();
			await finger.down({ x: link.left + 40, y: link.top + 20 });
			await page.raw.waitForFunction(() => document.querySelector('.t-holdmenu:not(.is-closed)')?.getAnimations().length === 0);
			await finger.up();
			const held = await page.raw.evaluate(() =>
				[...document.querySelectorAll('.t-holdmenu [role="menuitem"]')].map((one) => {
					const { left, top, width, height } = one.getBoundingClientRect();
					return [6, width / 2, width - 6].every((x) => one.contains(document.elementFromPoint(left + x, top + height / 2)));
				})
			);
			expect(held.length).toBeGreaterThan(1);
			expect(held).toEqual(held.map(() => true));
			const first = await page.rect(`${MENU} [role="menuitem"]`);
			await page.raw.touchscreen.tap(first.left + 6, first.top + 20);
			await page.raw.waitForSelector('.t-holdmenu.is-closed', { state: 'attached' });
			expect(await page.raw.textContent('#chosen')).toBe('');
		} finally {
			await page.close();
		}
	});
});

/** Every option brought into its menu one after the other, as the arrows do, and whether each one is then whole; and where the menu is. */
const reachable = async (page: FixturePage) => {
	const count = await page.raw.locator(`${MENU} [role="menuitem"]`).count();
	await page.raw.keyboard.press('Home');
	const all: boolean[] = [];
	// WebKit brings what has the focus into view a moment after the key
	const inView = () =>
		page.raw.waitForFunction(
			(menu) => {
				const one = document.activeElement!;
				const { left, right, top, bottom } = one.getBoundingClientRect();
				return !!one.closest(menu) && [left + 6, right - 6].every((x) => [top + 4, bottom - 4].every((y) => one.contains(document.elementFromPoint(x, y))));
			},
			MENU,
			{ timeout: 3000 }
		);
	for (let i = 0; i < count; i++) {
		all.push(await inView().then(() => true, () => false));
		await page.raw.keyboard.press('ArrowDown');
	}
	const { top, bottom } = await page.rect(MENU);
	return { all, top, bottom };
};
const every = (count: number) => Array.from({ length: count }, () => true);

describe('a menu taller than the window', () => {
	it.each([
		{ name: 'the head of a dialog', props: { box: 'head' }, width: 640, height: 320 },
		{ name: 'the content of a sheet', props: { box: 'sheet', after: '900' }, width: 390, height: 320 },
		{ name: 'a box with a zoom', props: { css: 'zoom:1.5;height:80px', side: 'right' }, width: 1024, height: 420 }
	])('is over $name, 16 from both ends of the window, and scrolls inside to every option', async ({ props, width, height }) => {
		const page = await openFixture('MenuBoxFixture', { width, height, props: { ...props, count: '10' } });
		try {
			await page.raw.waitForSelector(TRIGGER);
			await page.raw.waitForTimeout(700);
			await page.raw.locator(TRIGGER).scrollIntoViewIfNeeded();
			await open(page);
			const { all, top, bottom } = await reachable(page);
			expect(all).toEqual(every(10));
			expect([top, bottom]).toEqual([expect.closeTo(16, 0), expect.closeTo(height - 16, 0)]);
			// It is seen as the others: its line and its fill, and nothing under its options
			const look = await page.style(MENU, ['backgroundColor', 'borderTopWidth', 'borderTopLeftRadius']);
			// In a zoom, 1 px is as wide as the screen can draw it
			expect([Math.round(parseFloat(look.borderTopWidth)), look.borderTopLeftRadius]).toEqual([1, '16px']);
			expect(look.backgroundColor).toBe((await page.style('.t-menu-fill', ['backgroundColor'])).backgroundColor);
			// The keyboard brings the last one into sight: in WebKit, Playwright does not scroll a box with a zoom
			await page.raw.keyboard.press('End');
			await page.raw.locator(`${MENU} [role="menuitem"]`).last().click();
			expect(await page.raw.textContent('#chosen')).toBe('Option 10');
		} finally {
			await page.close();
		}
	});

	it.runIf(nativeTouch())('scrolls with a finger, and the sheet under it stays where it is', async () => {
		const page = await openFixture('MenuBoxFixture', { width: 390, height: 320, touch: true, props: { box: 'sheet', after: '900', count: '12' } });
		try {
			await page.raw.waitForSelector(TRIGGER);
			await still(page.raw, '.t-sheet');
			await open(page);
			const now = () => page.raw.evaluate((menu) => [document.querySelector(menu)!.scrollTop, document.querySelector('.t-sheet')!.getBoundingClientRect().top], MENU);
			const [, sheet] = await now();
			const { left } = await page.rect(MENU);
			const drag = async (from: number, to: number) => {
				const finger = await page.finger();
				await finger.down({ x: left + 60, y: from });
				for (let i = 1; i <= 8; i++) {
					await finger.move({ x: left + 60, y: from + ((to - from) * i) / 8 });
					await frames(page);
				}
				await finger.up();
				await page.raw.waitForTimeout(400);
			};
			await drag(250, 90);
			const [down, after] = await now();
			expect(down).toBeGreaterThan(80);
			expect(after).toBe(sheet);
			await drag(90, 200);
			const [back, last] = await now();
			expect(back).toBeLessThan(down);
			expect([last, await expanded(page)]).toEqual([sheet, 'true']);
		} finally {
			await page.close();
		}
	});

	it('goes where it goes in the page, and is not over it, where no box holds it', async () => {
		const page = await openFixture('MenuBoxFixture', { width: 640, height: 320, props: { css: 'overflow:visible', count: '10' } });
		try {
			await page.raw.waitForSelector(TRIGGER);
			await open(page);
			expect(await page.attribute(WRAP, 'popover')).toBe(null);
			expect((await between(page)).under).toBeCloseTo(8, 0);
		} finally {
			await page.close();
		}
	});
});

describe('an open menu when the window or its box changes', () => {
	it('is whole or scrolls to every option once the phone is turned, and is as it was when it is turned back', async () => {
		const page = await openFixture('MenuBoxFixture', { width: 390, height: 844, props: { box: 'head', side: 'right', count: '8' } });
		try {
			await page.raw.waitForSelector(TRIGGER);
			await still(page.raw, '.t-dialog');
			await open(page);
			const before = await between(page);
			await page.raw.setViewportSize({ width: 844, height: 320 });
			await page.raw.waitForTimeout(300);
			const { all, top, bottom } = await reachable(page);
			expect(all).toEqual(every(8));
			expect([top, bottom]).toEqual([expect.closeTo(16, 0), expect.closeTo(304, 0)]);
			await page.raw.setViewportSize({ width: 390, height: 844 });
			await page.raw.waitForTimeout(300);
			const after = await between(page);
			expect([after.menu.top, after.menu.left, after.menu.width, after.menu.height]).toEqual([before.menu.top, before.menu.left, before.menu.width, before.menu.height].map((one) => expect.closeTo(one, 0)));
			expect(await whole(page)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('goes over its box when that box comes to cut it, with its focus where it was', async () => {
		const page = await openFixture('MenuBoxFixture', { width: 1024, height: 900, props: { side: 'right' } });
		try {
			await page.raw.waitForSelector(TRIGGER);
			await open(page);
			await page.raw.keyboard.press('ArrowDown');
			expect(await page.attribute(WRAP, 'popover')).toBe(null);
			const before = await between(page);
			await page.raw.evaluate(() => void (document.querySelector<HTMLElement>('#zone')!.style.height = '60px'));
			await frames(page);
			expect(await whole(page)).toBe(true);
			const after = await between(page);
			expect([after.under, after.right]).toEqual([expect.closeTo(before.under, 1), expect.closeTo(before.right, 1)]);
			expect(await page.raw.evaluate(() => document.activeElement!.textContent!.trim())).toBe('Duplicate');
		} finally {
			await page.close();
		}
	});
});

describe('a menu inside what scrolls, in a browser without a top layer', () => {
	it('stays in its box, which scrolls to all of it', async () => {
		const page = await openFixture('MenuBoxFixture', {
			width: 1024,
			height: 900,
			props: { before: '200', side: 'right' },
			prepare: (page) => page.addInitScript(() => void delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover)
		});
		try {
			await page.raw.waitForSelector(TRIGGER);
			await open(page);
			expect(await page.attribute(WRAP, 'popover')).toBe(null);
			await page.raw.locator(`${MENU} [role="menuitem"]`).last().click();
			expect(await page.raw.textContent('#chosen')).toBe('Remove');
		} finally {
			await page.close();
		}
	});
});
