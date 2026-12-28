import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;
const KEYBOARD = 320;
describe('a sheet that the page unmounts while it is open', () => {
	it('is still seen while it leaves, and is gone when it has left', async () => {
		const page = await openFixture('UnmountedSheet', phone);
		try {
			await page.evaluate(() => (window as unknown as { __unmount: () => void }).__unmount());
			expect(await page.evaluate(() => !!document.querySelector('.t-sheet'))).toBe(true);
			expect(await page.evaluate(() => document.querySelector('.t-sheet')!.getAnimations().length > 0)).toBe(true);
			await page.raw.waitForFunction(() => !document.querySelector('.t-sheet') && !document.querySelector('.t-veil'));
			expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
		} finally {
			await page.close();
		}
	});
});

describe('a sheet that closes when the history changes', () => {
	it('leaves, frees the page and lets it scroll again', async () => {
		const page = await openFixture('NavigatedSheet', phone);
		try {
			await page.scrollTo(300);
			await page.evaluate(() => (window as unknown as { __open: () => void }).__open());
			await page.raw.waitForSelector('.t-sheet');
			expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');
			await page.raw.goBack();
			await page.raw.waitForFunction(() => !document.querySelector('.t-sheet') && !document.querySelector('.t-veil'));
			expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
			expect(await page.evaluate(() => location.hash)).toBe('');
			await page.scrollTo(600);
			expect(await page.evaluate(() => window.scrollY)).toBe(600);
		} finally {
			await page.close();
		}
	});
});

describe('a list of requests whose detail opens in a sheet by route', () => {
	it('opens the detail of the request that is tapped and, going back, leaves the list where it was', async () => {
		const page = await openFixture('NavigatedSheet', phone);
		try {
			const requests = page.raw.locator('a.t-row[data-request]');
			expect(await requests.count()).toBeGreaterThanOrEqual(20);
			const row = requests.nth(12);
			const [id, name] = [await row.getAttribute('data-request'), await row.getAttribute('data-name')];
			await row.click();
			await page.raw.waitForSelector('.t-sheet');
			const text = await page.raw.locator('.t-sheet').first().textContent();
			expect(text).toContain(`Solicitud #${id}`);
			expect(text).toContain(name!);
			expect(await page.evaluate(() => location.hash)).toBe('#sheet');
			// The body is fixed where the page was while the sheet is open: that place is how far up the body went
			const scrolled = await page.evaluate(() => Math.round(-document.body.getBoundingClientRect().top));
			expect(scrolled).toBeGreaterThan(0);
			await page.raw.goBack();
			await page.raw.waitForFunction(() => !document.querySelector('.t-sheet') && !document.querySelector('.t-veil'));
			expect(await page.evaluate(() => window.scrollY)).toBe(scrolled);
		} finally {
			await page.close();
		}
	});

	it('closes by the route too when the sheet is closed from its own button', async () => {
		const page = await openFixture('NavigatedSheet', phone);
		try {
			await page.raw.locator('a.t-row[data-request]').first().click();
			await page.raw.waitForSelector('.t-sheet');
			await page.raw.click('.t-sheet [aria-label="Cerrar"]');
			await page.raw.waitForFunction(() => !document.querySelector('.t-sheet'));
			await page.raw.waitForFunction(() => location.hash === '');
		} finally {
			await page.close();
		}
	});
});

