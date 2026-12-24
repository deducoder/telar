import { afterAll, describe, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;
const open = (props: Record<string, string> = {}, width = 390) => openFixture('SheetActionsFixture', { width, height: 844, theme: behaviorThemes[0], props });
const settle = (page: Page) => page.raw.waitForFunction(() => Array.from(document.querySelectorAll('.t-sheet')).every((s) => s.getAnimations().length === 0));

/** The lower zone of the body that is shown: what it is in it, what it holds and how it is placed. */
const read = (page: Page) =>
	page.raw.evaluate(() => {
		const body = [...document.querySelectorAll<HTMLElement>('.t-sheet .body')].find((one) => one.getBoundingClientRect().width > 0)!;
		const zone = body.querySelector<HTMLElement>('.t-sheet-actions')!;
		const last = [...body.querySelectorAll('.line')].at(-1)!.getBoundingClientRect();
		const style = getComputedStyle(body);
		const inner = body.getBoundingClientRect();
		const boxes = [...zone.children].map((one) => one.getBoundingClientRect());
		return {
			last: body.lastElementChild === zone,
			position: getComputedStyle(zone).position,
			shown: [...zone.querySelectorAll('button')].map((one) => [one.textContent!.trim(), one.getBoundingClientRect().height > 0]),
			above: Math.round(boxes[0].top - last.bottom),
			between: boxes.slice(1).map((box, i) => Math.round(box.top - boxes[i].bottom)),
			widths: boxes.map((box) => Math.round(box.width)),
			content: Math.round(inner.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight))
		};
	});

describe('the lower zone of a sheet', () => {
	for (const check of ['', 'yes']) {
		it(`is the last of the content, 24 under it, with every action in the order of the product, 8 apart and at full width (${check ? 'with' : 'without'} a check)`, async () => {
			const page = await open({ check });
			try {
				expect(await read(page)).toEqual({
					last: true,
					position: 'static',
					shown: [['Duplicar', true], ['Eliminar', true], ['Ocultar', true], ['Mostrar', true]],
					above: 24,
					between: [8, 8],
					widths: [358, 358, 358],
					content: 358
				});
			} finally {
				await page.close();
			}
		});

		it(`is the one of its section while a section is shown, and the one of the sheet again after it (${check ? 'with' : 'without'} a check)`, async () => {
			const page = await open({ check });
			try {
				await settle(page);
				await page.raw.click('.t-sheet-actions button:has-text("Duplicar")');
				await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Opciones');
				await settle(page);
				const inside = await read(page);
				expect([inside.last, inside.above, inside.shown]).toEqual([true, 24, [['Quitar', true]]]);
				await page.raw.keyboard.press('Escape');
				await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Editar sección');
				await settle(page);
				expect((await read(page)).shown).toHaveLength(4);
			} finally {
				await page.close();
			}
		});
	}

	for (const size of ['half', 'full'] as const) {
		it(`scrolls with the content and is not fixed in a ${size} sheet: below the fold until the person gets to the end`, async () => {
			const page = await open({ lines: '40', size });
			try {
				await settle(page);
				const place = () =>
					page.raw.evaluate(() => {
						const zone = document.querySelector('.t-sheet-actions')!.getBoundingClientRect();
						return { top: zone.top, end: zone.bottom, screen: innerHeight };
					});
				const before = await place();
				expect(before.top).toBeGreaterThan(before.screen);
				const by = await page.raw.evaluate(() => {
					const body = document.querySelector<HTMLElement>('.t-sheet .body')!;
					body.scrollTop = body.scrollHeight;
					return body.scrollTop;
				});
				const after = await place();
				expect(by).toBeGreaterThan(0);
				expect(Math.round(before.top - after.top)).toBe(Math.round(by));
				expect(after.end).toBeLessThanOrEqual(after.screen);
			} finally {
				await page.close();
			}
		});
	}

	it('keeps following a short content in a full sheet, and gives a pair of answers the whole width on a desktop', async () => {
		const phone = await open({ size: 'full' });
		try {
			expect((await read(phone)).above).toBe(24);
		} finally {
			await phone.close();
		}
		const desktop = await open({}, 1280);
		try {
			const { widths, content } = await read(desktop);
			expect(widths[2]).toBe(content);
		} finally {
			await desktop.close();
		}
	});
});

describe('a button of a section of a sheet with its own formaction', () => {
	for (const under of ['', 'yes']) {
		it(`sends the fields of the section there and never saves, and its check goes back without sending (${under ? 'over a sheet' : 'opened from the page'})`, async () => {
			const page = await openFixture('SheetSectionFormactionFixture', { width: 390, height: 844, theme: behaviorThemes[0], props: { under } });
			try {
				const posts: string[] = [];
				await page.raw.route('**/sections/1/delete', (route) => {
					posts.push(route.request().postData() ?? '');
					return route.fulfill({ status: 204 });
				});
				const enter = async () => {
					await page.raw.click(under ? '#inside' : '#open');
					await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Editar sección');
					await settle(page);
				};
				await enter();
				const sent = page.raw.waitForRequest('**/sections/1/delete', { timeout: 5000 });
				await page.raw.click('#delete');
				expect((await sent).method()).toBe('POST');
				expect(posts).toHaveLength(1);
				expect(posts[0]).toContain('name');
				expect(await page.raw.textContent('#saved')).toBe('0');
				await page.raw.fill('input[name="name"]', 'Uno');
				await page.raw.click('.t-sheet-head button[type="submit"]');
				await page.raw.waitForFunction(() => document.querySelector('#saved')?.textContent === '1');
				expect(posts).toHaveLength(1);
			} finally {
				await page.close();
			}
		});
	}
});
