import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;
type Page = Awaited<ReturnType<typeof openFixture>>;

const frame = (page: Page) =>
	page.evaluate(() => {
		const sheets = Array.from(document.querySelectorAll('.t-sheet'));
		const r = sheets[0].getBoundingClientRect();
		return {
			sheets: sheets.length,
			veils: document.querySelectorAll('.t-veil').length,
			top: Math.round(r.top * 10) / 10,
			height: Math.round(r.height * 10) / 10,
			left: Math.round(r.left),
			title: sheets[0].querySelector('.t-sheet-head h4')!.textContent,
			slidingIn: sheets.some((sheet) => sheet.hasAttribute('data-from'))
		};
	});

const settle = (page: Page) =>
	page.raw.waitForFunction(() => Array.from(document.querySelectorAll('.t-sheet')).every((s) => s.getAnimations().length === 0));

async function openSection(page: Page, size: 'half' | 'full') {
	await page.raw.click('#open');
	await settle(page);
	if (size === 'full') {
		await page.raw.click('#grow');
		await settle(page);
	}
	await page.raw.click('#open-section');
	await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Section');
	await settle(page);
}

for (const size of ['half', 'full'] as const) {
	describe(`a section of a ${size} sheet on a phone`, () => {
		it('keeps the frame of the sheet: one sheet and one veil, in the same place and with the same height, and nothing slides over it', async () => {
			const page = await openFixture('SheetMotionFixture', phone);
			try {
				await page.raw.click('#open');
				await settle(page);
				if (size === 'full') {
					await page.raw.click('#grow');
					await settle(page);
				}
				const before = await frame(page);
				await page.raw.click('#open-section');
				await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Section');
				await settle(page);
				const inside = await frame(page);
				expect(inside).toEqual({ ...before, title: 'Section' });
				expect(inside.sheets).toBe(1);
				expect(inside.veils).toBe(1);
				expect(inside.slidingIn).toBe(false);
				expect(inside.left).toBe(0);
			} finally {
				await page.close();
			}
		});

		it('leaves the sheet at the height it had when it goes back', async () => {
			const page = await openFixture('SheetMotionFixture', phone);
			try {
				await page.raw.click('#open');
				await settle(page);
				if (size === 'full') {
					await page.raw.click('#grow');
					await settle(page);
				}
				const before = await frame(page);
				await page.raw.click('#open-section');
				await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Section');
				await page.raw.getByRole('button', { name: 'Back' }).click();
				await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Title');
				await settle(page);
				expect(await frame(page)).toEqual(before);
			} finally {
				await page.close();
			}
		});
	});
}

