import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844, touch: true } as const;
// The tablet of 15c Desktop screens: 768 wide, a single column with the segmented control and the detail as a dialog.
const tablet = { width: 768, height: 1024, touch: true } as const;

type Page = Awaited<ReturnType<typeof openFixture>>;

const card = (page: Page, id: string) => page.raw.locator(`article.t-card:has(h4:text-is("Solicitud ${id}"))`);
/** The sheet has finished moving: what is measured now is where it rests. */
const settled = (page: Page) => page.raw.waitForFunction(() => { const sheet = document.querySelector('.t-sheet'); return !!sheet && sheet.getAnimations().length === 0; });
const still = (page: Page, selector: string) => page.raw.waitForFunction((css) => !!document.querySelector(css) && document.querySelector(css)!.getAnimations().length === 0, selector);
const QUESTION = '[role="alertdialog"]';
const gone = (page: Page, selector: string) => page.raw.waitForFunction((css) => !document.querySelector(css), selector);

for (const theme of behaviorThemes) {
	describe(`the detail of an element as a sheet, in a list (${theme})`, () => {
		it('opens from the card as a sheet at medium height, with the same content and decisions as the card and the head of 09b', async () => {
			const page = await openFixture('DetailSheet', { ...phone, theme });
			try {
				await card(page, '7F3K').locator('h4').tap();
				await page.raw.waitForSelector('.t-sheet');
				await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
				const sheet = await page.rect('.t-sheet');
				// Medium: it reaches up to a third of the screen, less the 24 that an expanded sheet leaves.
				expect(Math.abs(sheet.top - 844 / 3)).toBeLessThan(2);
				expect(await page.evaluate(() => document.querySelector('.t-sheet .t-sheet-header h2')!.textContent)).toBe('Solicitud 7F3K');
				expect(await page.evaluate(() => [...document.querySelectorAll('.t-sheet .t-sheet-header button')].map((button) => button.getAttribute('aria-label')))).toEqual(['Cerrar']);
				const text = await page.evaluate(() => document.querySelector('.t-sheet .body')!.textContent!);
				// The status is in the head, under the title and before the time; the body starts with what the element carries.
				expect(await page.evaluate(() => document.querySelector('.t-sheet .t-sheet-header h2 + p > .t-badge:first-child')!.textContent!.trim())).toBe('Quedan 12 min');
				expect(text).not.toContain('Quedan 12 min');
				for (const part of ['Elemento uno', 'Sin cebolla', 'Elemento dos', '$145.00', 'Rechazar', 'Aceptar']) expect(text).toContain(part);
				// The card marks the one that is open and keeps the same two decisions.
				expect(await card(page, '7F3K').getAttribute('aria-current')).toBe('true');
				expect(await card(page, '7F3K').locator('.t-card-foot .t-btn').allTextContents()).toEqual(['Rechazar', 'Aceptar']);
			} finally {
				await page.close();
			}
		});

		it('ends with its two decisions inside the content, so a short request shows them with no scrolling and a long one only at the end', async () => {
			const page = await openFixture('DetailSheet', { ...phone, theme });
			try {
				await card(page, '7F3K').locator('h4').tap();
				await page.raw.waitForSelector('.t-sheet .t-decide');
				await settled(page);
				expect((await page.rect('.t-sheet .t-decide > .t-btn--primary')).bottom).toBeLessThanOrEqual(844);
				expect(await page.evaluate(() => { const body = document.querySelector('.t-sheet .body')!; return body.scrollHeight <= body.clientHeight; })).toBe(true);
				await page.raw.keyboard.press('Escape');
				await gone(page, '.t-sheet');
				await card(page, '2HC5').locator('h4').tap();
				await page.raw.waitForSelector('.t-sheet .t-decide');
				await settled(page);
				expect((await page.rect('.t-sheet .t-decide > .t-btn--primary')).top).toBeGreaterThan(844);
				expect(await page.evaluate(() => { const body = document.querySelector('.t-sheet .body')!; return body.scrollHeight > body.clientHeight; })).toBe(true);
			} finally {
				await page.close();
			}
		});

		it('shows a running decision as busy, leaves the other decision, the X and Escape without answer, and then closes, takes the card out of its column and confirms with a toast', async () => {
			const page = await openFixture('DetailSheet', { ...phone, theme, props: { wait: '3000' } });
			try {
				await card(page, '7F3K').locator('h4').tap();
				await page.raw.waitForSelector('.t-sheet .t-decide');
				await page.raw.locator('.t-sheet .t-decide .t-btn--primary').tap();
				// Right away it only stops answering; the indicator waits 300 ms (01 Buttons).
				expect(await page.attribute('.t-sheet .t-decide .t-btn--primary', 'aria-disabled')).toBe('true');
				expect(await page.evaluate(() => document.querySelector('.t-sheet .t-decide .t-btn--primary')!.classList.contains('is-busy'))).toBe(false);
				await page.raw.waitForSelector('.t-sheet .t-decide .t-btn--primary.is-busy');
				expect(await page.raw.locator('.t-sheet .t-decide').getByRole('button', { name: 'Aceptando', exact: true }).getAttribute('aria-busy')).toBe('true');
				expect(await page.attribute('.t-sheet [aria-label="Cerrar"]', 'aria-disabled')).toBe('true');
				expect(await page.attribute('.t-sheet .t-decide .t-btn--secondary', 'aria-disabled')).toBe('true');
				await page.raw.locator('.t-sheet .t-decide .t-btn--secondary').tap({ force: true });
				await page.raw.locator('.t-sheet [aria-label="Cerrar"]').tap({ force: true });
				await page.raw.keyboard.press('Escape');
				const head = await page.rect('.t-sheet .t-sheet-header h2');
				await page.swipe({ x: head.left + head.width / 2, y: head.top + 4 }, { x: head.left + head.width / 2, y: head.top + 320 });
				expect(await page.evaluate(() => !!document.querySelector('.t-sheet') && !document.querySelector('[role="alertdialog"]'))).toBe(true);
				await gone(page, '.t-sheet');
				await page.raw.waitForSelector('.t-toast');
				expect(await page.evaluate(() => document.querySelector('.t-toast')!.textContent)).toContain('Aceptaste la solicitud 7F3K');
				expect(await card(page, '7F3K').count()).toBe(0);
				expect(await page.evaluate(() => [...document.querySelectorAll('[role="radio"]')].map((button) => button.textContent!.trim()))).toContain('Nuevas · 1');
			} finally {
				await page.close();
			}
		});

		it('confirms a rejection with the dialog over the sheet, Volver leaves the sheet as it was, and confirming closes it with a toast', async () => {
			const page = await openFixture('DetailSheet', { ...phone, theme });
			try {
				await card(page, '7F3K').locator('h4').tap();
				await page.raw.waitForSelector('.t-sheet .t-decide');
				await settled(page);
				const before = await page.rect('.t-sheet');
				await page.raw.locator('.t-sheet .t-decide .t-btn--secondary').tap();
				await page.raw.waitForSelector('[role="alertdialog"]');
				expect(await page.evaluate(() => document.querySelector('[role="alertdialog"] h4')!.textContent)).toBe('¿Rechazar la solicitud 7F3K?');
				expect(await page.evaluate(() => !!document.querySelector('.t-sheet'))).toBe(true);
				await page.raw.locator('[role="alertdialog"] >> text=Volver').tap();
				await gone(page, '[role="alertdialog"]');
				await page.raw.waitForTimeout(450);
				expect(await page.rect('.t-sheet')).toEqual(before);
				expect(await page.evaluate(() => document.activeElement!.textContent!.trim())).toBe('Rechazar');
				await page.raw.locator('.t-sheet .t-decide .t-btn--secondary').tap();
				await page.raw.locator('[role="alertdialog"] .t-btn--destructive').tap();
				await gone(page, '.t-sheet');
				await page.raw.waitForSelector('.t-toast');
				expect(await page.evaluate(() => document.querySelector('.t-toast')!.textContent)).toContain('Rechazaste la solicitud 7F3K');
				expect(await card(page, '7F3K').count()).toBe(0);
			} finally {
				await page.close();
			}
		});

		it('gives an element with one action that action across the whole width at the end of its content', async () => {
			const page = await openFixture('DetailSheet', { ...phone, theme });
			try {
				await page.raw.locator('[role="radio"] >> text=En curso').tap();
				await card(page, '4MA1').locator('h4').tap();
				await page.raw.waitForSelector('.t-sheet .t-decide');
				const only = await page.rect('.t-sheet .t-decide > .t-btn');
				const body = await page.rect('.t-sheet .body');
				expect(await page.evaluate(() => document.querySelectorAll('.t-sheet .t-decide > .t-btn').length)).toBe(1);
				expect(Math.round(only.width)).toBe(Math.round(body.width - 32));
			} finally {
				await page.close();
			}
		});

		it('opens the options of an element from the button of its card, as a sheet, with the destructive one last and confirmed; a card without options has no menu', async () => {
			const page = await openFixture('DetailSheet', { ...phone, theme });
			try {
				expect(await card(page, '2HC5').locator('[aria-label^="Opciones"]').count()).toBe(0);
				await card(page, '7F3K').locator('[aria-label^="Opciones"]').tap();
				await page.raw.waitForSelector('.t-sheet');
				expect(await page.evaluate(() => [...document.querySelectorAll('.t-sheet button')].map((button) => button.textContent!.trim()).filter(Boolean))).toEqual(['Compartir', 'Imprimir comprobante', 'Ver historial', 'Cancelar solicitud']);
				await page.raw.locator('.t-sheet >> text=Cancelar solicitud').tap();
				await page.raw.waitForSelector('[role="alertdialog"]');
				expect(await page.evaluate(() => document.querySelector('[role="alertdialog"] h4')!.textContent)).toBe('¿Cancelar la solicitud 7F3K?');
				// The sheet of the detail has no menu: opening the detail leaves the options only in the card.
				await page.raw.locator('[role="alertdialog"] >> text=Volver').tap();
				await gone(page, '[role="alertdialog"]');
				await gone(page, '.t-sheet');
				await card(page, '7F3K').locator('h4').tap();
				await page.raw.waitForSelector('.t-sheet');
				expect(await page.evaluate(() => document.querySelectorAll('.t-sheet [aria-label^="Opciones"], .t-sheet .t-row-open').length)).toBe(0);
			} finally {
				await page.close();
			}
		});
	});

	describe(`the question over a long detail (${theme})`, () => {
		it.each([
			['sheet', phone, '.t-sheet', '.t-sheet .body'],
			['dialog', tablet, '.t-dialog--zones', '.t-dialog-body']
		])('leaves the %s where the person was reading', async (_, size, layer, scrolls) => {
			// A window where even the tablet has to scroll the detail
			const page = await openFixture('DetailSheet', { ...size, height: 560, theme });
			try {
				await card(page, '2HC5').locator('h4').tap();
				await page.raw.waitForSelector(layer);
				await still(page, layer);
				const before = await page.rect(layer);
				await page.raw.locator(scrolls).evaluate((body) => (body.scrollTop = 1e6));
				const scrolled = await page.raw.locator(scrolls).evaluate((body) => body.scrollTop);
				expect(scrolled).toBeGreaterThan(100);
				await page.raw.locator(`${layer} .t-decide .t-btn--secondary`).tap();
				await page.raw.waitForSelector(QUESTION);
				await still(page, QUESTION);
				// It is the last layer and the one that is hit
				expect(await page.evaluate(`(() => { const box = document.querySelector('${QUESTION}').getBoundingClientRect(); return !!document.elementFromPoint(box.left + box.width / 2, box.top + 20)?.closest('${QUESTION}'); })()`)).toBe(true);
				expect(await page.rect(layer)).toEqual(before);
				await page.raw.locator(`${QUESTION} >> text=Volver`).tap();
				await gone(page, QUESTION);
				await still(page, layer);
				expect(await page.rect(layer)).toEqual(before);
				expect(await page.raw.locator(scrolls).evaluate((body) => body.scrollTop)).toBe(scrolled);
			} finally {
				await page.close();
			}
		});
	});

	describe(`the detail of an element on a tablet (${theme})`, () => {
		it('is a dialog of 560 with the same head and its decisions in sight, that waits while one runs', async () => {
			const page = await openFixture('DetailSheet', { ...tablet, theme, props: { wait: '1500' } });
			try {
				await card(page, '7F3K').locator('h4').tap();
				await page.raw.waitForSelector('.t-dialog');
				await still(page, '.t-dialog');
				const box = await page.rect('.t-dialog');
				expect([box.width, box.left + box.width / 2].map(Math.round)).toEqual([560, 384]);
				expect(await page.evaluate(() => document.querySelectorAll('.t-sheet, .t-sidepanel').length)).toBe(0);
				expect(await page.evaluate(() => document.querySelector('.t-dialog-head')!.textContent)).toContain('Solicitud 7F3K');
				expect(await page.raw.locator('.t-dialog-foot .t-btn').allTextContents()).toEqual(['Rechazar', 'Aceptar']);
				await page.raw.locator('.t-dialog-foot .t-btn--primary').tap();
				expect(await page.attribute('.t-dialog [aria-label="Cerrar"]', 'aria-disabled')).toBe('true');
				await page.raw.locator('.t-dialog [aria-label="Cerrar"]').tap({ force: true });
				await page.raw.keyboard.press('Escape');
				expect(await page.evaluate(() => !!document.querySelector('.t-dialog:not([inert])') && !document.querySelector('.t-toast'))).toBe(true);
				await page.raw.waitForSelector('.t-toast');
				await gone(page, '.t-dialog');
			} finally {
				await page.close();
			}
		});
	});
}

