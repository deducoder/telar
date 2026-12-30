import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openManual, behaviorThemes } from '../browser/harness';
import type { Frame, Page } from 'playwright';
import { openPieceOf } from './drawn';

afterAll(closeHarness);

/** Opens, over the page, the sheet with the options of a page: the only example that still opens its layer there and not in a window of its own. */
async function openOverThePage(page: Page) {
	const demo = page.locator('[data-demo="your-own-buttons"]');
	await demo.evaluate((node) => node.scrollIntoView({ block: 'center' }));
	await demo.getByRole('button', { name: 'Más opciones de solicitudes' }).click();
	await demo.locator('[aria-modal="true"]').waitFor({ state: 'visible' });
	await page.waitForTimeout(600);
	return demo;
}
/** What is drawn over the open layer of an example, of the page and the bars of the manual or of its own window: over a grid of all of it, every point is its veil or its panel. */
const overTheLayer = (where: Page | Frame) => where.evaluate(() => {
	const own = [...document.querySelectorAll(':is([data-demo], [data-drawn]) :is(.t-veil, [aria-modal="true"])')];
	const found = new Set<string>();
	for (let x = 6; x < innerWidth; x += 12) {
		for (let y = 6; y < innerHeight; y += 12) {
			const hit = document.elementFromPoint(x, y);
			if (hit && !own.some((one) => one.contains(hit))) found.add(`${hit.tagName.toLowerCase()} ${(hit.textContent ?? '').trim().slice(0, 20)}`);
		}
	}
	return [...found];
});
/** The sheet of an example held by its grip and taken up by a finger, `at` being where its window starts in the page. */
async function takenUp(page: Awaited<ReturnType<typeof openManual>>, where: Page | Frame, at: { x: number; y: number }) {
	const box = (selector: string) => where.locator(selector).first().evaluate((node) => node.getBoundingClientRect().toJSON() as DOMRect);
	const [grab, rest] = [await box('.t-sheet[aria-modal="true"] .grab'), (await box('.t-sheet[aria-modal="true"]')).top];
	const x = at.x + grab.left + grab.width / 2;
	const finger = await page.finger();
	await finger.down({ x, y: at.y + grab.top + grab.height / 2 });
	for (let y = grab.top - 30; y > 20; y -= 30) await finger.move({ x, y: at.y + y });
	await page.raw.waitForTimeout(300);
	expect((await box('.t-sheet[aria-modal="true"]')).top, 'the finger took it up').toBeLessThan(rest - 60);
	expect(await overTheLayer(where), 'held up').toEqual([]);
	await finger.up();
	await page.raw.waitForTimeout(800);
	expect(await overTheLayer(where), 'released').toEqual([]);
}