describe('a long page scrolled down with a sheet, a dialog and a toast', () => {
	it('keeps every layer on the screen the person sees, in its order, without moving the page', async () => {
		const page = await openFixture('LongPageLayers', phone);
		try {
			const view = await page.evaluate(() => [innerWidth, innerHeight]);
			const inView = async (selector: string) => {
				const box = await page.rect(selector);
				expect(box.top).toBeGreaterThanOrEqual(0);
				expect(box.bottom).toBeLessThanOrEqual(view[1]);
				expect(box.left).toBeGreaterThanOrEqual(0);
				expect(box.right).toBeLessThanOrEqual(view[0]);
				return box;
			};
			await page.raw.waitForSelector('.t-dialog');
			// A sheet of a phone is as tall as the screen and sits lower at medium: what has to be in sight is its top.
			const sheet = await page.rect('.t-sheet');
			expect(sheet.top).toBeGreaterThan(0);
			expect(sheet.top).toBeLessThan(view[1]);
			expect(sheet.left).toBe(0);
			expect(sheet.right).toBe(view[0]);
			const dialog = await inView('.t-dialog');
			await inView('[role="status"], [role="alert"]');
			// The page opened scrolled to 1500 and the layers keep it there: the body is fixed that far up
			expect(await page.evaluate(() => Math.round(-document.body.getBoundingClientRect().top))).toBe(1500);
			// The dialog is the one on top at its center, and the sheet is under it.
			expect(await page.raw.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('.t-dialog'), [dialog.left + dialog.width / 2, dialog.top + dialog.height / 2])).toBe(true);
			const veils = await page.evaluate(() => [...document.querySelectorAll('.t-veil')].map((one) => { const { top, bottom } = one.getBoundingClientRect(); return [top, bottom]; }));
			for (const [top, bottom] of veils) {
				expect(top).toBeLessThanOrEqual(0);
				expect(bottom).toBeGreaterThanOrEqual(view[1]);
			}
		} finally {
			await page.close();
		}
	});
});

describe('a page of items with its editing sheet, a question and a notice over it', () => {
	it('has the items behind, the sheet that edits one, a destructive question and the notice of the save', async () => {
		const page = await openFixture('LongPageLayers', phone);
		try {
			await page.raw.waitForSelector('.t-dialog');
			expect(await page.raw.locator('a.t-card--photo').count()).toBeGreaterThanOrEqual(20);
			expect(await page.raw.locator('.t-sheet').first().textContent()).toContain('Editar elemento');
			expect(await page.raw.locator('.t-dialog').textContent()).toContain('¿Eliminar este elemento?');
			expect(await page.raw.locator('.t-dialog .t-btn--destructive').count()).toBe(1);
			expect(await page.raw.locator('[role="status"], [role="alert"]').first().textContent()).toContain('Elemento guardado');
		} finally {
			await page.close();
		}
	});
});

describe('a page without a box-sizing reset', () => {
	it('keeps the fields, the action and the dialog inside the layers', async () => {
		const page = await openFixture('WithoutBoxSizingReset', phone);
		try {
			await page.raw.waitForSelector('.t-dialog');
			const inside = async (child: string, parent: string) => {
				const [c, p] = [await page.rect(child), await page.rect(parent)];
				expect(c.left, child).toBeGreaterThanOrEqual(p.left);
				expect(c.right, child).toBeLessThanOrEqual(p.right);
			};
			await inside('.t-sheet input', '.t-sheet');
			await inside('.t-sheet textarea', '.t-sheet');
			await inside('.t-sheet .t-iconbtn--primary', '.t-sheet');
			await inside('.t-dialog .t-btn--primary', '.t-dialog');
			const page$ = await page.rect('input[aria-label="On the page"]');
			expect(page$.right).toBeLessThanOrEqual(360);
		} finally {
			await page.close();
		}
	});
});

