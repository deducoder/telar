import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { chromium, devices, webkit, type Browser } from 'playwright';
import { behaviorThemes, closeHarness, currentEngine, openFixture } from '../../../tests/browser/harness';
import DialogFormactionFixture from '../../../tests/browser/fixtures/DialogFormactionFixture.svelte';
import Dialog from '../Dialog.svelte';

let bare: Browser | undefined;
afterAll(async () => {
	await bare?.close();
	await closeHarness();
});

const theme = behaviorThemes[0];
type Page = Awaited<ReturnType<typeof openFixture>>;
const LAYER = '.t-dialog:not([popover])';

async function open(props: Record<string, string> = {}): Promise<{ page: Page; posts: string[] }> {
	const page = await openFixture('DialogFormactionFixture', { width: 390, height: 844, theme, props });
	const posts: string[] = [];
	await page.raw.route('**/sections/1/delete', (route) => {
		posts.push(`${route.request().method()} ${route.request().postData() ?? ''}`);
		return route.fulfill({ status: 204 });
	});
	await page.raw.waitForFunction(() => Array.from(document.querySelectorAll('.t-sheet')).every((s) => s.getAnimations().length === 0));
	return { page, posts };
}
const ask = async (page: Page) => {
	await page.raw.click('#ask');
	await page.raw.locator(LAYER).waitFor();
	await page.raw.waitForTimeout(400);
};

