import type { FrameLocator, Page } from 'playwright';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openFixture, openManual, type FixturePage, type OpenOptions } from '../browser/harness';
import { examplesOf, openPieceOf, quietIn } from './drawn';
import { docs as dialog } from './manual/docs/dialog';
import { docs as menus } from './manual/docs/menus-and-dialogs';
import { docs as palette } from './manual/docs/command-palette';
import { docs as sheets } from './manual/docs/sheets';

afterAll(closeHarness);

const desk = { width: 1440, height: 900 };
const phone = { width: 390, height: 844, touch: true };
const box = (page: Page, id: string) => page.locator(`[data-demo="${id}"]`);
const inside = (page: Page, id: string): FrameLocator => box(page, id).frameLocator('iframe');
/** What each example draws open. */
const PIECES = { sheet: '.t-sheet[aria-modal="true"]', dialog: '.t-dialog[aria-modal="true"]', menu: '.t-menu-wrap:not(.is-closed) [role="menu"]' };

/** The page with its examples, once the piece of `id` is drawn open. */
async function openExamples(options: OpenOptions, id: keyof typeof PIECES | 'save-photo-states' = 'sheet'): Promise<FixturePage> {
	const page = await openFixture('ManualExamplesFixture', options);
	await page.raw.waitForSelector(`[data-demo="${id}"] iframe`);
	await box(page.raw, id).scrollIntoViewIfNeeded();
	await settled(page.raw, id);
	return page;
}
/** Waits until the piece takes the hand of a person. */
const settled = (page: Page, id: string) => inside(page, id).locator('.telar:not([inert]) [data-drawn] > *').first().waitFor({ state: 'attached' });