describe('an extended sheet with a section and a field, with the keyboard open', () => {
	it('keeps the size and the place of the sheet when the section shows in it, and the field in sight', async () => {
		const page = await openFixture('ExtendedSheetWithSection', phone);
		try {
			await page.raw.waitForSelector('.t-sheet');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			const edges = () =>
				page.evaluate(() => {
					const { top, bottom, left, right } = document.querySelector('.t-sheet')!.getBoundingClientRect();
					return { top, bottom, left, right };
				});
			const before = await edges();
			await page.raw.click('#more');
			await page.raw.waitForSelector('#inside', { state: 'visible' });
			await page.raw.waitForFunction(() => [...document.querySelectorAll('.t-sheet')].every((one) => one.getAnimations().length === 0));
			// The section is shown inside the sheet: it is still the only one, and it did not move.
			expect(await page.raw.locator('.t-sheet').count()).toBe(1);
			expect(await edges()).toEqual(before);
			await page.raw.focus('#inside');
			await page.cutViewport({ height: 760 - KEYBOARD });
			await page.raw.waitForTimeout(500);
			// The keyboard does not move the sheet or change its height: only its body makes room for it.
			const sheet = await edges();
			expect(sheet.top).toBeCloseTo(before.top, 0);
			expect(sheet.left).toBeCloseTo(0, 0);
			expect(sheet.right).toBeCloseTo(360, 0);
			expect(sheet.bottom).toBeCloseTo(before.bottom, 0);
			const field = await page.rect('#inside');
			expect(field.top).toBeGreaterThanOrEqual(0);
			expect(field.bottom).toBeLessThanOrEqual(760 - KEYBOARD);
		} finally {
			await page.close();
		}
	});
});

describe('a form in an extended sheet, with its details in a section', () => {
	it('has its labelled fields, a category to choose and a Guardar check in its head', async () => {
		const page = await openFixture('ExtendedSheetWithSection', phone);
		try {
			await page.raw.waitForSelector('.t-sheet');
			const sheet = page.raw.locator('.t-sheet');
			for (const label of ['Nombre', 'Monto', 'Descripción']) expect(await sheet.getByLabel(label, { exact: true }).count(), label).toBe(1);
			expect(await sheet.getByRole('radio').count()).toBeGreaterThanOrEqual(3);
			const save = sheet.getByRole('button', { name: 'Guardar' });
			expect(await save.count()).toBe(1);
			expect(await sheet.locator('.t-sheet-head .t-iconbtn--primary').getAttribute('aria-label')).toBe('Guardar');
			const box = await save.boundingBox();
			expect(box!.y).toBeLessThan(300);
			// The amount is typed after a $ that the field shows, not one the person types
			expect(await sheet.locator('.t-affix .pre').first().textContent()).toBe('$');
		} finally {
			await page.close();
		}
	});

	it('opens the details section from its row, with its two fields and the first one under the keyboard in sight', async () => {
		const page = await openFixture('ExtendedSheetWithSection', phone);
		try {
			await page.raw.waitForSelector('.t-sheet');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			expect(await page.raw.locator('#more').textContent()).toContain('Detalles');
			await page.raw.click('#more');
			await page.raw.waitForSelector('#inside', { state: 'visible' });
			await page.raw.waitForFunction(() => [...document.querySelectorAll('.t-sheet')].every((one) => one.getAnimations().length === 0));
			const section = page.raw.locator('.t-sheet');
			expect(await section.getByLabel('Monto extra', { exact: true }).getAttribute('id')).toBe('inside');
			expect(await section.getByLabel('Tiempo', { exact: true }).count()).toBe(1);
			await page.raw.focus('#inside');
			await page.cutViewport({ height: 760 - KEYBOARD });
			await page.raw.waitForTimeout(500);
			const field = await page.rect('#inside');
			expect(field.top).toBeGreaterThanOrEqual(0);
			expect(field.bottom).toBeLessThanOrEqual(760 - KEYBOARD);
		} finally {
			await page.close();
		}
	});
});

