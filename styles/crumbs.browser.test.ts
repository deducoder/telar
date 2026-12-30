import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes, type FixturePage } from '../tests/browser/harness';

afterAll(closeHarness);

const LONG = 'Restauración del mural de la fachada norte del mercado';
const colorOf = (page: FixturePage, token: string) => page.evaluate<string>(`(() => { const p = document.createElement('i'); p.style.color = 'var(${token})'; document.querySelector('.telar').append(p); const c = getComputedStyle(p).color; p.remove(); return c; })()`);
/** Of each level, its place and whether its text is cut. */
const levels = (page: FixturePage) =>
	page.raw.$$eval('.t-crumbs li', (all) =>
		all.map((one) => {
			const text = one.querySelector('a, [aria-current]>span')!;
			const { left, right, top, height } = one.getBoundingClientRect();
			return { left, right, top, height, cut: text.scrollWidth > text.clientWidth && getComputedStyle(text).textOverflow === 'ellipsis' && getComputedStyle(text).overflowX === 'hidden' };
		})
	);

for (const theme of behaviorThemes) {
	describe(`the levels of a route (${theme})`, () => {
		const open = (props: Record<string, string> = {}, width = 1280) => openFixture('CrumbsFixture', { theme, width, height: 400, props });

		it('keeps one line at any number of levels', async () => {
			for (const names of ['Inicio', 'Inicio|Proyectos', 'Inicio|Proyectos|Contratos|Pagos', `Inicio|${LONG}|Contratos|${LONG}`]) {
				const page = await open({ names });
				try {
					const all = await levels(page);
					expect(all).toHaveLength(names.split('|').length);
					expect(new Set(all.map((one) => one.top)).size, names).toBe(1);
					expect((await page.rect('.t-crumbs')).height, names).toBe(44);
				} finally {
					await page.close();
				}
			}
		});

		it('writes the levels muted and the current page in the color of the text, with 8 at each side of the slash', async () => {
			const page = await open();
			try {
				const [text, muted] = [await colorOf(page, '--text'), await colorOf(page, '--text-muted')];
				const link = await page.style('.t-crumbs a', ['fontSize', 'lineHeight', 'fontWeight', 'color', 'textDecorationLine']);
				expect(link).toEqual({ fontSize: '15px', lineHeight: '22px', fontWeight: '400', color: muted, textDecorationLine: 'underline' });
				expect((await page.style('.t-crumbs a', ['textDecorationColor'])).textDecorationColor).toBe('rgba(0, 0, 0, 0)');
				expect(await page.style('.t-crumbs [aria-current]', ['fontWeight', 'color'])).toEqual({ fontWeight: '400', color: text });
				expect(await page.style('.t-crumbs-sep', ['color', 'marginLeft', 'marginRight'])).toEqual({ color: muted, marginLeft: '8px', marginRight: '8px' });
				expect((await page.rect('.t-crumbs a')).height).toBe(44);
				expect((await page.rect('.t-crumbs a')).left).toBe((await page.rect('#room')).left);
				await page.raw.hover('.t-crumbs a');
				await page.settled();
				expect(await page.style('.t-crumbs a', ['color', 'textDecorationColor', 'textUnderlineOffset'])).toEqual({ color: muted, textDecorationColor: muted, textUnderlineOffset: '4px' });
			} finally {
				await page.close();
			}
		});

		it('cuts only the current page when the route does not fit', async () => {
			const page = await open({ names: `Inicio|Proyectos|Contratos|${LONG}`, room: '420' });
			try {
				const all = await levels(page);
				expect(all.map((one) => one.cut)).toEqual([false, false, false, true]);
				expect(all[3].right).toBeLessThanOrEqual((await page.rect('#room')).right + 0.5);
			} finally {
				await page.close();
			}
		});

		it('leaves 48 to the current page and clips what still does not fit, without moving the page', async () => {
			const page = await open({ names: `${LONG}|${LONG}|${LONG}|${LONG}`, room: '700' });
			try {
				const all = await levels(page);
				expect(all.map((one) => one.cut)).toEqual([false, false, false, true]);
				expect(Math.round(all[3].right - all[3].left)).toBe(48);
				const clip = await page.style('.t-crumbs>ol', ['overflowX']);
				expect(clip.overflowX).toBe('clip');
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
			// A name shorter than that takes only its own room
			const short = await open({ names: 'Inicio|QR' });
			try {
				const last = (await levels(short))[1];
				expect(last.right - last.left).toBeLessThan(30);
			} finally {
				await short.close();
			}
		});

		it('draws the ring of the keyboard whole on the first level', async () => {
			const page = await open();
			try {
				await page.raw.keyboard.press('Tab');
				const ring = await page.raw.evaluate(() => {
					const one = document.activeElement!;
					const style = getComputedStyle(one, '::after');
					const clip = one.closest('ol')!;
					return { text: one.textContent, line: style.boxShadow, room: one.getBoundingClientRect().left - clip.getBoundingClientRect().left + parseFloat(style.left) };
				});
				expect(ring.text).toBe('Inicio');
				expect(ring.line).toContain('1.5px inset');
				expect(ring.room).toBeGreaterThanOrEqual(0);
			} finally {
				await page.close();
			}
		});

		it('draws the ring whole on the current page when its name is cut', async () => {
			for (const names of [`Inicio|Proyectos|Contratos|${LONG}`, `${LONG}|QR|${LONG}`]) {
				const page = await open({ names, room: '500' });
				try {
					const ring = await page.raw.evaluate(() => {
						const one = document.querySelector<HTMLElement>('.t-crumbs [aria-current]')!;
						one.tabIndex = -1;
						one.focus({ focusVisible: true } as FocusOptions);
						const style = getComputedStyle(one);
						const [box, clip] = [one.getBoundingClientRect(), one.closest('ol')!.getBoundingClientRect()];
						return { line: style.outlineStyle, room: clip.right - box.right - parseFloat(style.outlineOffset) - parseFloat(style.outlineWidth) };
					});
					expect((await levels(page)).at(-1)!.cut, names).toBe(true);
					expect(ring.line).toBe('solid');
					expect(ring.room, names).toBeGreaterThanOrEqual(0);
				} finally {
					await page.close();
				}
			}
		});

		it('starts at the edge of its place and is as wide, also when its place gives it a width', async () => {
			const page = await open({ names: `Inicio|Proyectos|Contratos|${LONG}`, room: '420' });
			try {
				await page.raw.evaluate(() => {
					Object.assign(document.getElementById('room')!.style, { display: 'flex', flexDirection: 'column' });
					Object.assign((document.querySelector('.t-crumbs') as HTMLElement).style, { width: '100%', alignSelf: 'safe center' });
				});
				const [route, room] = [await page.rect('.t-crumbs'), await page.rect('#room')];
				expect([route.left, route.right]).toEqual([room.left, room.right]);
				expect((await levels(page))[0].left).toBe(room.left);
			} finally {
				await page.close();
			}
		});

		it('gives room to what is beside it when its place is a row, and the page does not slide', async () => {
			for (const [room, width] of [['992', 1024], ['300', 1280]] as const) {
				const page = await open({ names: `${LONG}|${LONG}|${LONG}|Pagos`, room }, width);
				try {
					await page.raw.evaluate(() => {
						const place = document.getElementById('room')!;
						place.style.display = 'flex';
						place.insertAdjacentHTML('beforeend', '<button id="beside" type="button" style="flex:none;width:120px">Editar</button>');
					});
					const [beside, place] = [await page.rect('#beside'), await page.rect('#room')];
					expect(beside.right, room).toBeLessThanOrEqual(place.right);
					expect((await page.rect('.t-crumbs')).right, room).toBeLessThanOrEqual(beside.left);
					expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth), room).toBe(true);
				} finally {
					await page.close();
				}
			}
		});

		it('is not shown under 1024', async () => {
			for (const [width, shown] of [[390, false], [1023, false], [1024, true]] as const) {
				const page = await open({}, width);
				try {
					expect(await page.raw.locator('.t-crumbs').isVisible(), `${width}`).toBe(shown);
				} finally {
					await page.close();
				}
			}
		});
	});
}