const desk = { width: 1440, height: 900 } as const;
const panelTitle = (page: Page) => page.evaluate(() => document.querySelector('.t-sidepanel h2')?.textContent ?? null);

describe('a list of elements with a detail open beside it', () => {
	it('lets another card reject while a detail is open: its question opens and the open detail stays', async () => {
		const page = await openFixture('DetailSheet', desk);
		try {
			await card(page, '2HC5').locator('h4').click();
			await page.raw.waitForSelector('.t-sidepanel');
			await card(page, '7F3K').locator('.t-btn--secondary').click();
			await page.raw.waitForSelector('[role="alertdialog"]');
			expect(await page.evaluate(() => document.querySelector('[role="alertdialog"] h4')!.textContent)).toBe('¿Rechazar la solicitud 7F3K?');
			expect(await panelTitle(page)).toBe('Solicitud 2HC5');
		} finally {
			await page.close();
		}
	});

	it('keeps the detail of another element open when one is decided from its card', async () => {
		const page = await openFixture('DetailSheet', { ...desk, props: { wait: '300' } });
		try {
			await card(page, '2HC5').locator('h4').click();
			await page.raw.waitForSelector('.t-sidepanel');
			await card(page, '7F3K').locator('.t-btn--primary').click();
			await page.raw.waitForSelector('.t-toast');
			expect(await page.evaluate(() => document.querySelector('.t-toast')!.textContent)).toContain('Aceptaste la solicitud 7F3K');
			expect(await panelTitle(page)).toBe('Solicitud 2HC5');
		} finally {
			await page.close();
		}
	});

	it('locks only the element that is deciding: the detail of another one still answers', async () => {
		const page = await openFixture('DetailSheet', { ...desk, props: { wait: '5000' } });
		try {
			await card(page, '7F3K').locator('.t-btn--primary').click();
			await card(page, '2HC5').locator('h4').click();
			await page.raw.waitForSelector('.t-sidepanel');
			expect(await page.attribute('.t-sidepanel [aria-label="Cerrar"]', 'aria-disabled')).toBeNull();
			expect(await page.attribute('.t-sidepanel-foot .t-decide .t-btn--secondary', 'aria-disabled')).toBeNull();
			await page.raw.locator('.t-sidepanel-foot .t-decide .t-btn--secondary').click();
			await page.raw.waitForSelector('[role="alertdialog"]');
		} finally {
			await page.close();
		}
	});

	it('does not cancel an element whose decision is running, and the decision ends once with one toast', async () => {
		// The decision lasts long enough for a loaded runner to open the menu and choose while it runs
		const page = await openFixture('DetailSheet', { ...desk, props: { wait: '5000' } });
		try {
			const cancel = async (id: string) => {
				await card(page, id).locator('button[aria-label^="Opciones"]').click();
				await page.raw.locator('[role="menuitem"]:visible:has-text("Cancelar solicitud")').click();
			};
			// The same steps ask for the confirmation on an element that is not deciding.
			await cancel('4MA1');
			await page.raw.waitForSelector('[role="alertdialog"]');
			await page.raw.locator('[role="alertdialog"] >> text=Volver').click();
			await gone(page, '[role="alertdialog"]');
			const accept = card(page, '7F3K').locator('.t-btn--primary');
			await accept.click();
			await cancel('7F3K');
			await page.raw.waitForTimeout(300);
			// What was chosen came while the decision ran, not after it ended
			expect(await accept.getAttribute('aria-disabled')).toBe('true');
			expect(await page.evaluate(() => !!document.querySelector('[role="alertdialog"]'))).toBe(false);
			await page.raw.waitForSelector('.t-toast');
			expect(await page.evaluate(() => document.querySelector('.t-toast')!.textContent)).toContain('Aceptaste la solicitud 7F3K');
		} finally {
			await page.close();
		}
	});
});

