import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, behaviorThemes } from '../browser/harness';
import type { Page } from 'playwright';

afterAll(closeHarness);

/** Opens the layer of an example with its button, in the middle of the window, and waits for its entrance. */
async function openLayer(page: Page, id: string) {
	const demo = page.locator(`[data-demo="${id}"]`);
	await demo.evaluate((node) => node.scrollIntoView({ block: 'center' }));
	await demo.locator('[data-stage] button').first().click();
	await demo.locator('[aria-modal="true"]').waitFor({ state: 'visible' });
	await page.waitForTimeout(600);
	return demo;
}
/** What of the page or of the bars of the manual is drawn over the open layer: over a grid of the window, every point is its veil or its panel. */
const overTheLayer = (page: Page, id: string) => page.evaluate((demo) => {
	const own = [...document.querySelectorAll(`[data-demo="${demo}"] :is(.t-veil, [aria-modal="true"])`)];
	const found = new Set<string>();
	for (let x = 6; x < innerWidth; x += 12) {
		for (let y = 6; y < innerHeight; y += 12) {
			const hit = document.elementFromPoint(x, y);
			if (hit && !own.some((one) => one.contains(hit))) found.add(`${hit.tagName.toLowerCase()} ${(hit.textContent ?? '').trim().slice(0, 20)}`);
		}
	}
	return [...found];
}, id);
const size = (page: Page, selector: string) => page.evaluate((one) => {
	const box = document.querySelector<HTMLElement>(one)!;
	return { width: box.offsetWidth, height: box.offsetHeight };
}, selector);