describe('an example that only opened a piece draws it open', () => {
	for (const [size, options] of [['a desktop', desk], ['a phone', phone]] as const) {
		it(`is open without a tap, as wide as its box, with nothing of a phone around it, on ${size}`, async () => {
			const page = await openExamples(options);
			try {
				for (const [id, piece] of Object.entries(PIECES)) {
					await box(page.raw, id).scrollIntoViewIfNeeded();
					await inside(page.raw, id).locator(piece).waitFor();
					const [frame, around] = [await box(page.raw, id).locator('iframe').boundingBox(), await box(page.raw, id).boundingBox()];
					expect(Math.round(around!.width - frame!.width), id).toBe(2);
				}
				const sheet = await inside(page.raw, 'sheet').locator('.t-sheet').boundingBox();
				const frame = await box(page.raw, 'sheet').locator('iframe').boundingBox();
				expect(frame!.height).toBe(560);
				// Two thirds of its window, at its foot
				expect(Math.round(sheet!.y + sheet!.height)).toBe(Math.round(frame!.y + frame!.height));
				expect(sheet!.height).toBeLessThan(400);
				if (size === 'a phone') expect(Math.round(sheet!.width)).toBe(Math.round(frame!.width));
				// Nothing of a phone around the piece or over it: the window has no frame and is alone in its box, and in it the example starts at its corner
				for (const id of Object.keys(PIECES)) {
					const bare = await box(page.raw, id).locator('iframe').evaluate((one: HTMLIFrameElement) => {
						const plain = (node: Element) => {
							const { borderTopWidth, borderTopLeftRadius, boxShadow } = one.ownerDocument.defaultView!.getComputedStyle(node);
							return [borderTopWidth, borderTopLeftRadius, boxShadow].join();
						};
						const inner = one.contentDocument!;
						const behind = inner.querySelector('[data-drawn]')!;
						const { top, left, width } = behind.getBoundingClientRect();
						return {
							alone: one.parentElement!.children.length === 1,
							frames: [one, inner.documentElement, inner.body, behind.parentElement!, behind].map(plain),
							behind: [top, left, inner.documentElement.clientWidth - width],
							// The piece and its veil may be drawn next to the example; nothing else is
							others: [...behind.parentElement!.children].filter((node) => node !== behind && !node.matches('.t-veil, [aria-modal="true"]')).length
						};
					});
					expect(bare, id).toEqual({ alone: true, frames: Array(5).fill('0px,0px,none'), behind: [0, 0, 0], others: 0 });
				}
			} finally {
				await page.close();
			}
		}, 90000);
	}

	it('takes neither the focus nor the place of the page while it opens', async () => {
		const page = await openFixture('ManualExamplesFixture', desk);
		try {
			await page.raw.waitForSelector('[data-demo="palette"] iframe');
			// The palette opens on its field and brings its first option into view; only the top of its example is in the window
			await page.raw.evaluate(() => scrollTo(0, scrollY + document.querySelector('[data-demo="palette"]')!.getBoundingClientRect().top - innerHeight + 60));
			const at = await page.raw.evaluate(() => scrollY);
			expect(at).toBeGreaterThan(0);
			await settled(page.raw, 'palette');
			await inside(page.raw, 'palette').locator('[role="option"]').first().waitFor();
			await quietIn(page, (await (await box(page.raw, 'palette').locator('iframe').elementHandle())!.contentFrame())!);
			await page.quiet();
			expect(await page.raw.evaluate(() => [scrollY, document.activeElement?.tagName, document.body.style.position])).toEqual([at, 'BODY', '']);
		} finally {
			await page.close();
		}
	}, 90000);

	it('lets the page go on scrolling with the wheel over the piece', async () => {
		const page = await openExamples(desk);
		try {
			await inside(page.raw, 'sheet').locator('.t-sheet h2, .t-sheet h4').first().hover();
			const at = await page.raw.evaluate(() => scrollY);
			await page.raw.mouse.wheel(0, 300);
			await expect.poll(() => page.raw.evaluate(() => scrollY)).toBeGreaterThan(at + 200);
		} finally {
			await page.close();
		}
	}, 90000);

	it.runIf(nativeTouch())('lets the page go on scrolling with a finger over the veil', async () => {
		const page = await openExamples(phone);
		try {
			await box(page.raw, 'sheet').evaluate((one) => one.scrollIntoView({ block: 'start' }));
			const { x, y } = (await box(page.raw, 'sheet').locator('iframe').boundingBox())!;
			const before = await page.raw.evaluate(() => scrollY);
			const finger = await page.finger();
			await finger.down({ x: x + 180, y: y + 150 });
			for (let step = 1; step <= 20; step++) await finger.move({ x: x + 180, y: y + 150 - step * 12 });
			await finger.up();
			await expect.poll(() => page.raw.evaluate(() => scrollY)).toBeGreaterThan(before + 150);
			expect(await inside(page.raw, 'sheet').locator(PIECES.sheet).count()).toBe(1);
		} finally {
			await page.close();
		}
	}, 90000);

	it('answers as the component: it is written in, it closes, and Reiniciar ejemplo opens it again as it was', async () => {
		const page = await openExamples(desk);
		try {
			const sheet = inside(page.raw, 'sheet');
			const again = box(page.raw, 'sheet').getByRole('button', { name: 'Reiniciar ejemplo' });
			await sheet.getByLabel('Nombre').fill('Otro nombre');
			expect(await sheet.getByLabel('Nombre').inputValue()).toBe('Otro nombre');
			await sheet.getByRole('button', { name: 'Cerrar' }).click();
			await sheet.locator('.t-sheet').waitFor({ state: 'detached' });
			// Closed, the button of the example is there to open it, as in a product
			await sheet.getByRole('button', { name: 'Abrir hoja' }).click();
			await sheet.locator(PIECES.sheet).waitFor();
			await page.raw.keyboard.press('Escape');
			await sheet.locator('.t-sheet').waitFor({ state: 'detached' });
			await again.click();
			await sheet.locator(PIECES.sheet).waitFor();
			await settled(page.raw, 'sheet');
			expect(await sheet.getByLabel('Nombre').inputValue()).toBe('Elemento uno');
			expect(await again.evaluate((one) => one === document.activeElement)).toBe(true);
		} finally {
			await page.close();
		}
	}, 90000);

	it.runIf(nativeTouch())('closes when it is dragged down, and the page stays where it was', async () => {
		const page = await openExamples(phone);
		try {
			await box(page.raw, 'sheet').evaluate((one) => one.scrollIntoView({ block: 'start' }));
			const at = await page.raw.evaluate(() => scrollY);
			const head = (await inside(page.raw, 'sheet').locator('.t-sheet-head h4').boundingBox())!;
			const finger = await page.finger();
			await finger.down({ x: head.x + 5, y: head.y + 5 });
			for (let step = 1; step <= 10; step++) await finger.move({ x: head.x + 5, y: head.y + 5 + step * 28 });
			await finger.up();
			await inside(page.raw, 'sheet').locator('.t-sheet').waitFor({ state: 'detached' });
			expect(await page.raw.evaluate(() => scrollY)).toBe(at);
		} finally {
			await page.close();
		}
	}, 90000);

	it('lets the keyboard go in and out of the piece', async () => {
		const page = await openExamples(desk);
		try {
			// The last control of the piece: the next one is out of its window
			await inside(page.raw, 'sheet').locator('.t-sheet-foot button').last().focus();
			await page.raw.keyboard.press('Tab');
			await expect.poll(() => page.raw.evaluate(() => document.activeElement?.textContent?.trim())).toBe('Ver código');
			await page.raw.keyboard.press('Shift+Tab');
			await expect.poll(() => page.raw.evaluate(() => document.activeElement?.tagName)).toBe('IFRAME');
		} finally {
			await page.close();
		}
	}, 90000);

	it('changes of mode with the page, with what was written in it', async () => {
		const page = await openExamples({ ...desk, theme: 'light' });
		try {
			const sheet = inside(page.raw, 'sheet');
			const paint = () => sheet.locator('.t-sheet').evaluate((one) => getComputedStyle(one).backgroundColor);
			const light = await paint();
			await sheet.getByLabel('Nombre').fill('Otro nombre');
			await page.raw.evaluate(() => scrollTo(0, 0));
			await page.raw.locator('[data-mode].t-btn').click();
			await expect.poll(() => sheet.locator('.telar').getAttribute('data-theme')).toBe('dark');
			await expect.poll(paint).not.toBe(light);
			expect(await sheet.getByLabel('Nombre').inputValue()).toBe('Otro nombre');
			expect(await sheet.locator('html').evaluate((one) => one.style.colorScheme)).toBe('dark');
		} finally {
			await page.close();
		}
	}, 90000);

	it('shows the code of the example, whose button opens the piece, and the HTML of what is drawn', async () => {
		const page = await openExamples(desk);
		try {
			const one = box(page.raw, 'sheet');
			await one.getByRole('button', { name: 'Ver código' }).click();
			await one.locator('[data-code] code').first().waitFor();
			expect(await one.locator('[data-code] code').first().textContent()).toContain('let open = $state(false);');
			await one.locator('[data-code]').getByText('HTML', { exact: true }).click();
			await expect.poll(() => one.locator('[data-code] code:visible').first().textContent()).toContain('aria-modal="true"');
		} finally {
			await page.close();
		}
	}, 90000);
});