for (const theme of behaviorThemes) {
	describe(`the examples of the manual under its bars on the phone (${theme})`, () => {
		it('never draw an element of an example over the top bar or over On this page, open or closed', async () => {
			const page = await openManual('components/file-upload', { width: 390, height: 844, touch: true, theme });
			try {
				const menu = page.raw.locator('[data-demo="profile-photo"] .t-menu').first();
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

	describe(`the layer of an example of the manual (${theme})`, () => {
		for (const width of [390, 1280]) {
			it(`has a veil as large as its window and a dialog of its own width at ${width}`, async () => {
				const page = await openManual('components/dialog', { width, height: 750, touch: width === 390, theme });
				try {
					const { demo, frame } = await openPieceOf(page.raw, 'dialog');
					const around = (await demo.locator('iframe').boundingBox())!;
					const veil = (await frame.locator('.t-veil').boundingBox())!;
					expect([veil.x, veil.y, veil.width, veil.height].map(Math.round)).toEqual([around.x, around.y, around.width, around.height].map(Math.round));
					const dialog = frame.locator('.t-dialog');
					expect(await dialog.evaluate((node: HTMLElement) => node.offsetWidth)).toBe(Math.min(432, Math.round(around.width) - 48));
					await dialog.locator('button').first().focus();
					await page.raw.keyboard.press('Escape');
					await dialog.waitFor({ state: 'detached' });
				} finally {
					await page.close();
				}
			}, 90000);
		}

		it('shows the answers of a dialog side by side, stacked and alone, and says that every dialog of Telar answers so', async () => {
			const page = await openManual('components/dialog', { width: 390, height: 844, touch: true, theme });
			try {
				const text = await page.raw.locator('[data-demo="dialog"]').evaluate((demo) => demo.previousElementSibling?.textContent ?? '');
				expect(text).toContain('todo diálogo de Telar');
				const found: Record<string, string> = {};
				for (const id of ['dialog', 'dialog-stacked', 'dialog-one']) {
					const { frame } = await openPieceOf(page.raw, id);
					found[id] = await frame.locator('.t-dialog .t-decide').evaluate((pair) => {
						const boxes = [...pair.querySelectorAll('button')].map((button) => button.getBoundingClientRect());
						const full = Math.round(pair.getBoundingClientRect().width);
						if (boxes.length === 1) return Math.round(boxes[0].width) === full ? 'alone at full width' : 'alone, narrow';
						const [other, confirm] = boxes;
						if (Math.round(other.width) !== Math.round(confirm.width)) return 'of two widths';
						return Math.round(other.top) === Math.round(confirm.top) ? 'side by side' : confirm.top < other.top ? 'stacked, confirm on top' : 'stacked, confirm below';
					});
					await frame.locator('.t-dialog button').first().focus();
					await page.raw.keyboard.press('Escape');
					await frame.locator('.t-dialog').waitFor({ state: 'detached' });
				}
				expect(found).toEqual({ dialog: 'side by side', 'dialog-stacked': 'stacked, confirm on top', 'dialog-one': 'alone at full width' });
			} finally {
				await page.close();
			}
		}, 90000);

		it('shows deleting from a sheet available, disabled with its reason and its confirmation', async () => {
			const page = await openManual('components/sheets', { width: 390, height: 844, touch: true, theme });
			try {
				const { frame } = await openPieceOf(page.raw, 'delete');
				const remove = frame.locator('.t-sheet .body .t-btn--danger');
				expect(await remove.isEnabled()).toBe(true);
				// It is asked over the sheet: Cancel leaves the sheet as it was, and only the other answer ends it
				const asked = frame.locator('.t-dialog');
				await remove.click();
				await asked.locator('.t-decide > .t-btn--text').click();
				await asked.waitFor({ state: 'detached' });
				expect(await frame.locator('.t-sheet').count()).toBe(1);
				await remove.click();
				await asked.locator('.t-decide > .t-btn--destructive').click();
				await frame.locator('.t-sheet').waitFor({ state: 'detached' });
				const { frame: off } = await openPieceOf(page.raw, 'delete-disabled');
				expect(await off.locator('.t-sheet .body .t-btn-reason > .t-btn--danger').isDisabled()).toBe(true);
				expect(await off.locator('.t-sheet .body .t-btn-reason > .t-help').textContent()).toContain('Muévelos');
				await off.locator('.t-sheet button').first().focus();
				await page.raw.keyboard.press('Escape');
				await off.locator('.t-sheet').waitFor({ state: 'detached' });
				// And already asked, over its sheet
				const { frame: both } = await openPieceOf(page.raw, 'delete-confirm');
				expect(await both.locator('[aria-modal="true"]').count()).toBe(2);
				expect(await both.locator('.t-dialog .t-decide > .t-btn--destructive').textContent()).toBe('Eliminar');
			} finally {
				await page.close();
			}
		}, 90000);

		it('draws the whole page and its bars under a sheet that opens over it, also when a finger takes it up', async () => {
			const page = await openManual('components/app-bar', { width: 390, height: 750, touch: true, theme });
			try {
				const demo = await openOverThePage(page.raw);
				expect(await overTheLayer(page.raw)).toEqual([]);
				await takenUp(page, page.raw, { x: 0, y: 0 });
				await demo.getByRole('button', { name: 'Cerrar' }).click();
				await demo.locator('.t-sheet').waitFor({ state: 'detached' });
			} finally {
				await page.close();
			}
		}, 90000);

		// The finger the harness makes in WebKit lives in the page and cannot go into a window of its own
		it.runIf(nativeTouch())('draws its whole window under a sheet, also when a finger takes it up', async () => {
			const page = await openManual('components/sheets', { width: 390, height: 750, touch: true, theme });
			try {
				const { demo, frame } = await openPieceOf(page.raw, 'try-sheet');
				expect(await overTheLayer(frame)).toEqual([]);
				await takenUp(page, frame, (await demo.locator('iframe').boundingBox())!);
				await frame.getByRole('button', { name: 'Cerrar' }).click();
				await frame.locator('.t-sheet').waitFor({ state: 'detached' });
			} finally {
				await page.close();
			}
		}, 90000);

		for (const width of [390, 834]) {
			it(`closes a sheet that opens over the page when its veil is touched over the top bar at ${width}`, async () => {
				const page = await openManual('components/app-bar', { width, height: 750, touch: width === 390, theme });
				try {
					const demo = await openOverThePage(page.raw);
					expect(await overTheLayer(page.raw)).toEqual([]);
					await page.raw.mouse.click(30, 20);
					await demo.locator('.t-sheet').waitFor({ state: 'detached', timeout: 5000 });
					// Closed again, the examples go by under the bars as before
					expect(await demo.evaluate((node) => getComputedStyle(node).isolation)).toBe('isolate');
				} finally {
					await page.close();
				}
			}, 90000);
		}

		for (const width of [390, 1280]) {
			it(`closes a sheet when its veil is touched in its window at ${width}`, async () => {
				const page = await openManual('components/sheets', { width, height: 750, touch: width === 390, theme });
				try {
					const { demo, frame } = await openPieceOf(page.raw, 'try-sheet');
					expect(await overTheLayer(frame)).toEqual([]);
					const { x, y } = (await demo.locator('iframe').boundingBox())!;
					// Under the bars of the page, which may cover the top of the window
					await page.raw.mouse.click(x + 30, y + 80);
					await frame.locator('.t-sheet').waitFor({ state: 'detached', timeout: 5000 });
				} finally {
					await page.close();
				}
			}, 90000);

			it(`draws nothing over a dialog, an action sheet or a palette at ${width}`, async () => {
				for (const [doc, id] of [['dialog', 'dialog'], ['menus-and-dialogs', 'action-sheet'], ['command-palette', 'palette']]) {
					const page = await openManual(`components/${doc}`, { width, height: 750, touch: width === 390, theme });
					try {
						const { frame } = await openPieceOf(page.raw, id);
						expect(await overTheLayer(frame), id).toEqual([]);
					} finally {
						await page.close();
					}
				}
			}, 120000);
		}

		it('shows every option of the menu an example opens on desktop', async () => {
			const page = await openManual('components/app-bar', { width: 1280, height: 750, theme });
			try {
				const demo = page.raw.locator('[data-demo="your-own-buttons"]');
				await demo.evaluate((node) => node.scrollIntoView({ block: 'center' }));
				await demo.getByRole('button', { name: 'Más opciones de solicitudes' }).click();
				const menu = demo.locator('.t-menu-wrap:not(.is-closed) > .t-menu');
				await menu.waitFor({ state: 'visible' });
				await page.raw.waitForTimeout(600);
				const options = await menu.locator('[role="menuitem"]').evaluateAll((items) => items.map((item) => {
					const box = item.getBoundingClientRect();
					return [item.textContent!.trim(), item.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))];
				}));
				expect(options).toEqual([['Pausar solicitudes', true], ['Horario de atención', true], ['Ajustes de solicitudes', true]]);
			} finally {
				await page.close();
			}
		}, 90000);
	});
}