describe('a desktop at 1280 with a side panel and a dialog over it', () => {
	it('covers the panel and the navigation with the veil and centers the dialog on the screen', async () => {
		const page = await openFixture('DesktopPanelWithDialog', { width: 1280, height: 800 });
		try {
			const panel = await page.rect('.t-sidepanel');
			await page.raw.click('.t-sidepanel .t-btn--primary');
			await page.raw.waitForSelector('.t-dialog');
			await page.raw.waitForFunction(() => document.querySelector('.t-dialog')!.getAnimations().length === 0);
			const dialog = await page.rect('.t-dialog');
			expect(dialog.left + dialog.width / 2).toBeCloseTo(640, 0);
			expect(dialog.top + dialog.height / 2).toBeCloseTo(400, 0);
			const veil = await page.rect('.t-veil');
			expect([veil.left, veil.top, veil.right, veil.bottom]).toEqual([0, 0, 1280, 800]);
			expect(await page.rect('.t-sidepanel')).toEqual(panel);
			// A click on the panel under the veil does not reach it: the dialog keeps the focus.
			expect(await page.evaluate(() => !!document.activeElement?.closest('.t-dialog'))).toBe(true);
			expect(await page.raw.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('.t-veil, .t-dialog'), [panel.left + 20, panel.top + 20])).toBe(true);
		} finally {
			await page.close();
		}
	});
});