for (const theme of behaviorThemes) {
	describe(`the examples of the manual under its bars on the phone (${theme})`, () => {
		it('never draw an element of an example over the top bar or over On this page, open or closed', async () => {
			const page = await openManual('components/inputs', { width: 390, height: 844, touch: true, theme });
			try {
				const menu = page.raw.locator('[data-demo="upload-menu"] .t-menu').first();
				await menu.waitFor({ state: 'attached' });
				const bars = await page.raw.evaluate(() => {
					const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
					return { top: rect('.t-topbar'), row: rect('.tocrow') };
				});
				expect(bars.top.height).toBeGreaterThan(0);
				expect(bars.row.height).toBeGreaterThan(0);
				// Each piece of the example goes by under both bars: the point in the middle of a bar is always a part of the bar
				const heights = await page.raw.evaluate(() => document.documentElement.scrollHeight);
				// The row is pinned under the bar while the page goes by: its middle is the bar's height plus half of its own
				const probes = [{ x: 195, y: bars.top.height / 2 }, { x: 195, y: bars.top.height + bars.row.height / 2 }];
				for (let y = 0; y < heights; y += 120) {
					await page.raw.evaluate((to) => window.scrollTo(0, to), y);
					const hits = await page.raw.evaluate(
						(points) => points.map((point) => document.elementFromPoint(point.x, point.y)?.closest('[data-demo]')?.getAttribute('data-demo') ?? null),
						probes.map(({ x, y }) => ({ x, y }))
					);
					expect(hits, `scrolled to ${y}`).toEqual([null, null]);
				}
				expect(probes.length).toBe(2);
			} finally {
				await page.close();
			}
		}, 120000);
	});

	describe(`a layer opened from an example of the manual (${theme})`, () => {
		for (const [width, dialog] of [[390, 342], [1280, 432]]) {
			it(`has a veil as large as the window and a dialog of its own width at ${width}`, async () => {
				const page = await openManual('components/menus-and-dialogs', { width, height: 750, touch: width === 390, theme });
				try {
					const demo = await openLayer(page.raw, 'dialog');
					expect(await size(page.raw, '[data-demo="dialog"] .t-veil')).toEqual({ width, height: 750 });
					expect((await size(page.raw, '[data-demo="dialog"] .t-dialog')).width).toBe(dialog);
					await page.raw.keyboard.press('Escape');
					await demo.locator('.t-dialog').waitFor({ state: 'detached' });
				} finally {
					await page.close();
				}
			}, 90000);
		}

		it('shows the answers of a dialog side by side, stacked and alone, and says that every dialog of Telar answers so', async () => {
			const page = await openManual('components/menus-and-dialogs', { width: 390, height: 844, touch: true, theme });
			try {
				const text = await page.raw.locator('[data-demo="dialog"]').evaluate((demo) => demo.previousElementSibling?.textContent ?? '');
				expect(text).toContain('todo diálogo de Telar');
				const found: Record<string, string> = {};
				for (const id of ['dialog', 'dialog-stacked', 'dialog-one']) {
					const demo = await openLayer(page.raw, id);
					found[id] = await demo.locator('.t-dialog .t-decide').evaluate((pair) => {
						const boxes = [...pair.querySelectorAll('button')].map((button) => button.getBoundingClientRect());
						const full = Math.round(pair.getBoundingClientRect().width);
						if (boxes.length === 1) return Math.round(boxes[0].width) === full ? 'alone at full width' : 'alone, narrow';
						const [other, confirm] = boxes;
						if (Math.round(other.width) !== Math.round(confirm.width)) return 'of two widths';
						return Math.round(other.top) === Math.round(confirm.top) ? 'side by side' : confirm.top < other.top ? 'stacked, confirm on top' : 'stacked, confirm below';
					});
					await page.raw.keyboard.press('Escape');
					await demo.locator('.t-dialog').waitFor({ state: 'detached' });
				}
				expect(found).toEqual({ dialog: 'side by side', 'dialog-stacked': 'stacked, confirm on top', 'dialog-one': 'alone at full width' });
			} finally {
				await page.close();
			}
		}, 90000);

		it('shows deleting from a sheet available, disabled with its reason and its confirmation', async () => {
			const page = await openManual('components/sheets', { width: 390, height: 844, touch: true, theme });
			try {
				const demo = await openLayer(page.raw, 'delete');
				const remove = demo.locator('.t-sheet .body .t-sheet-actions > .t-btn--danger');
				expect(await remove.isEnabled()).toBe(true);
				// It is asked over the sheet: Cancel leaves the sheet as it was, and only the other answer ends it
				const asked = page.raw.locator('.t-dialog:not([popover]):not([data-demo] .t-dialog)');
				await remove.click();
				await asked.locator('.t-decide > .t-btn--secondary').click();
				await asked.waitFor({ state: 'detached' });
				expect(await demo.locator('.t-sheet').count()).toBe(1);
				await remove.click();
				await asked.locator('.t-decide > .t-btn--destructive').click();
				await demo.locator('.t-sheet').waitFor({ state: 'detached' });
				const off = await openLayer(page.raw, 'delete-disabled');
				expect(await off.locator('.t-sheet-actions > .t-btn-reason > .t-btn--danger').isDisabled()).toBe(true);
				expect(await off.locator('.t-sheet-actions > .t-btn-reason > .t-help').textContent()).toContain('Muévelos');
				await page.raw.keyboard.press('Escape');
				await off.locator('.t-sheet').waitFor({ state: 'detached' });
				expect(await page.raw.locator('[data-demo="delete-confirm"] .t-dialog .t-decide > .t-btn--destructive').textContent()).toBe('Eliminar');
			} finally {
				await page.close();
			}
		}, 90000);

		it('draws the whole page and its bars under a sheet, also when a finger takes it up', async () => {
			const page = await openManual('components/sheets', { width: 390, height: 750, touch: true, theme });
			try {
				const demo = await openLayer(page.raw, 'sheet');
				expect(await overTheLayer(page.raw, 'sheet')).toEqual([]);
				const grab = await page.rect('[data-demo="sheet"] .t-sheet .grab');
				const rest = (await page.rect('[data-demo="sheet"] .t-sheet')).top;
				const finger = await page.finger();
				await finger.down({ x: 195, y: grab.top + grab.height / 2 });
				for (let y = grab.top - 30; y > 20; y -= 30) await finger.move({ x: 195, y });
				await page.raw.waitForTimeout(300);
				expect((await page.rect('[data-demo="sheet"] .t-sheet')).top, 'the finger took it up').toBeLessThan(rest - 100);
				expect(await overTheLayer(page.raw, 'sheet'), 'held up').toEqual([]);
				await finger.up();
				await page.raw.waitForTimeout(800);
				expect(await overTheLayer(page.raw, 'sheet'), 'released').toEqual([]);
				await demo.getByRole('button', { name: 'Cerrar' }).click();
				await demo.locator('.t-sheet').waitFor({ state: 'detached' });
			} finally {
				await page.close();
			}
		}, 90000);

		for (const width of [390, 1280]) {
			it(`closes a sheet when its veil is touched over the top bar at ${width}`, async () => {
				const page = await openManual('components/sheets', { width, height: 750, touch: width === 390, theme });
				try {
					const demo = await openLayer(page.raw, 'sheet');
					expect(await overTheLayer(page.raw, 'sheet')).toEqual([]);
					await page.raw.mouse.click(30, 20);
					await demo.locator('.t-sheet').waitFor({ state: 'detached', timeout: 5000 });
					// Closed again, the examples go by under the bars as before
					expect(await demo.evaluate((node) => getComputedStyle(node).isolation)).toBe('isolate');
				} finally {
					await page.close();
				}
			}, 90000);

			it(`draws nothing over a dialog, an action sheet or a palette at ${width}`, async () => {
				for (const [doc, id] of [['menus-and-dialogs', 'dialog'], ['menus-and-dialogs', 'action-sheet'], ['command-palette', 'palette']]) {
					// On desktop an action sheet is a menu, with no veil
					if (width === 1280 && id === 'action-sheet') continue;
					const page = await openManual(`components/${doc}`, { width, height: 750, touch: width === 390, theme });
					try {
						await openLayer(page.raw, id);
						expect(await overTheLayer(page.raw, id), id).toEqual([]);
					} finally {
						await page.close();
					}
				}
			}, 120000);
		}

		it('shows every option of the menu an example opens on desktop', async () => {
			const page = await openManual('components/menus-and-dialogs', { width: 1280, height: 750, theme });
			try {
				const demo = page.raw.locator('[data-demo="action-sheet"]');
				await demo.evaluate((node) => node.scrollIntoView({ block: 'center' }));
				await demo.locator('[data-stage] button').first().click();
				const menu = demo.locator('.t-menu-wrap:not(.is-closed) > .t-menu');
				await menu.waitFor({ state: 'visible' });
				await page.raw.waitForTimeout(600);
				const options = await menu.locator('[role="menuitem"]').evaluateAll((items) => items.map((item) => {
					const box = item.getBoundingClientRect();
					return [item.textContent!.trim(), item.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))];
				}));
				expect(options).toEqual([['Editar', true], ['Duplicar', true], ['Compartir', true], ['Eliminar', true]]);
			} finally {
				await page.close();
			}
		}, 90000);
	});
}
