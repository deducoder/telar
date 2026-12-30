import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, openManual } from '../browser/harness';
import { collapsedWidth } from '../browser/motion';
import { baseSet, brandMarks } from './manual/icons/icons';
import { tokens, type Mode } from './manual/color/color';

afterAll(closeHarness);

const modes = ['light', 'dark'] as const;
const widths = [390, 1440];

describe('the iconography of the manual, in light and in dark', () => {
	for (const [mode, width] of modes.flatMap((mode) => widths.map((width) => [mode, width] as const))) {
		it(`shows the base set, the sizes, the meanings and the brand marks of the canvas in the theme in use, opened in ${mode} at ${width}`, async () => {
			const page = await openManual('foundations/iconography', { width, height: 900, theme: mode });
			try {
				expect(await page.raw.textContent('h1')).toBe('Iconography');
				const pane = mode;
				const set = await page.raw.$$eval('main [data-example="base-set"] svg', (nodes) => nodes.map((node) => node.querySelector('path')!.getAttribute('d')));
				expect(set, pane).toEqual(baseSet.map((icon) => icon.d));
				const sizes = await page.raw.$$eval('main article[data-size] .demo svg', (nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().width)));
				expect(sizes, pane).toEqual([16, 20, 22, 24]);
				const brand = await page.raw.$$eval(`[data-pane="${pane}"] [data-example="brand"] a.t-iconbtn`, (links) =>
					links.map((link) => {
						const svg = link.querySelector('svg')!;
						return { label: link.getAttribute('aria-label'), viewBox: svg.getAttribute('viewBox'), fill: getComputedStyle(svg).fill, text: getComputedStyle(link).color, box: link.getBoundingClientRect().width };
					})
				);
				expect(brand.map((one) => one.label), pane).toEqual(brandMarks.map((mark) => mark.label));
				for (const one of brand) {
					// One color, the one of the text: never the colors of the brand
					expect(one.viewBox).toBe('0 0 24 24');
					expect(one.fill).toBe(one.text);
					// An icon button, which is 40 in this window with a mouse
					expect(one.box).toBe(width < 1024 ? 44 : 40);
				}
				// Each theme paints its frame in its own surface: the other one is read in a second opening
				const painted = (of: typeof page, shown: Mode) => of.raw.$eval(`[data-pane="${shown}"] [data-example="brand"]`, (node) => getComputedStyle(node.closest('.pane')!).backgroundColor);
				const second = mode === 'light' ? 'dark' : 'light';
				const again = await openManual('foundations/iconography', { width, height: 900, theme: second });
				try {
					expect(await painted(page, mode)).not.toBe(await painted(again, second));
				} finally {
					await again.close();
				}
				const meanings = await page.raw.$$eval('main li[data-meaning]', (rows) => rows.map((row) => (row as HTMLElement).dataset.meaning));
				expect(meanings).toEqual(['go', 'back', 'expand', 'close', 'status']);
				for (const name of ['chevron_right', 'arrow_back', 'expand_more', 'close', 'check_circle', 'info', 'error', 'cancel']) expect(await page.raw.textContent('main'), name).toContain(name);
				const rules = await page.raw.$$eval('section[data-section="rules"] .rules > li', (items) => items.length);
				expect(rules).toBe(6);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		}, 60000);
	}
});