describe('the check of a section', () => {
	const settled = (page: Page) => page.raw.waitForFunction(() => Array.from(document.querySelectorAll('.t-sheet')).every((s) => s.getAnimations().length === 0));
	const saved = (page: Page) => page.evaluate<unknown[]>(`window.__saved`);

	it('is named by the product, goes back to the sheet with what was chosen, and the check of the sheet saves everything', async () => {
		const page = await openFixture('SheetChooseFixture', phone);
		try {
			await settled(page);
			await page.raw.click('#more');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Options');
			await settled(page);
			const section = page.raw.locator('.t-sheet');
			expect(await section.locator('.t-sheet-head .t-iconbtn--primary').getAttribute('aria-label')).toBe('Done');
			expect(await section.getByRole('button', { name: 'Back' }).count()).toBe(1);
			await section.getByLabel('Two').check();
			await section.getByLabel('Three').check();
			await section.getByRole('button', { name: 'Done' }).click();
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Item');
			expect(await saved(page)).toEqual([]);
			expect(await page.raw.locator('#summary').textContent()).toBe('Two, Three');
			await page.raw.getByRole('button', { name: 'Save' }).click();
			expect(await saved(page)).toEqual([['Two', 'Three']]);
		} finally {
			await page.close();
		}
	});

	const title = (page: Page) => page.raw.locator('.t-sheet-head h4').textContent();

	it('tells the product it was pressed, and keeps the sheet open under it', async () => {
		const page = await openFixture('SheetChooseFixture', phone);
		try {
			await settled(page);
			await page.raw.click('#more');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Options');
			await settled(page);
			await page.raw.getByRole('button', { name: 'Done' }).click();
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Item');
			expect(await page.raw.locator('.t-sheet').count()).toBe(1);
			expect(await page.evaluate<number>(`window.__done`)).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('goes back to its sheet when the saving that its check started ends, and not before', async () => {
		const page = await openFixture('SheetChooseFixture', { ...phone, props: { slow: true } });
		try {
			await settled(page);
			await page.raw.click('#more');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Options');
			await settled(page);
			await page.raw.getByRole('button', { name: 'Done' }).click();
			await page.raw.waitForTimeout(200);
			expect(await title(page)).toBe('Options');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Item', undefined, { timeout: 3000 });
			expect(await page.raw.locator('.t-sheet').count()).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('opens a sheet written in the content of another as one more screen of it, with no `section`, and that sheet keeps what was typed', async () => {
		const page = await openFixture('SheetInsideFixture', { width: 390, height: 760 });
		try {
			await page.raw.waitForSelector('#more');
			await page.raw.fill('#name', 'Ana');
			await page.raw.click('#more');
			await page.raw.waitForSelector('#detail');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Detalle');
			expect(await page.raw.locator('.t-sheet').count()).toBe(1);
			expect(await page.raw.locator('.t-sheet-head button[aria-label="Regresar"]').count()).toBe(1);
			await page.raw.click('.t-sheet-head button[aria-label="Regresar"]');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Perfil');
			expect(await page.raw.inputValue('#name')).toBe('Ana');
		} finally {
			await page.close();
		}
	});

	it('opens it as a sheet of its own, which closes the other, when `section` is false', async () => {
		const page = await openFixture('SheetInsideFixture', { props: { apart: '1' }, width: 390, height: 760 });
		try {
			await page.raw.waitForSelector('#more');
			await page.raw.click('#more');
			await page.raw.waitForFunction(() => !document.querySelector('#more'));
			expect(await page.raw.locator('.t-sheet-head button[aria-label="Regresar"]').count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('keeps the screen a sheet is written in when that sheet opens from the second section: it goes one deeper and comes back to it', async () => {
		const page = await openFixture('SheetInsideFixture', { width: 390, height: 760 });
		const title = (text: string) => page.raw.waitForFunction((want) => document.querySelector('.t-sheet-head h4')?.textContent === want, text);
		try {
			await page.raw.waitForSelector('#more');
			await page.raw.click('#more');
			await title('Detalle');
			await page.raw.click('#deeper');
			await title('Foto');
			await page.raw.fill('#note', 'Hola');
			await page.raw.click('#deepest');
			await title('Encuadre');
			await page.raw.waitForSelector('#frame');
			await page.raw.click('.t-sheet-head button[aria-label="Regresar"]');
			await title('Foto');
			expect(await page.raw.inputValue('#note')).toBe('Hola');
			await page.raw.click('.t-sheet-head button[aria-label="Regresar"]');
			await title('Detalle');
			await page.raw.click('.t-sheet-head button[aria-label="Regresar"]');
			await title('Perfil');
		} finally {
			await page.close();
		}
	});
});

describe('three sections open under a sheet (TELAR-530)', () => {
	const goes = (page: Page, to: string) => page.raw.waitForFunction((now) => document.querySelector('.t-sheet-head h4')?.textContent === now, to);
	const press = (page: Page, id: string) => page.raw.evaluate((one) => document.querySelector<HTMLElement>(one)!.click(), id);
	const log = (page: Page) => page.evaluate<string[]>(`window.__log`);

	async function deep(page: Page) {
		await page.raw.click('#open');
		await settle(page);
		for (const [id, name] of [['#open-one', 'One'], ['#open-two', 'Two'], ['#open-three', 'Three']]) {
			await press(page, id);
			await goes(page, name);
			await settle(page);
		}
	}

	it('shows the third with its back arrow and keeps the second under it, not closed', async () => {
		const page = await openFixture('SheetKeepFixture', phone);
		try {
			await deep(page);
			expect(await page.raw.locator('.t-sheet').count()).toBe(1);
			expect(await page.raw.locator('.t-sheet-head button[aria-label="Back"]').count()).toBe(1);
			expect(await page.raw.locator('#deepest').isVisible()).toBe(true);
			expect(await page.raw.locator('#deep').count()).toBe(1);
			expect(await page.raw.locator('#deep').isVisible()).toBe(false);
			expect(await log(page)).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('does not open a fourth: the three stay as they were, and going back still passes by each', async () => {
		const page = await openFixture('SheetKeepFixture', phone);
		try {
			await deep(page);
			await page.raw.fill('#deepest', 'Hola');
			await press(page, '#open-four');
			await page.raw.waitForTimeout(300);
			expect(await page.raw.locator('.t-sheet-head h4').textContent()).toBe('Three');
			expect(await page.raw.locator('.t-sheet').count()).toBe(1);
			expect(await page.raw.inputValue('#deepest')).toBe('Hola');
			expect(await log(page), 'only the fourth says it is not open').toEqual(['four']);
			for (const name of ['Two', 'One', 'Item']) {
				await page.raw.keyboard.press('Escape');
				await goes(page, name);
				await settle(page);
			}
		} finally {
			await page.close();
		}
	});

	it('does not open a fourth written in the third', async () => {
		const page = await openFixture('SheetInsideFixture', { width: 390, height: 760 });
		try {
			await page.raw.waitForSelector('#more');
			for (const [id, name] of [['#more', 'Detalle'], ['#deeper', 'Foto'], ['#deepest', 'Encuadre']]) {
				await page.raw.click(id);
				await goes(page, name);
			}
			await page.raw.click('#too-deep');
			await page.raw.waitForTimeout(300);
			expect(await page.raw.locator('.t-sheet-head h4').textContent()).toBe('Encuadre');
			await page.raw.click('.t-sheet-head button[aria-label="Regresar"]');
			await goes(page, 'Foto');
		} finally {
			await page.close();
		}
	});

	it('opens a section in the place of the third when that one closes in the same change', async () => {
		const page = await openFixture('SheetKeepFixture', phone);
		try {
			await deep(page);
			await press(page, '#swap');
			await goes(page, 'Other');
			await settle(page);
			await page.raw.keyboard.press('Escape');
			await goes(page, 'Two');
		} finally {
			await page.close();
		}
	});

	it('opens a section in the place of the third when the product draws only the one that is open', async () => {
		const page = await openFixture('SheetKeepFixture', phone);
		try {
			await page.raw.click('#open');
			await settle(page);
			for (const [id, name] of [['#open-one', 'One'], ['#open-two', 'Two'], ['#draw-a', 'A'], ['#draw-b', 'B']]) {
				await press(page, id);
				await goes(page, name);
				await settle(page);
			}
			await page.raw.waitForTimeout(300);
			expect(await page.raw.locator('.t-sheet-head h4').textContent()).toBe('B');
			await page.raw.keyboard.press('Escape');
			await goes(page, 'Two');
		} finally {
			await page.close();
		}
	});

	it('refuses the fourth, not the first, when four written one in the other open at once: the third shows and going back passes by each', async () => {
		const page = await openFixture('SheetInsideFixture', { width: 390, height: 760 });
		try {
			await page.raw.waitForSelector('#all');
			await page.raw.click('#all');
			await page.raw.waitForTimeout(600);
			expect(await page.raw.locator('.t-sheet-head h4').textContent()).toBe('Encuadre');
			for (const name of ['Foto', 'Detalle', 'Perfil']) {
				await page.raw.keyboard.press('Escape');
				await goes(page, name);
			}
		} finally {
			await page.close();
		}
	});

	it('counts the sections drawn as layers of their own, open with the page: a third opens over them and a fourth never shows', async () => {
		const page = await openFixture('SheetInsideFixture', { ...phone, props: { load: '1' } });
		const titles = () => page.raw.locator('.t-sheet-head h4').allTextContents();
		try {
			await settle(page);
			expect(await titles()).toEqual(['Perfil', 'Detalle']);
			await press(page, '#deeper');
			await page.raw.waitForSelector('#note');
			await press(page, '#deepest');
			await page.raw.waitForSelector('#frame');
			await settle(page);
			const open = await titles();
			expect(open).toHaveLength(4);
			// Every frame is read: a fourth that opened and went away at once would be seen
			const most = await page.raw.evaluate(async () => {
				document.querySelector<HTMLElement>('#too-deep')!.click();
				let seen = 0;
				for (let i = 0; i < 20; i++) {
					await new Promise(requestAnimationFrame);
					seen = Math.max(seen, document.querySelectorAll('.t-sheet').length);
				}
				return seen;
			});
			expect(most).toBe(4);
			expect(await titles()).toEqual(open);
		} finally {
			await page.close();
		}
	});
});

describe('sections written in a sheet that opens with them, as at their address (TELAR-531)', () => {
	/** The titles of the sheets as they are stacked, the one on top last. */
	const titles = (page: Page) =>
		page.raw.evaluate(() =>
			Array.from(document.querySelectorAll<HTMLElement>('.t-sheet'))
				.sort((a, b) => Number(getComputedStyle(a).zIndex) - Number(getComputedStyle(b).zIndex))
				.map((one) => one.querySelector('h4')!.textContent)
		);
	const rest = async (page: Page) => {
		await page.raw.waitForTimeout(500);
		await settle(page);
	};

	it.each([
		['one section', '', ['Ajustes', 'Avisos']],
		['three, one written in the other', '1', ['Ajustes', 'Avisos', 'Aviso', 'Sonido']]
	] as const)('keeps %s open, with its arrow, and goes back one at a time to the sheet', async (_, deep, names) => {
		const page = await openFixture('SheetsMountedFixture', { ...phone, props: { deep } });
		try {
			await rest(page);
			expect(await titles(page)).toEqual(names);
			expect(await page.raw.locator('.t-sheet-head button[aria-label="Regresar"]').count()).toBe(names.length - 1);
			for (let left = names.length - 1; left > 0; left--) {
				await page.raw.keyboard.press('Escape');
				await rest(page);
				expect(await titles(page)).toEqual(names.slice(0, left));
			}
			expect(await page.raw.locator('.t-sheet').evaluate((one) => Math.round(one.getBoundingClientRect().left)), 'the sheet is in view again').toBe(0);
		} finally {
			await page.close();
		}
	});

	it('keeps it open when something changes after the page loads', async () => {
		const page = await openFixture('SheetsMountedFixture', phone);
		try {
			await rest(page);
			await page.raw.evaluate(() => document.querySelector<HTMLElement>('#more')!.click());
			await rest(page);
			expect(await titles(page)).toEqual(['Ajustes', 'Avisos', 'Aviso']);
		} finally {
			await page.close();
		}
	});
});

describe('the name of the check for a screen reader (TELAR-527)', () => {
	/** The name of the check of the sheet on top, with the title of its head. */
	const top = (page: Page) =>
		page.raw.evaluate(() => {
			const sheet = Array.from(document.querySelectorAll<HTMLElement>('.t-sheet')).sort((a, b) => Number(getComputedStyle(a).zIndex) - Number(getComputedStyle(b).zIndex)).at(-1)!;
			return [sheet.querySelector('h4')!.textContent, sheet.querySelector('.t-sheet-head .t-iconbtn--primary')!.getAttribute('aria-label')];
		});
	const rest = async (page: Page) => {
		await page.raw.waitForTimeout(500);
		await settle(page);
	};

	it.each([
		['#named', 'Options', 'Confirm options'],
		['#bare', 'Notes', 'Done']
	])('is the one of the section that %s opens, never the one of its sheet', async (opener, title, name) => {
		const page = await openFixture('SheetNamedFixture', phone);
		try {
			await rest(page);
			expect(await top(page)).toEqual(['Item', 'Save item']);
			await page.raw.click(opener);
			await rest(page);
			expect(await top(page)).toEqual([title, name]);
			await page.raw.getByRole('button', { name: 'Regresar' }).click();
			await rest(page);
			expect(await top(page)).toEqual(['Item', 'Save item']);
		} finally {
			await page.close();
		}
	});

	it('is its own on a section open with the page, drawn over the sheet', async () => {
		const page = await openFixture('SheetNamedFixture', { ...phone, props: { load: '1' } });
		try {
			await rest(page);
			expect(await top(page)).toEqual(['Options', 'Confirm options']);
		} finally {
			await page.close();
		}
	});
});