describe('a list of items with a sheet to edit them', () => {
	const settled = (page: Awaited<ReturnType<typeof openFixture>>) =>
		page.raw.waitForFunction(() => Array.from(document.querySelectorAll('.t-sheet, .t-dialog')).every((one) => one.getAnimations().length === 0));
	const rowsOf = (page: Awaited<ReturnType<typeof openFixture>>) => page.raw.locator('.t-row--open[data-name]').count();

	it('opens the sheet to edit the item when its row is tapped, and the sheet has only the X, the title and the check up there', async () => {
		const page = await openFixture('ItemRows', phone);
		try {
			const row = await page.rect('[data-name="Elemento dos"]');
			await page.raw.touchscreen.tap(row.left + 60, row.top + row.height / 2);
			await page.raw.waitForSelector('.t-sheet');
			await settled(page);
			const head = page.raw.locator('.t-sheet-head');
			expect(await head.locator('button').evaluateAll((all) => all.map((one) => one.getAttribute('aria-label')))).toEqual(['Cerrar', 'Guardar']);
			expect(await head.locator('[aria-haspopup]').count()).toBe(0);
			expect(await page.raw.locator('.t-sheet .t-btn').count()).toBe(0);
			expect(await page.raw.inputValue('#item-name')).toBe('Elemento dos');
		} finally {
			await page.close();
		}
	});

	it('shows duplicar, compartir, ocultar and, apart, eliminar in a sheet on a phone', async () => {
		const page = await openFixture('ItemRows', phone);
		try {
			await page.raw.getByRole('button', { name: 'Opciones de Elemento dos' }).tap();
			await page.raw.waitForSelector('.t-sheet');
			await settled(page);
			// The sheet of the options and not the one that edits the item
			expect(await page.raw.locator('.t-sheet').count()).toBe(1);
			expect(await page.raw.locator('#item-name').count()).toBe(0);
			const sheet = page.raw.getByRole('dialog', { name: 'Elemento dos', exact: true });
			expect((await sheet.locator('button:not(.t-iconbtn)').allTextContents()).map((text) => text.trim())).toEqual(['Duplicar', 'Compartir', 'Ocultar', 'Eliminar']);
			const danger = (await sheet.locator('.t-btn--danger').boundingBox())!;
			const last = (await sheet.locator('.t-row').last().boundingBox())!;
			expect((await sheet.locator('.t-btn--danger').textContent())!.trim()).toBe('Eliminar');
			expect(danger.y - (last.y + last.height)).toBeGreaterThan(8);
		} finally {
			await page.close();
		}
	});

	it('shows the same options in a menu on a desktop, not in a sheet', async () => {
		const page = await openFixture('ItemRows', { width: 1280, height: 800 });
		try {
			await page.raw.getByRole('button', { name: 'Opciones de Elemento dos' }).click();
			await page.raw.waitForSelector('.t-menu-wrap:not(.is-closed) [role="menuitem"]');
			expect(await page.raw.locator('.t-sheet').count()).toBe(0);
			const items = page.raw.locator('.t-row--open[data-name="Elemento dos"] [role="menuitem"]');
			expect(await items.allTextContents()).toEqual(['Duplicar', 'Compartir', 'Ocultar', 'Eliminar']);
		} finally {
			await page.close();
		}
	});

	it('confirms eliminar with a dialog: cancel keeps the row and confirm removes it', async () => {
		const page = await openFixture('ItemRows', phone);
		try {
			const choose = async () => {
				await page.raw.getByRole('button', { name: 'Opciones de Elemento dos' }).tap();
				await page.raw.waitForSelector('.t-sheet');
				await settled(page);
				await page.raw.locator('.t-sheet .t-btn--danger').tap();
				await page.raw.waitForSelector('[role="alertdialog"]');
				await settled(page);
			};
			await choose();
			expect(await page.raw.locator('.t-dialog').getByRole('heading').textContent()).toBe('¿Eliminar este elemento?');
			expect(await rowsOf(page)).toBe(3);
			await page.raw.getByRole('button', { name: 'Cancelar' }).tap();
			await page.raw.waitForSelector('[role="alertdialog"]', { state: 'detached' });
			expect(await rowsOf(page)).toBe(3);
			await choose();
			await page.raw.locator('.t-dialog .t-btn--destructive').tap();
			await page.raw.waitForSelector('[role="alertdialog"]', { state: 'detached' });
			expect(await rowsOf(page)).toBe(2);
		} finally {
			await page.close();
		}
	});

	it('puts the button to add an option at the end of the list of a section, and not in its head', async () => {
		const page = await openFixture('ItemRows', phone);
		try {
			await page.raw.locator('.t-row-open').first().tap();
			await page.raw.waitForSelector('.t-sheet');
			await settled(page);
			await page.raw.getByRole('link', { name: /Opciones/ }).tap();
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Opciones');
			await settled(page);
			const section = page.raw.locator('.t-sheet[aria-label="Opciones"]');
			await expect.poll(() => section.locator('.t-sheet-head button:visible').evaluateAll((all) => all.map((one) => one.getAttribute('aria-label')))).toEqual(['Regresar', 'Listo']);
			const rows = section.locator('#options .t-row');
			const last = (await rows.last().boundingBox())!;
			const add = (await section.locator('#add-option').boundingBox())!;
			expect(add.y).toBeGreaterThanOrEqual(last.y + last.height);
			const body = (await section.locator('#options').boundingBox())!;
			expect(Math.abs(add.width - body.width)).toBeLessThan(1);
			await section.locator('#add-option').tap();
			expect(await rows.count()).toBe(3);
			const after = (await section.locator('#add-option').boundingBox())!;
			expect(after.y).toBeGreaterThan(add.y);
		} finally {
			await page.close();
		}
	});

	it('adds an option after removing one, without repeating the name of another', async () => {
		const page = await openFixture('ItemRows', phone);
		try {
			const errors: string[] = [];
			page.raw.on('pageerror', (error) => errors.push(error.message));
			await page.raw.locator('.t-row-open').first().tap();
			await page.raw.waitForSelector('.t-sheet');
			await settled(page);
			await page.raw.getByRole('link', { name: /Opciones/ }).tap();
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Opciones');
			await settled(page);
			const section = page.raw.locator('.t-sheet[aria-label="Opciones"]');
			await section.getByRole('button', { name: 'Quitar Opción uno' }).tap();
			await section.locator('#add-option').tap();
			await section.locator('#add-option').tap();
			const names = await section.locator('#options .t-row > span').allTextContents();
			expect(names).toEqual(['Opción dos', 'Opción 3', 'Opción 4']);
			expect(new Set(names).size).toBe(names.length);
			expect(errors).toEqual([]);
		} finally {
			await page.close();
		}
	});
});