describe('the accessibility of the manual, in light and in dark', () => {
	for (const [mode, width] of modes.flatMap((mode) => widths.map((width) => [mode, width] as const))) {
		it(`shows the contrast minimums of the tokens, the focus, the labels of icon buttons and the touch targets, opened in ${mode} at ${width}`, async () => {
			const page = await openManual('foundations/accessibility', { width, height: 900, theme: mode, touch: false });
			try {
				expect(await page.raw.textContent('h1')).toBe('Accessibility');
				// The minimums are the ones of tokens.json; what each role measures is in Color roles
				const { contrast } = tokens.accessibility;
				const minimums = await page.raw.$$eval('li[data-contrast]', (rows) => rows.map((row) => [(row as HTMLElement).dataset.contrast, (row as HTMLElement).dataset.minimum]));
				expect(minimums).toEqual([['text', `${contrast.text}`], ['status-tint', `${contrast.text}`], ['large-text', `${contrast.largeText}`], ['control-border', `${contrast.controlBorder}`], ['focus-ring', `${contrast.focusRing}`]]);
				const pane = mode;
				// Focus: a solid ring of 1.5, in the color the control asks for; the link has none and takes the accent on its tint
				const focus = await page.raw.$$eval(`[data-pane="${pane}"] [data-example="focus"] [data-focus]`, (nodes) => nodes.map((node) => ({ kind: (node as HTMLElement).dataset.focus, style: getComputedStyle(node).outlineStyle, width: getComputedStyle(node).outlineWidth, color: getComputedStyle(node).outlineColor, text: getComputedStyle(node).color, border: getComputedStyle(node).borderColor })));
				expect(focus.map((one) => one.kind), pane).toEqual(['primary', 'secondary', 'link', 'name']);
				for (const one of focus.filter((one) => one.kind === 'primary' || one.kind === 'secondary')) {
					expect(one.style, `${pane} ${one.kind}`).toBe('solid');
					// The ring is 1.5 in the stylesheet; the engine snaps the computed width to a device pixel
					expect(parseFloat(one.width), `${pane} ${one.kind}`).toBeGreaterThanOrEqual(1);
				}
				expect(focus.find((one) => one.kind === 'link')!.style).toBe('none');
				// A field takes the accent on its border
				expect(focus.find((one) => one.kind === 'name')!.border, pane).not.toBe('rgba(0, 0, 0, 0)');
				// Touch targets: the real boxes of a phone or, in a wide window with a mouse, the ones of a computer
				const boxes = await page.raw.$$eval(`[data-pane="${pane}"] [data-example="targets"] [data-target]`, (nodes) => nodes.map((node) => [(node as HTMLElement).dataset.target, Math.round(node.getBoundingClientRect().height)] as const));
				expect(boxes, pane).toEqual(width < 1024 ? [['minimum', 44], ['primary', 48], ['field', 48]] : [['minimum', 40], ['primary', 40], ['field', 40]]);
				// Icon button labels: the name is the aria-label and the tooltip repeats it
				const label = await page.raw.$eval(`[data-pane="${pane}"] [data-example="labels"] .t-tipwrap`, (wrap) => [wrap.querySelector('button')!.getAttribute('aria-label'), wrap.querySelector('.t-tip')!.textContent!.trim()]);
				expect(label[1], pane).toBe(label[0]);
				// The tooltip appears with the keyboard at once
				const wrap = page.raw.locator(`[data-pane="${mode}"] [data-example="labels"] .t-tipwrap`).first();
				await wrap.locator('button').focus();
				await page.raw.keyboard.press('Tab');
				await page.raw.keyboard.press('Shift+Tab');
				await page.raw.waitForFunction((tip) => getComputedStyle(tip!).opacity === '1', await wrap.locator('.t-tip').elementHandle(), { timeout: 3000 });
				expect(await page.raw.$$eval('section[data-section="rules"] .rules > li', (items) => items.length)).toBe(7);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		}, 60000);
	}
});

describe('the screens of a flow, in light and in dark', () => {
	for (const mode of modes) {
		it(`draws each variant on its line, 112, 176 or 240 from the top of the phone, with the keyboard on the high one, in ${mode}`, async () => {
			const read = async (screen: string) => {
				const page = await openFixture('ManualScreen', { width: 390, height: 844, touch: true, theme: mode, props: { screen } });
				try {
					expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), screen).toBe(true);
					return {
						content: Math.round((await page.rect('.t-flow-content')).top),
						title: Math.round((await page.rect('h1')).top),
						action: Math.round((await page.rect('.t-flow-bottom .t-btn--primary')).bottom),
						zones: await page.raw.locator('.t-flowscreen').evaluate((node) => [...node.children].map((child) => child.classList[0]))
					};
				} finally {
					await page.close();
				}
			};
			const [high, mid, low, keyboard] = [await read('flow-high'), await read('flow-mid'), await read('flow-low'), await read('flow-keyboard')];
			// The three zones, and the line the title starts on
			for (const one of [high, mid, low, keyboard]) expect(one.zones.slice(0, 3)).toEqual(['t-flow-top', 't-flow-content', 't-flow-bottom']);
			expect(high.title).toBe(112);
			expect(mid.title).toBe(176);
			// A state starts on the low line with its icon 64 above
			expect(low.title).toBe(240);
			expect(low.content).toBe(176);
			expect(keyboard.title).toBe(112);
			// The main action is in the same place whatever the variant, also with the keyboard open
			expect(high.action).toBe(mid.action);
			expect(mid.action).toBe(low.action);
			expect(keyboard.action).toBe(high.action);
		}, 90000);
	}
});