describe('a Dialog with formaction written in a sheet', () => {
	it('is asked by its button, over the sheet and only once', async () => {
		const { page } = await open();
		try {
			await ask(page);
			const shown = await page.raw.evaluate(() => {
				const boxes = [...document.querySelectorAll<HTMLElement>('.t-dialog')].filter((one) => one.getBoundingClientRect().width > 0);
				const box = boxes[0].getBoundingClientRect();
				return { count: boxes.length, plain: boxes[0].hasAttribute('popover'), onTop: boxes[0].contains(document.elementFromPoint(box.left + box.width / 2, box.top + 20)), focus: document.activeElement?.textContent };
			});
			expect(shown).toEqual({ count: 1, plain: false, onTop: true, focus: 'Cancelar' });
		} finally {
			await page.close();
		}
	});

	for (const ends of ['formaction', 'onsubmit'] as const) {
		for (const section of ['', 'yes']) {
			it(`sends the fields there without checking them, and does not save, in a ${section ? 'section' : 'sheet'} that ends with ${ends}`, async () => {
				const { page, posts } = await open({ ends, section });
				try {
					await page.raw.fill('#name', 'Uno');
					await ask(page);
					const sent = page.raw.waitForRequest('**/sections/1/delete', { timeout: 5000 });
					await page.raw.click(`${LAYER} .t-btn--destructive`);
					await sent;
					await page.raw.locator(LAYER).waitFor({ state: 'detached' });
					expect(posts).toHaveLength(1);
					expect(posts[0]).toMatch(/^POST /);
					expect(posts[0]).toContain('Uno');
					expect(posts[0]).toContain('price');
					expect(await page.raw.textContent('#saved')).toBe('0');
				} finally {
					await page.close();
				}
			});
		}
	}

	const screens = { '': 'sheet', yes: 'section open with its sheet', from: 'section opened from its sheet' };
	const check = (page: Page) => page.raw.locator('.t-sheet-head .t-iconbtn--primary');
	/** Both fields are filled, so only the sheet can stop its check, not the validation of the browser. */
	const fill = async (page: Page, section: string) => {
		if (section === 'from') {
			await page.raw.click('#open-section');
			await page.raw.locator('#name').waitFor();
			await page.raw.waitForTimeout(600);
		}
		// A section opened from its sheet is shown in the frame of that sheet; one open with it draws a layer of its own.
		if (section) expect(await page.raw.locator('.t-sheet').count()).toBe(section === 'from' ? 1 : 2);
		await page.raw.fill('#price', '20');
		await page.raw.fill('#name', 'Uno');
	};
	const tryToSave = async (page: Page) => {
		await check(page).click({ force: true });
		await page.raw.press('#name', 'Enter');
		await page.raw.waitForTimeout(400);
	};
	const confirm = async (page: Page, answer = '.t-btn--destructive') => {
		await ask(page);
		const sent = page.raw.waitForRequest('**/sections/1/delete', { timeout: 5000 });
		await page.raw.click(`${LAYER} ${answer}`);
		await sent;
		await page.raw.locator(LAYER).waitFor({ state: 'detached' });
	};
	const routeSaves = async (page: Page, answers: boolean) => {
		const saves: string[] = [];
		await page.raw.route('**/saved', (route) => {
			saves.push(`${route.request().method()} ${route.request().postData() ?? ''}`);
			// Without an answer the request stays in flight.
			return answers ? route.fulfill({ status: 204 }) : undefined;
		});
		return saves;
	};

	for (const ends of ['formaction', 'onsubmit'] as const) {
		for (const section of ['', 'yes', 'from'] as const) {
			it(`sends the confirmed answer while a ${screens[section]} that ends with ${ends} saves, and its check still does not send`, async () => {
				const { page, posts } = await open({ ends, section, saving: 'yes' });
				try {
					const saves = await routeSaves(page, true);
					await fill(page, section);
					// With onsubmit the first tap is the one that starts saving; with formaction the sheet is busy from the start.
					if (ends === 'onsubmit') await check(page).click();
					await expect.poll(() => check(page).getAttribute('aria-disabled')).toBe('true');
					await tryToSave(page);
					await confirm(page);
					await tryToSave(page);
					await expect.poll(() => posts.length).toBe(1);
					expect(posts[0]).toMatch(/^POST /);
					expect(posts[0]).toContain('Uno');
					// A check that answered would send to /saved (a sheet with formaction) or call onsubmit (a section, or a sheet with it).
					expect(saves).toEqual([]);
					expect(await page.raw.textContent('#saved')).toBe(ends === 'onsubmit' ? '1' : '0');
				} finally {
					await page.close();
				}
			});
		}
	}

	for (const section of ['', 'yes', 'from'] as const) {
		it(`sends the confirmed answer while the save of a ${screens[section]} is still in flight`, async () => {
			const { page, posts } = await open({ ends: 'onsubmit', section, saving: 'fetch' });
			try {
				const saves = await routeSaves(page, false);
				await fill(page, section);
				await check(page).click();
				await expect.poll(() => saves.length).toBe(1);
				await expect.poll(() => check(page).getAttribute('aria-disabled')).toBe('true');
				await confirm(page);
				await expect.poll(() => posts.length).toBe(1);
				expect(posts[0]).toContain('Uno');
				expect(posts[0]).toContain('price');
				// What the native send of the deletion does to the save in flight is the browser's: WebKit cancels it, so the request
				// of the product fails; Chromium, on an answer that leaves the page where it is, goes on waiting.
				await page.raw.waitForTimeout(400);
				expect(await page.raw.textContent('#request')).toBe(currentEngine() === 'webkit' ? 'failed' : 'pending');
				expect(saves).toHaveLength(1);
			} finally {
				await page.close();
			}
		});
	}

	it('sends a confirmed answer that is not destructive while the sheet saves too', async () => {
		const { page, posts } = await open({ saving: 'yes', answer: 'safe' });
		try {
			await fill(page, '');
			await confirm(page, '.t-btn--primary');
			await expect.poll(() => posts.length).toBe(1);
			expect(posts[0]).toContain('Uno');
		} finally {
			await page.close();
		}
	});

	it('sends there too from a sheet without a check, that has no form', async () => {
		const { page, posts } = await open({ ends: 'none' });
		try {
			await ask(page);
			const sent = page.raw.waitForRequest('**/sections/1/delete', { timeout: 5000 });
			await page.raw.click(`${LAYER} .t-btn--destructive`);
			await sent;
			await expect.poll(() => posts.length).toBe(1);
			expect(posts[0]).toMatch(/^POST /);
		} finally {
			await page.close();
		}
	});

	it('calls onconfirm instead of sending when the product gives it', async () => {
		const { page, posts } = await open({ calls: 'yes' });
		try {
			await ask(page);
			await page.raw.click(`${LAYER} .t-btn--destructive`);
			await page.raw.waitForFunction(() => document.querySelector('#called')?.textContent === '1');
			await page.raw.waitForTimeout(200);
			expect(posts).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('leaves the sheet as it was when it is cancelled, with the focus back on the button', async () => {
		const { page, posts } = await open();
		try {
			await page.raw.fill('#name', 'Uno');
			await page.raw.focus('#ask');
			await page.raw.keyboard.press('Enter');
			await page.raw.locator(LAYER).waitFor();
			await page.raw.click(`${LAYER} .t-btn--secondary`);
			await page.raw.locator(LAYER).waitFor({ state: 'detached' });
			await page.raw.waitForFunction(() => document.activeElement?.id === 'ask');
			expect(await page.raw.inputValue('#name')).toBe('Uno');
			expect(await page.raw.locator('.t-sheet').count()).toBe(1);
			expect(await page.raw.textContent('#cancelled')).toBe('1');
			expect(posts).toEqual([]);
		} finally {
			await page.close();
		}
	});

	for (const size of ['half', 'full']) {
		for (const [asks, leaves] of [['a tap', 'Cancel'], ['a tap', 'Escape'], ['Enter', 'Cancel'], ['Enter', 'Escape']]) {
			it(`leaves a ${size} sheet scrolled to its lower zone where it was, asked with ${asks} and left with ${leaves}`, async () => {
				const { page, posts } = await open({ size, lines: '30' });
				try {
					const values = { name: 'Uno', price: '20' };
					await page.raw.evaluate((all) => {
						for (const [id, value] of Object.entries(all)) document.querySelector<HTMLInputElement>(`#${id}`)!.value = value;
						const body = document.querySelector<HTMLElement>('.t-sheet .body')!;
						body.scrollTop = body.scrollHeight;
					}, values);
					const state = () =>
						page.raw.evaluate(() => {
							const box = document.querySelector('.t-sheet')!.getBoundingClientRect();
							const value = (id: string) => document.querySelector<HTMLInputElement>(`#${id}`)!.value;
							return { scroll: document.querySelector('.t-sheet .body')!.scrollTop, top: box.top, height: box.height, name: value('name'), price: value('price') };
						});
					const before = await state();
					expect(before.scroll).toBeGreaterThan(0);
					expect(before).toMatchObject(values);
					if (asks === 'Enter') {
						await page.raw.focus('#ask');
						await page.raw.keyboard.press('Enter');
					} else await page.raw.click('#ask');
					await page.raw.locator(LAYER).waitFor();
					await page.raw.waitForTimeout(400);
					if (leaves === 'Escape') await page.raw.keyboard.press('Escape');
					else await page.raw.click(`${LAYER} .t-btn--secondary`);
					await page.raw.locator(LAYER).waitFor({ state: 'detached' });
					await page.raw.waitForTimeout(400);
					expect(await page.raw.locator('.t-sheet').count()).toBe(1);
					expect(await state()).toEqual(before);
					expect(await page.raw.evaluate(() => document.activeElement?.id)).toBe('ask');
					expect(await page.raw.textContent('#cancelled')).toBe('1');
					expect(posts).toEqual([]);
				} finally {
					await page.close();
				}
			});
		}
	}

	for (const section of ['', 'yes']) {
		it(`saves with Enter in a field of a ${section ? 'section' : 'sheet'}, and neither asks nor sends to its formaction`, async () => {
			const { page, posts } = await open({ ends: 'onsubmit', section });
			try {
				await page.raw.fill('#price', '20');
				await page.raw.fill('#name', 'Uno');
				await page.raw.press('#name', 'Enter');
				await page.raw.waitForFunction(() => document.querySelector('#saved')?.textContent === '1');
				await page.raw.waitForTimeout(400);
				expect(await page.raw.locator(LAYER).count()).toBe(0);
				expect(posts).toEqual([]);
				expect(await page.raw.textContent('#saved')).toBe('1');
			} finally {
				await page.close();
			}
		});
	}

	it('sends with Enter where the check of the sheet sends, and neither asks nor sends to its formaction', async () => {
		const { page, posts } = await open();
		try {
			const saves: string[] = [];
			await page.raw.route('**/saved', (route) => {
				saves.push(route.request().method());
				return route.fulfill({ status: 204 });
			});
			await page.raw.fill('#price', '20');
			await page.raw.fill('#name', 'Uno');
			await page.raw.press('#name', 'Enter');
			await expect.poll(() => saves).toEqual(['POST']);
			await page.raw.waitForTimeout(400);
			expect(await page.raw.locator(LAYER).count()).toBe(0);
			expect(posts).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('keeps Tab inside the sheet: from its last button it goes back to the first', async () => {
		const { page } = await open();
		try {
			await page.raw.focus('#ask');
			await page.raw.keyboard.press('Tab');
			expect(await page.raw.evaluate(() => document.activeElement?.getAttribute('aria-label'))).toBe('Cerrar');
			await page.raw.keyboard.press('Shift+Tab');
			expect(await page.raw.evaluate(() => document.activeElement?.id)).toBe('ask');
		} finally {
			await page.close();
		}
	});

	it('that was asked before the script arrived goes on in the layer of Telar', async () => {
		const props = { id: 'late', title: '¿Eliminar?', message: 'Para siempre.', confirmLabel: 'Eliminar', cancelLabel: 'Cancelar', formaction: '/late' };
		const html = render(Dialog, { props: { ...props, destructive: true } }).body;
		const page = await openFixture('DialogHydrateFixture', { width: 390, height: 844, theme, props: { ...props, html } });
		try {
			await page.raw.click('#ask');
			expect(await page.raw.locator('#late').isVisible()).toBe(true);
			await page.raw.evaluate(() => document.querySelector<HTMLElement>('#arrive')!.click());
			await page.raw.locator(LAYER).waitFor();
			expect(await page.raw.locator('#late').isVisible()).toBe(false);
			await page.raw.click(`${LAYER} .t-btn--secondary`);
			await page.raw.locator(LAYER).waitFor({ state: 'detached' });
		} finally {
			await page.close();
		}
	});
});

describe('a Dialog with formaction on a page without JavaScript', () => {
	it('is asked by its button, closes with Cancel leaving the fields, and sends them with its answer', async () => {
		const engine = currentEngine();
		bare ??= await (engine === 'webkit' ? webkit : chromium).launch();
		const context = await bare.newContext({ ...(engine === 'webkit' ? devices['iPhone 13'] : {}), viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
		const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');
		const css = read('../../../dist/tokens.css') + read('../../../styles/telar.css');
		const { body } = render(DialogFormactionFixture, { props: {} });
		const posts: string[] = [];
		const page = await context.newPage();
		await page.route('http://telar.test/**', (route) => {
			if (route.request().method() === 'POST') posts.push(`${new URL(route.request().url()).pathname} ${route.request().postData()}`);
			return route.fulfill({ contentType: 'text/html', body: `<!doctype html><html><head><meta name="viewport" content="width=device-width"><style>${css}</style></head><body style="margin:0">${body}</body></html>` });
		});
		try {
			await page.goto('http://telar.test/sections/1');
			const box = page.locator('#confirm-delete');
			expect(await box.isVisible()).toBe(false);
			await page.fill('#name', 'Uno');
			await page.click('#ask');
			expect(await box.isVisible()).toBe(true);
			const widths = await box.locator('.t-decide > button').evaluateAll((all) => all.map((one) => Math.round(one.getBoundingClientRect().width)));
			expect(widths[0]).toBe(widths[1]);
			await box.locator('.t-btn--secondary').click();
			expect(await box.isVisible()).toBe(false);
			expect(await page.inputValue('#name')).toBe('Uno');
			await page.click('#ask');
			await Promise.all([page.waitForNavigation(), box.locator('.t-btn--destructive').click()]);
			expect(posts).toHaveLength(1);
			expect(posts[0]).toMatch(/^\/sections\/1\/delete /);
			expect(posts[0]).toContain('Uno');
		} finally {
			await context.close();
		}
	});
});
