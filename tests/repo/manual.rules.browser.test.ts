import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, openManual } from './browser/harness';
import { collapsedWidth } from './browser/motion';
import { baseSet, brandMarks } from './playground/manual/icons/icons';
import { measure, palette, tokens, type Mode } from './playground/manual/color/color';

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
				const set = await page.raw.$$eval(`[data-pane="${pane}"] [data-example="base-set"] svg`, (nodes) => nodes.map((node) => node.querySelector('path')!.getAttribute('d')));
				expect(set, pane).toEqual(baseSet.map((icon) => icon.d));
				const sizes = await page.raw.$$eval(`[data-pane="${pane}"] [data-example="sizes"] svg`, (nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().width)));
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
					expect(one.box).toBeGreaterThanOrEqual(44);
				}
				// Each theme paints its frame in its own surface: the other one is read in a second opening
				const painted = (of: typeof page, shown: Mode) => of.raw.$eval(`[data-pane="${shown}"] [data-example="base-set"]`, (node) => getComputedStyle(node.closest('.pane')!).backgroundColor);
				const second = mode === 'light' ? 'dark' : 'light';
				const again = await openManual('foundations/iconography', { width, height: 900, theme: second });
				try {
					expect(await painted(page, mode)).not.toBe(await painted(again, second));
				} finally {
					await again.close();
				}
				const meanings = await page.raw.$$eval('tr[data-meaning]', (rows) => rows.map((row) => (row as HTMLElement).dataset.meaning));
				expect(meanings).toEqual(['go', 'back', 'expand', 'close', 'status']);
				for (const name of ['chevron_right', 'arrow_back', 'expand_more', 'close', 'check_circle', 'info', 'warning', 'cancel']) expect(await page.raw.textContent('main'), name).toContain(name);
				const rules = await page.raw.$$eval('section[data-section="rules"] li', (items) => items.length);
				expect(rules).toBe(7);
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
				// The minimums are the ones of tokens.json, and the measured contrast of each pair is the one of its values
				const { contrast } = tokens.accessibility;
				const minimums = await page.raw.$$eval('tr[data-contrast]', (rows) => rows.map((row) => [(row as HTMLElement).dataset.contrast, (row as HTMLElement).dataset.minimum]));
				expect(minimums).toEqual([['text', `${contrast.text}`], ['status-tint', `${contrast.text}`], ['large-text', `${contrast.largeText}`], ['control-border', `${contrast.controlBorder}`], ['focus-ring', `${contrast.focusRing}`]]);
				for (const shown of modes) {
					const colors = palette(tokens, shown as Mode);
					const read = await page.raw.$$eval(`[data-measured][data-mode="${shown}"]`, (nodes) => nodes.map((node) => [(node as HTMLElement).dataset.measured, Number((node as HTMLElement).dataset.ratio)] as const));
					expect(read.map(([name]) => name)).toEqual(['text', 'text-muted', 'line-strong']);
					const expected = [measure(colors.text, colors.surface, 4.5), measure(colors['text-muted'], colors.surface, 4.5), measure(colors['line-strong'], colors.surface, 3)];
					read.forEach(([, ratio], at) => expect(ratio).toBeCloseTo(expected[at].ratio, 6));
					expect(expected.every((one) => one.pass), shown).toBe(true);
				}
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
				// Touch targets: real boxes of 44, 56 and 52
				const boxes = await page.raw.$$eval(`[data-pane="${pane}"] [data-example="targets"] [data-target]`, (nodes) => nodes.map((node) => [(node as HTMLElement).dataset.target, Math.round(node.getBoundingClientRect().height)] as const));
				expect(boxes, pane).toEqual([['minimum', 44], ['primary', 56], ['field', 52]]);
				// Icon button labels: the name is the aria-label and the tooltip repeats it
				const label = await page.raw.$eval(`[data-pane="${pane}"] [data-example="labels"] .t-tipwrap`, (wrap) => [wrap.querySelector('button')!.getAttribute('aria-label'), wrap.querySelector('.t-tip')!.textContent!.trim()]);
				expect(label[1], pane).toBe(label[0]);
				// The tooltip appears with the keyboard at once
				const wrap = page.raw.locator(`[data-pane="${mode}"] [data-example="labels"] .t-tipwrap`).first();
				await wrap.locator('button').focus();
				await page.raw.keyboard.press('Tab');
				await page.raw.keyboard.press('Shift+Tab');
				await page.raw.waitForFunction((tip) => getComputedStyle(tip!).opacity === '1', await wrap.locator('.t-tip').elementHandle(), { timeout: 3000 });
				expect(await page.raw.$$eval('section[data-section="rules"] li', (items) => items.length)).toBe(8);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		}, 60000);
	}
});