describe('the wait for a navigation that folds', () => {
	/** A desktop screen with the navigation open, where the clip that folds it is held from its start. */
	const open = async () => {
		const page = await openFixture('ManualDesktop', { width: 1440, height: 900 });
		await page.raw.evaluate(() => {
			const animate = Element.prototype.animate;
			Element.prototype.animate = function (...args) {
				const animation = animate.apply(this, args);
				if (this.classList.contains('t-sidenav')) animation.pause();
				return animation;
			};
		});
		const nav = page.raw.locator('.t-sidenav');
		const fold = () => page.raw.click('.t-sidenav-id button');
		const finish = () => nav.evaluate((node) => node.getAnimations().forEach((animation) => animation.finish()));
		return { page, nav, fold, finish };
	};

	// What `finished` resolves is not the end: the piece lets go of the width it had on the `finish` event, which comes after
	it('does not read the box between the end of the clip and the moment the navigation lets go of its width', async () => {
		const { page, nav, fold, finish } = await open();
		try {
			await fold();
			expect(await nav.evaluate((node) => Math.round(node.getBoundingClientRect().width))).toBe(248);
			const read = nav.evaluate(collapsedWidth);
			await finish();
			expect(await read).toBe(72);
			expect(await nav.getAttribute('style')).toBeFalsy();
		} finally {
			await page.close();
		}
	}, 60000);

	// A screen that opens with a panel folds its navigation after it is drawn: asked before, there is no animation to wait for
	it('does not take a navigation that has not started to fold for one that already did', async () => {
		const { page, nav, fold, finish } = await open();
		try {
			const read = nav.evaluate(collapsedWidth);
			await page.raw.waitForTimeout(200);
			await fold();
			await finish();
			expect(await read).toBe(72);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the screens of a desktop and a tablet, in light and in dark', () => {
	for (const mode of modes) {
		it(`draws the board, the panel, the narrow board, the dialog, the confirmation and the tablet as their rules say, in ${mode}`, async () => {
			const opened: Awaited<ReturnType<typeof openFixture>>[] = [];
			const open = async (screen: string, width = 1440, height = 900) => {
				const page = await openFixture('ManualDesktop', { width, height, theme: mode, props: { screen } });
				opened.push(page);
				return page.raw;
			};
			type Screen = Awaited<ReturnType<typeof open>>;
			const widths = (page: Screen, selector: string) => page.locator(selector).evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().width)));
			try {
				// Navigation open and the three columns whole
				const board = await open('board');
				expect(await widths(board, '.t-sidenav')).toEqual([248]);
				const columns = await widths(board, '.t-board-col');
				expect(columns.length).toBe(3);
				for (const column of columns) expect(column).toBeGreaterThanOrEqual(280);
				expect(await board.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);

				// The panel collapsed the navigation and the columns are narrower but whole
				const panel = await open('panel');
				// The navigation steps aside with a transition: wait for it to settle
				await panel.locator('.t-sidenav').first().evaluate(collapsedWidth);
				expect(await widths(panel, '.t-sidenav')).toEqual([72]);
				expect(await widths(panel, 'aside.t-sidepanel')).toEqual([400]);
				const narrower = await widths(panel, '.t-board-col');
				expect(narrower.length).toBe(3);
				for (const column of narrower) {
					expect(column).toBeGreaterThanOrEqual(280);
					expect(column).toBeLessThan(columns[0]);
				}

				// At 1024 the three columns fit without the panel; with it only one fits and the segmented control appears
				const wide = await open('board', 1024, 768);
				expect((await widths(wide, '.t-board-col')).length).toBe(3);
				const tight = await open('panel', 1024, 768);
				expect(await widths(tight, 'aside.t-sidepanel')).toEqual([360]);
				expect((await widths(tight, '.t-board-col')).length).toBe(1);
				expect(await tight.locator('.t-seg').count()).toBe(1);

				// The detail in the dialog of 560, with the navigation as it was, and the question over the panel, which stays
				const dialog = await open('dialog');
				expect(await widths(dialog, '.t-dialog')).toEqual([560]);
				expect(await widths(dialog, '.t-sidenav')).toEqual([248]);
				const asking = await open('confirm');
				expect(await asking.locator('.t-dialog[role="alertdialog"]').count()).toBe(1);
				expect(await widths(asking, 'aside.t-sidepanel')).toEqual([400]);

				// The tablet: one column with the segmented control, the detail in a dialog and the bar of tabs
				const tablet = await open('tablet', 768, 1024);
				expect(await widths(tablet, '.t-dialog')).toEqual([560]);
				expect(await tablet.locator('.t-sheet').count()).toBe(0);
				expect(await tablet.locator('.t-seg').count()).toBe(1);
				expect(await tablet.locator('.t-tabbar').count()).toBe(1);
			} finally {
				for (const page of opened) await page.close();
			}
		}, 120000);
	}
});