describe('the detail sheet when its element is decided', () => {
	// The page is also kept busy at each frame, as a loaded machine does: the exit starts a frame after the decision and a late frame
	// finds it ended, so it is held as it is created and read at fixed moments of its time.
	it.each([0, 250])('leaves with its exit instead of vanishing (page busy %i ms)', { timeout: 120_000 }, async (busy) => {
		const page = await openFixture('DetailSheet', { ...phone, busy, props: { wait: '300' } });
		try {
			await card(page, '7F3K').locator('h4').tap();
			await page.raw.waitForSelector('.t-sheet .t-decide');
			await settled(page);
			// Once the toast is there, the animation with time that the sheet is given is its exit: it is held as it is created, so the
			// frame that comes late cannot find it ended
			await page.evaluate(() => {
				const win = window as unknown as { __exit?: { sheet: Element; moving: Animation[] } };
				const animate = Element.prototype.animate;
				const watch = new MutationObserver(() => {
					if (!document.querySelector('.t-toast')) return;
					watch.disconnect();
					Element.prototype.animate = function (this: Element, ...args: Parameters<Element['animate']>) {
						const one = animate.apply(this, args);
						// The one with no time only holds the sheet where it is, and what answers to it must be left to run
						if (this.matches('.t-sheet') && Number(one.effect?.getComputedTiming().endTime) > 0) {
							one.pause();
							win.__exit ??= { sheet: this, moving: [] };
							win.__exit.moving.push(one);
						}
						return one;
					};
				});
				watch.observe(document.body, { childList: true, subtree: true });
			});
			await page.raw.locator('.t-sheet .t-decide .t-btn--primary').tap();
			// An exit that never starts is a failure of the test, said soon
			await page.raw.waitForFunction(() => (window as unknown as { __exit?: unknown }).__exit !== undefined, undefined, { timeout: 15_000 });
			// What the sheet does through its exit, read at its start, its middle and its end: it is leaving, not gone
			const tops = await page.evaluate(() => {
				const { moving, sheet } = (window as unknown as { __exit: { moving: Animation[]; sheet: Element } }).__exit;
				const end = Math.max(0, ...moving.map((one) => Number(one.effect!.getComputedTiming().endTime)));
				const seen = [0, 0.5, 1].map((part) => {
					moving.forEach((one) => (one.currentTime = end * part));
					return sheet.getBoundingClientRect().top;
				});
				moving.forEach((one) => one.finish());
				return seen;
			});
			// It starts where a medium sheet rests, goes down through the middle of its exit and ends below the screen
			const [start, middle, end] = tops;
			expect(Math.abs(start - 844 / 3)).toBeLessThan(2);
			expect(middle).toBeGreaterThan(start + 20);
			expect(end).toBeGreaterThanOrEqual(844);
			await gone(page, '.t-sheet');
		} finally {
			await page.close();
		}
	});
});