describe('the screen flows of the manual, in light and in dark', () => {
	for (const mode of modes) {
		it(`draws each variant on its line, 112, 176 or 240 from the top of the phone, with the keyboard on the high one, opened in ${mode}`, async () => {
			const page = await openManual('foundations/screen-flows', { width: 1440, height: 900, theme: mode });
			try {
				expect(await page.raw.textContent('h1')).toBe('Screen flows');
				const read = async (shown: string, name: string) => {
					const frame = page.raw.frameLocator(`[data-pane="${shown}"] iframe[title="${name}"]`);
					await frame.locator('.telar').waitFor();
					return {
						content: await frame.locator('.t-flow-content').evaluate((node) => Math.round(node.getBoundingClientRect().top)),
						title: await frame.locator('h1').evaluate((node) => Math.round(node.getBoundingClientRect().top)),
						action: await frame.locator('.t-flow-bottom .t-btn--primary').evaluate((node) => Math.round(node.getBoundingClientRect().bottom)),
						zones: await frame.locator('.t-flowscreen').evaluate((node) => [...node.children].map((child) => child.classList[0])),
					};
				};
				const shown = mode;
				const high = await read(shown, 'Línea alta');
				const mid = await read(shown, 'Línea media');
				const low = await read(shown, 'Línea baja');
				const keyboard = await read(shown, 'Con teclado');
				// The three zones, and the line the title starts on
				for (const one of [high, mid, low, keyboard]) expect(one.zones.slice(0, 3)).toEqual(['t-flow-top', 't-flow-content', 't-flow-bottom']);
				expect(high.title, shown).toBe(112);
				expect(mid.title, shown).toBe(176);
				// A state starts on the low line with its icon 64 above
				expect(low.title, shown).toBe(240);
				expect(low.content, shown).toBe(176);
				expect(keyboard.title, shown).toBe(112);
				// The main action is in the same place whatever the variant, and the keyboard lifts it
				expect(high.action).toBe(mid.action);
				expect(mid.action).toBe(low.action);
				expect(keyboard.action).toBeLessThan(high.action);
				const rules = await page.raw.$$eval('section[data-section="rules"] li', (items) => items.length);
				expect(rules).toBe(13);
				for (const section of ['lines', 'keyboard', 'legal']) expect(await page.raw.locator(`section[data-section="${section}"]`).count()).toBe(1);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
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

describe('the desktop screens of the manual, in light and in dark', () => {
	for (const mode of modes) {
		it(`draws the board, the panel, the narrow board, the dialog, the confirmation and the tablet with the rules of the canvas, opened in ${mode}`, async () => {
			const page = await openManual('foundations/desktop-screens', { width: 1440, height: 900, theme: mode });
			try {
				expect(await page.raw.textContent('h1')).toBe('Desktop screens');
				const shown = mode;
				const inside = async (name: string) => {
					const frame = page.raw.frameLocator(`[data-pane="${shown}"] iframe[title="${name}"]`);
					await frame.locator('.telar').waitFor();
					return frame;
				};
				const widths = (frame: Awaited<ReturnType<typeof inside>>, selector: string) => frame.locator(selector).evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().width)));

				// Navigation open and the three columns whole
				const board = await inside('Tablero a 1440');
				expect(await widths(board, '.t-sidenav'), shown).toEqual([248]);
				const columns = await widths(board, '.t-board-col');
				expect(columns.length, shown).toBe(3);
				for (const column of columns) expect(column).toBeGreaterThanOrEqual(280);
				expect(await board.locator('html').evaluate((html) => html.scrollWidth <= html.clientWidth), shown).toBe(true);

				// The panel collapsed the navigation and the columns are narrower but whole
				const panel = await inside('Panel a 1440');
				// The navigation steps aside with a transition: wait for it to settle
				await panel.locator('.t-sidenav').first().evaluate(collapsedWidth);
				expect(await widths(panel, '.t-sidenav'), shown).toEqual([72]);
				expect(await widths(panel, 'aside.t-sidepanel'), shown).toEqual([400]);
				const narrower = await widths(panel, '.t-board-col');
				expect(narrower.length).toBe(3);
				for (const column of narrower) {
					expect(column).toBeGreaterThanOrEqual(280);
					expect(column).toBeLessThan(columns[0]);
				}

				// At 1024 the three columns fit without the panel; with it only one fits and the segmented control appears
				const wide = await inside('Tablero a 1024');
				expect((await widths(wide, '.t-board-col')).length, shown).toBe(3);
				const tight = await inside('Panel a 1024');
				expect(await widths(tight, 'aside.t-sidepanel'), shown).toEqual([360]);
				expect((await widths(tight, '.t-board-col')).length, shown).toBe(1);
				expect(await tight.locator('.t-seg').count(), shown).toBe(1);

				// The detail in the dialog of 560, and the confirmation takes its place under the same veil
				const dialog = await inside('Diálogo de vista');
				expect(await widths(dialog, '.t-dialog--view'), shown).toEqual([560]);
				const asking = await inside('Confirmación');
				expect(await asking.locator('.t-dialog[role="alertdialog"]').count(), shown).toBe(1);
				expect(await asking.locator('.t-dialog--view').count(), shown).toBe(0);

				// The tablet: one column with the segmented control, the detail in a sheet and the bar of tabs
				const tablet = await inside('Tablet a 768');
				expect(await tablet.locator('.t-sheet').count(), shown).toBe(1);
				expect(await tablet.locator('.t-seg').count(), shown).toBe(1);
				expect(await tablet.locator('.t-tabbar').count(), shown).toBe(1);
				for (const section of ['rules', 'board', 'panel', 'narrow', 'dialog', 'tablet']) expect(await page.raw.locator(`section[data-section="${section}"]`).count(), section).toBe(1);
				expect(await page.raw.$$eval('section[data-section="rules"] tr', (rows) => rows.length)).toBe(7);
			} finally {
				await page.close();
			}
		}, 120000);
	}
});