describe('an example with the states of one screen', () => {
	const id = 'summary-bar-states';

	it('has a pill of Telar for each state and, in sight, the sentence of the chosen one; each shows its state and its code', async () => {
		const page = await openExamples(desk);
		try {
			const one = box(page.raw, id);
			const pills = one.locator('[data-states] .t-pill');
			expect(await pills.allTextContents()).toEqual(['Normal', 'Apagada', 'Cifras grandes', 'En computadora']);
			expect(await one.locator('[data-states] p').textContent()).toBe('Cuenta arriba, total abajo.');
			await one.getByRole('button', { name: 'Ver código' }).click();
			await expect.poll(() => one.locator('[data-code] code').first().textContent()).toContain('2 elementos');
			await pills.nth(3).click();
			expect(await pills.evaluateAll((all) => all.map((pill) => pill.getAttribute('aria-pressed')))).toEqual(['false', 'false', 'false', 'true']);
			expect(await one.locator('[data-states] p').textContent()).toBe('Centrada, sobre el borde inferior.');
			expect(await one.locator('[data-stage] .t-sumbar--wide').getByText('Continuar').count()).toBe(1);
			await expect.poll(() => one.locator('[data-code] code').first().textContent()).toContain('t-sumbar--wide');
			expect(await one.locator('[data-code]').getByText('SummaryBarDesktop.svelte').count()).toBeGreaterThan(0);
		} finally {
			await page.close();
		}
	}, 90000);

	it('changes the state of a piece that is drawn open in the same window, already open', async () => {
		const page = await openExamples(desk, 'save-photo-states');
		try {
			const one = box(page.raw, 'save-photo-states');
			const sheet = inside(page.raw, 'save-photo-states');
			await sheet.locator('html').evaluate(() => ((window as unknown as { same: boolean }).same = true));
			await one.getByRole('button', { name: 'Guardando' }).click();
			await sheet.locator('.t-sheet [aria-busy="true"]').first().waitFor();
			expect(await sheet.locator('html').evaluate(() => (window as unknown as { same?: boolean }).same)).toBe(true);
			expect(await sheet.locator('.t-sheet').count()).toBe(1);
		} finally {
			await page.close();
		}
	}, 90000);

	it('keeps its pills inside a phone, and the chosen one comes whole into view', async () => {
		const page = await openExamples({ ...phone, width: 320 });
		try {
			const row = (await box(page.raw, id).boundingBox())!;
			const last = box(page.raw, id).getByRole('button', { name: 'En computadora' });
			expect((await last.boundingBox())!.x + 1).toBeGreaterThan(row.x + row.width);
			await last.evaluate((one: HTMLElement) => one.click());
			await expect.poll(async () => { const pill = (await last.boundingBox())!; return pill.x + pill.width; }).toBeLessThanOrEqual(row.x + row.width - 15);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	}, 90000);
});

describe('the pieces the pages of the manual draw open', () => {
	it('open in the next state too when a dialog was left open over the sheet, and the sentence reads its code as code', async () => {
		const page = await openManual('components/sheets', desk);
		try {
			const { frame } = await openPieceOf(page.raw, 'delete');
			await frame.locator('.t-sheet .t-btn--danger').click();
			await frame.getByRole('alertdialog').waitFor();
			const { demo } = await openPieceOf(page.raw, 'delete-disabled');
			expect(await frame.locator('[aria-modal="true"]').count()).toBe(1);
			expect(await frame.locator('.t-sheet .t-btn--danger').isDisabled()).toBe(true);
			expect(await demo.locator('[data-states] code').allTextContents()).toEqual(['disabled', 'disabledReason']);
			// In the line of the sentence, and not in a column of its own
			expect(await demo.locator('[data-states] code').evaluateAll((all) => all.map((one) => getComputedStyle(one).display))).toEqual(['inline', 'inline']);
		} finally {
			await page.close();
		}
	}, 60000);

	for (const [size, options] of [['a desktop', desk], ['a phone', phone]] as const) {
		it(`are whole in their window, with the button that opens them in sight behind, on ${size}`, async () => {
			for (const [name, docs] of Object.entries({ sheets, dialog, 'menus-and-dialogs': menus, 'command-palette': palette })) {
				const page = await openManual(`components/${name}`, options);
				try {
					const ids = docs.sections.flatMap((section) => section.blocks.flatMap((block) => ('drawn' in block ? examplesOf(block) : [])));
					expect(ids.length, name).toBeGreaterThan(0);
					for (const id of ids) {
						const { frame } = await openPieceOf(page.raw, id);
						const found = await frame.evaluate(() => {
							const piece = document.querySelector('[aria-modal="true"], .t-menu-wrap:not(.is-closed) > .t-menu')!;
							const { top, bottom } = piece.getBoundingClientRect();
							const button = [...document.querySelectorAll('[data-drawn] button, [data-drawn] [aria-haspopup]')].find((one) => !one.closest('[aria-modal="true"], .t-menu'))!.getBoundingClientRect();
							return {
								hidden: Math.max(0, ...[piece, ...piece.querySelectorAll('*')].filter((one) => /auto|scroll/.test(getComputedStyle(one).overflowY)).map((one) => one.scrollHeight - one.clientHeight)),
								inside: top >= 0 && bottom <= innerHeight + 0.5,
								// A menu that opens upward is over its button
								button: button.top >= 0 && button.bottom <= innerHeight && (button.bottom <= top || (piece.matches('.t-menu') && button.top >= bottom))
							};
						});
						// The palette opens at the top of its window, over whatever is there, and a whole sheet leaves only 24 over it
						expect(found, `${name}/${id}`).toEqual({ hidden: expect.closeTo(0, 0), inside: true, button: name !== 'command-palette' && id !== 'expanded' });
					}
				} finally {
					await page.close();
				}
			}
		}, 120000);
	}
});
