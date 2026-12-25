import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;
const settle = (page: Page) => page.raw.waitForFunction(() => [...document.querySelectorAll('.t-sheet, .t-sheet *')].every((one) => one.getAnimations().length === 0));
const frames = (page: Page) => page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

async function open(props: Record<string, string> = {}, width = 390, height = 800, keyboard = false): Promise<Page> {
	const page = await openFixture('SheetZonesFixture', { width, height, touch: width < 1024, props });
	page.raw.setDefaultTimeout(5000);
	if (keyboard) {
		await page.raw.focus('#open');
		await page.raw.keyboard.press('Enter');
	} else await page.raw.click('#open');
	await page.raw.waitForSelector('.t-sheet');
	await rest(page);
	return page;
}
/** Nothing moves, and a sheet at medium height has settled in its box. */
async function rest(page: Page) {
	await settle(page);
	await frames(page);
	await frames(page);
	await settle(page);
}
/** The zones a person sees, from top to bottom, and where. */
const seen = (page: Page) =>
	page.raw.evaluate(() => {
		const box = (one: Element | undefined) => {
			if (!one) return null;
			const { top, bottom, left, right } = one.getBoundingClientRect();
			return { top: Math.round(top), bottom: Math.round(bottom), left: Math.round(left), right: Math.round(right) };
		};
		const shown = (selector: string) => [...document.querySelectorAll(`.t-sheet ${selector}`)].filter((one) => one.checkVisibility());
		const [head, body, foot, own] = ['.t-sheet-header', '.body', '.t-sheet-foot', '.t-sheet-head'].map(shown);
		const last = [...(body[0]?.children ?? [])].filter((one) => one.checkVisibility()).at(-1);
		return { counts: [own.length, head.length, body.length, foot.length], sheet: box(document.querySelector('.t-sheet')!)!, head: box(head[0])!, body: box(body[0])!, foot: box(foot[0])!, first: box(body[0]?.firstElementChild ?? undefined)!, last: box(last)! };
	});
const toEnd = (page: Page) =>
	page.raw.evaluate(() => {
		const body = [...document.querySelectorAll('.t-sheet .body')].find((one) => one.checkVisibility())!;
		body.scrollTop = body.scrollHeight;
	});
const label = (page: Page) => page.raw.getAttribute('.t-sheet', 'aria-label');
const focused = (page: Page) => page.raw.evaluate(() => (document.activeElement!.matches('.body') ? 'body' : document.activeElement!.id));

describe('the zones of a Sheet', () => {
	for (const width of [390, 834, 1280]) {
		it(`shows only what the product put in each one, from side to side, at ${width}`, async () => {
			const page = await open({}, width);
			try {
				const { counts, sheet, head, body, foot } = await seen(page);
				expect(counts).toEqual([0, 1, 1, 1]);
				expect(await page.raw.locator('.t-sheet button:not(#head button, #foot button, #to-one), .t-sheet > form').count()).toBe(0);
				expect([head.left - sheet.left, sheet.right - head.right, foot.left - sheet.left, sheet.right - foot.right]).toEqual([16, 16, 0, 0]);
				expect(head.bottom).toBeLessThanOrEqual(body.top);
				expect(body.bottom).toBeLessThanOrEqual(foot.top + 1);
				// Each zone is a plain block: what is in it is laid out by the product
				expect(await page.raw.evaluate(() => ['.t-sheet-header', '.t-sheet .body', '.t-sheet-foot'].map((one) => getComputedStyle(document.querySelector(one)!).display))).toEqual(['block', 'block', 'block']);
				const row = await page.raw.evaluate(() => ['#head', '#foot'].map((one) => Math.round(document.querySelector(one)!.getBoundingClientRect().width)));
				expect(row).toEqual([head.right - head.left, sheet.right - sheet.left - 32]);
			} finally {
				await page.close();
			}
		});
	}

	it('leaves no room for a foot that is not written, with its own head or the one of Telar', async () => {
		for (const head of ['', 'none']) {
			for (const width of [390, 1280]) {
				const page = await open({ head, foot: 'none', lines: '60', size: 'full' }, width);
				try {
					expect(await page.raw.evaluate(() => document.querySelector('.t-sheet .body')!.nextElementSibling)).toBeNull();
					await toEnd(page);
					const { sheet, last, counts } = await seen(page);
					expect(counts[3]).toBe(0);
					expect(sheet.bottom - last.bottom, `${head} ${width}`).toBe(20);
				} finally {
					await page.close();
				}
			}
		}
	});

	it('keeps the letter and the breaks of Telar in a page that has none of its own, and a word that does not fit inside', async () => {
		const page = await open({ word: 'Supercalifragilístico'.repeat(4) });
		try {
			const styles = await page.raw.evaluate(() => {
				document.querySelector('.t-sheet')!.closest<HTMLElement>('.telar')!.style.font = '700 30px/50px monospace';
				return ['#first', '.t-sheet-header', '.t-sheet-foot'].map((one) => {
					const { fontSize, lineHeight, fontWeight, fontFamily } = getComputedStyle(document.querySelector(one)!);
					return [fontSize, lineHeight, fontWeight, fontFamily.includes('monospace')].join(' ');
				});
			});
			expect(new Set(styles)).toEqual(new Set(['16px 24px 400 false']));
			expect(await page.raw.evaluate(() => ['.t-sheet', '.t-sheet-header', '.t-sheet .body'].filter((one) => document.querySelector(one)!.scrollWidth > document.querySelector(one)!.clientWidth))).toEqual([]);
			expect(await page.raw.evaluate(() => { const { fontSize, fontWeight, marginTop } = getComputedStyle(document.querySelector('.t-sheet-header h2')!); return [fontSize, fontWeight, marginTop]; })).toEqual(['22px', '400', '0px']);
		} finally {
			await page.close();
		}
	});

	it('keeps the outline of the sheet in the dark on a desktop, foot and all', async () => {
		const page = await openFixture('SheetZonesFixture', { width: 1280, height: 800, theme: 'dark' });
		try {
			await page.raw.click('#open');
			await rest(page);
			expect(await page.style('.t-sheet', ['boxShadow'])).toMatchObject({ boxShadow: expect.stringContaining('inset') });
			expect(await page.style('.t-sheet-foot', ['backgroundColor'])).toEqual({ backgroundColor: 'rgba(0, 0, 0, 0)' });
		} finally {
			await page.close();
		}
	});

	it('does not break the label of a button next to a long title', async () => {
		const page = await open({ word: 'Supercalifragilístico'.repeat(4) });
		try {
			const height = await page.raw.evaluate(() => {
				const one = Object.assign(document.createElement('button'), { textContent: 'Cerrar' });
				document.querySelector<HTMLElement>('#head h2')!.style.flex = '0 1 auto';
				document.querySelector('#head')!.append(one);
				return one.getBoundingClientRect().height;
			});
			expect(height).toBeLessThan(40);
		} finally {
			await page.close();
		}
	});

	it('is told to a screen reader with the name the product gives it', async () => {
		const page = await open();
		try {
			await page.raw.getByRole('dialog', { name: 'Editar el elemento uno', exact: true }).waitFor();
		} finally {
			await page.close();
		}
	});

	it('sends the form of the content with a button of the foot', async () => {
		const page = await open();
		try {
			await page.raw.click('#save');
			await page.raw.press('#name', 'Enter');
			expect(await page.raw.textContent('#saved')).toBe('2');
		} finally {
			await page.close();
		}
	});
});

describe('the zones of a Sheet with a content that does not fit', () => {
	for (const [name, props, width] of [
		['at medium height', {}, 390],
		['expanded', { size: 'full' }, 390],
		['on a tablet at medium height', {}, 834],
		['on a desktop', {}, 1280]
	] as [string, Record<string, string>, number][]) {
		it(`keeps the head and the foot in sight and scrolls only what is between them, ${name}`, async () => {
			for (const head of ['', 'none']) {
				const page = await open({ lines: '60', head, ...props }, width);
				try {
					const before = await seen(page);
					const edge = width < 1024 ? 800 : before.sheet.bottom;
					expect(before.foot.bottom).toBe(edge);
					expect(await page.raw.evaluate(() => document.elementFromPoint(innerWidth / 2, document.querySelector('#save')!.getBoundingClientRect().top + 24)?.closest('.t-sheet-foot') !== null)).toBe(true);
					await toEnd(page);
					const after = await seen(page);
					expect([after.head ?? null, after.foot]).toEqual([before.head ?? null, before.foot]);
					expect(after.last.bottom).toBeLessThanOrEqual(after.foot.top);
					expect(after.foot.top - after.last.bottom).toBeLessThanOrEqual(20);
					expect(after.first.top).toBeLessThan(before.first.top);
				} finally {
					await page.close();
				}
			}
		});
	}

	it('keeps the foot at the edge of the screen while the sheet grows and shrinks', async () => {
		const page = await open({ lines: '60' });
		try {
			await page.raw.evaluate(() => {
				const seen: number[] = ((window as unknown as { __feet: number[] }).__feet = []);
				const look = () => {
					seen.push(document.querySelector('.t-sheet-foot')!.getBoundingClientRect().bottom);
					requestAnimationFrame(look);
				};
				look();
			});
			const { head } = await seen(page);
			await page.swipe({ x: 100, y: head.top + 10 }, { x: 100, y: head.top - 160 });
			await rest(page);
			expect((await seen(page)).sheet.top).toBe(24);
			await page.swipe({ x: 100, y: 60 }, { x: 100, y: 220 });
			await rest(page);
			expect((await seen(page)).sheet.top).toBeGreaterThan(200);
			const feet = await page.raw.evaluate(() => (window as unknown as { __feet: number[] }).__feet);
			expect(Math.max(...feet.map((one) => Math.abs(one - 800)))).toBeLessThanOrEqual(1.5);
		} finally {
			await page.close();
		}
	});

	it('is read with the keyboard when it holds nothing to reach, and only then', async () => {
		for (const [props, width, stop] of [
			[{ fields: 'none', lines: '60' }, 1280, true],
			[{ fields: 'none', lines: '60' }, 390, true],
			[{ fields: 'none', lines: '1' }, 1280, false],
			[{ fields: 'none', lines: '1' }, 390, false],
			[{ lines: '60' }, 1280, false]
		] as [Record<string, string>, number, boolean][]) {
			const page = await open(props, width, 800, true);
			try {
				expect(await focused(page)).toBe('head-act');
				await page.raw.keyboard.press('Tab');
				const to = await focused(page);
				expect(to === 'body', JSON.stringify([props, width])).toBe(stop);
				if (!stop) continue;
				await page.raw.keyboard.press('End');
				await expect.poll(async () => { const { last, foot } = await seen(page); return last.bottom <= foot.top; }).toBe(true);
				await page.raw.getByRole('group', { name: 'Editar el elemento uno' }).waitFor();
				const ring = await page.raw.evaluate(() => { const { outlineStyle, outlineOffset } = getComputedStyle(document.activeElement!); return [outlineStyle, outlineOffset]; });
				expect(ring).toEqual(['solid', '-2px']);
			} finally {
				await page.close();
			}
		}
	});
});

describe('the drag of a Sheet from its own head', () => {
	it('expands, goes back to medium and closes, and a button of the head only answers a tap', async () => {
		const page = await open({ lines: '60' });
		try {
			const from = async () => ({ x: 60, y: (await seen(page)).head.top + 10 });
			let at = await from();
			await page.swipe(at, { ...at, y: at.y - 160 });
			await rest(page);
			expect((await seen(page)).sheet.top).toBe(24);
			at = await from();
			await page.swipe(at, { ...at, y: at.y + 160 });
			await rest(page);
			const { sheet } = await seen(page);
			expect(sheet.top).toBeGreaterThan(200);
			// From the button too: a drag is not a tap
			const act = await page.rect('#head-act');
			await page.swipe({ x: act.left + 20, y: act.top + 20 }, { x: act.left + 20, y: act.top + 40 });
			await rest(page);
			expect((await seen(page)).sheet).toEqual(sheet);
			at = await from();
			await page.swipe(at, { ...at, y: at.y + 400 });
			await page.raw.locator('.t-sheet').waitFor({ state: 'detached' });
		} finally {
			await page.close();
		}
	});

	it.runIf(nativeTouch())('is not scrolled by the browser instead', async () => {
		const page = await open();
		try {
			expect(await page.raw.evaluate(() => getComputedStyle(document.querySelector('.t-sheet-header')!).touchAction)).toBe('none');
		} finally {
			await page.close();
		}
	});
});

describe('a gesture on a Sheet that the browser takes away', () => {
	// A row of the head that scrolls sideways: a finger that goes along it is of the row, and the sheet hears that its gesture is cancelled
	for (const [name, props, row] of [
		['its own head', {}, '#head'],
		['the head of a section', { one: 'free' }, '#one-head']
	] as [string, Record<string, string>, string][]) {
		it.runIf(nativeTouch())(`leaves it where it was, at the height it had, from ${name}`, async () => {
			for (const size of ['half', 'full']) {
				const page = await open({ ...props, size, lines: '60' });
				try {
					if (props.one) {
						await page.raw.click('#to-one');
						await rest(page);
					}
					await page.raw.evaluate((to) => {
						const chips = Object.assign(document.createElement('div'), { id: 'chips', innerHTML: '<div style="width:1200px;height:48px"></div>' });
						chips.style.overflowX = 'auto';
						document.querySelector(to)!.after(chips);
						(window as unknown as { __cancels: number }).__cancels = 0;
						document.addEventListener('pointercancel', () => (window as unknown as { __cancels: number }).__cancels++);
					}, row);
					await rest(page);
					const { sheet } = await seen(page);
					const chips = await page.rect('#chips');
					const from = { x: 300, y: chips.top + 20 };
					const finger = await page.finger();
					await finger.down(from);
					// Askew: it starts to pull the sheet before the browser takes it for the row
					for (const [x, y] of [[-4, 6], [-8, 8], [-40, 14], [-80, 24], [-150, 40]]) await finger.move({ x: from.x + x, y: from.y + y });
					await finger.up();
					await rest(page);
					expect(await page.raw.evaluate(() => (window as unknown as { __cancels: number }).__cancels), size).toBeGreaterThan(0);
					expect((await seen(page)).sheet, size).toEqual(sheet);
				} finally {
					await page.close();
				}
			}
		});
	}

	it('leaves it where it was from every place it is dragged from', async () => {
		const page = await open();
		try {
			const { sheet } = await seen(page);
			for (const place of ['.t-sheet .grab', '.t-sheet-header', '.t-sheet .body']) {
				await page.raw.evaluate((place) => {
					const at = document.querySelector(place)!;
					const say = (type: string, clientY: number) => at.dispatchEvent(new PointerEvent(type, { pointerId: 1, pointerType: 'mouse', clientY, bubbles: true }));
					say('pointerdown', 400);
					say('pointermove', 420);
					say('pointermove', 460);
					say('pointercancel', 0);
				}, place);
				await rest(page);
				expect((await seen(page)).sheet, place).toEqual(sheet);
			}
			// A finger that pulls the content down, 400 of it, enough to close
			await page.raw.evaluate(() => {
				const body = document.querySelector('.t-sheet .body')!;
				const say = (type: string, clientY: number) => body.dispatchEvent(Object.assign(new Event(type, { bubbles: true, cancelable: true }), { touches: type === 'touchcancel' ? [] : [{ target: body, clientX: 100, clientY }] }));
				say('touchstart', 300);
				say('touchmove', 400);
				say('touchmove', 700);
				say('touchcancel', 0);
			});
			await rest(page);
			expect((await seen(page)).sheet, 'a finger on the content').toEqual(sheet);
		} finally {
			await page.close();
		}
	});
});

describe('the sections of a Sheet with zones', () => {
	for (const [root, one, two] of [
		['', 'plain', 'plain'],
		['', 'free foot', 'plain foot'],
		['none', 'free', 'free foot'],
		['', 'plain foot', 'free']
	]) {
		it(`shows the zones of the screen that is seen and no other: ${root || 'free'}, ${one}, ${two}`, async () => {
			const page = await open({ head: root, one, two, lines: '40' }, 390, 800, true);
			try {
				const counts = (kind: string, foot: boolean) => [kind.includes('free') ? 0 : 1, kind.includes('free') ? 1 : 0, 1, foot ? 1 : 0];
				const screen = async (kind: string, foot: boolean, name: string) => {
					await rest(page);
					const now = await seen(page);
					expect(now.counts, name).toEqual(counts(kind, foot));
					expect(await label(page)).toBe(name);
					if (foot) expect(now.foot.bottom).toBe(800);
				};
				const rootName = root ? 'Editar elemento' : 'Editar el elemento uno';
				await page.raw.fill('#name', 'Escrito');
				await screen(root ? 'plain' : 'free', true, rootName);
				await page.raw.focus('#to-one');
				await page.raw.keyboard.press('Enter');
				await expect.poll(() => focused(page)).toBe('note');
				await screen(one, one.includes('foot'), 'Detalles del elemento');
				await page.raw.focus('#to-two');
				await page.raw.keyboard.press('Enter');
				await expect.poll(() => focused(page)).toBe('more');
				await screen(two, two.includes('foot'), 'Más del elemento');
				// Tab goes round the screen that is seen
				const stops = new Set<string>();
				for (let at = 0; at < 6; at++) {
					await page.raw.keyboard.press('Tab');
					stops.add(await page.raw.evaluate(() => (document.activeElement!.checkVisibility() ? document.activeElement!.id || 'arrow' : 'hidden')));
				}
				expect([...stops].sort()).toEqual(['more', two.includes('free') ? 'two-head-act' : 'arrow', ...(two.includes('foot') ? ['two-foot'] : [])].sort());
				await page.raw.click(two.includes('free') ? '#two-head-act' : '.t-sheet-head button');
				await expect.poll(() => focused(page)).toBe('to-two');
				await screen(one, one.includes('foot'), 'Detalles del elemento');
				await page.raw.keyboard.press('Escape');
				await expect.poll(() => focused(page)).toBe('to-one');
				await screen(root ? 'plain' : 'free', true, rootName);
				expect(await page.raw.inputValue('#name')).toBe('Escrito');
			} finally {
				await page.close();
			}
		});
	}

	it('drags the sheet from the head of a section', async () => {
		const page = await open({ one: 'free' });
		try {
			await page.raw.click('#to-one');
			await rest(page);
			const { head } = await seen(page);
			await page.swipe({ x: 40, y: head.top + 10 }, { x: 40, y: head.top - 150 });
			await rest(page);
			expect((await seen(page)).sheet.top).toBe(24);
		} finally {
			await page.close();
		}
	});
});

describe('the zones of a Sheet with the keyboard of a phone open', () => {
	const KEYS = 320;
	it('keeps the head in sight and the foot under the keyboard, reaches the field and the end of the content over it, and puts the foot in its place after', async () => {
		for (const size of ['half', 'full']) {
			const page = await open({ lines: '30', fields: 'last', size });
			try {
				const before = await seen(page);
				await page.raw.evaluate(() => document.querySelector<HTMLElement>('#last')!.focus({ preventScroll: true }));
				await page.cutViewport({ height: 800 - KEYS });
				await rest(page);
				await expect.poll(async () => { const { bottom } = await page.rect('#last'); return bottom <= 800 - KEYS; }, { message: size }).toBe(true);
				const typing = await seen(page);
				expect((await page.rect('#last')).top).toBeGreaterThanOrEqual(typing.head.bottom);
				expect(typing.head.top).toBeGreaterThanOrEqual(24);
				expect(typing.foot.bottom).toBe(800);
				await toEnd(page);
				expect((await seen(page)).last.bottom).toBeLessThanOrEqual(800 - KEYS);
				await page.raw.evaluate(() => (document.activeElement as HTMLElement).blur());
				await page.cutViewport();
				await rest(page);
				const after = await seen(page);
				expect([after.sheet, after.head, after.foot]).toEqual([before.sheet, before.head, before.foot]);
			} finally {
				await page.close();
			}
		}
	});

	it('gives the focus to a field of the head with a tap and leaves the head where it was', async () => {
		const page = await open({ size: 'full' });
		try {
			await page.raw.evaluate(() => {
				const field = Object.assign(document.createElement('input'), { id: 'find' });
				document.querySelector('#head')!.append(field);
			});
			const before = (await seen(page)).head;
			const prevented = await page.raw.evaluate(() => {
				const field = document.querySelector('#find')!;
				const { left, top } = field.getBoundingClientRect();
				const touch = { identifier: 1, target: field, clientX: left + 5, clientY: top + 5 };
				// WebKit lets no page build a TouchEvent
				const event = (type: string, touches: object[]) => Object.assign(new Event(type, { bubbles: true, cancelable: true }), { touches, changedTouches: [touch] });
				field.dispatchEvent(event('touchstart', [touch]));
				return !field.dispatchEvent(event('touchend', []));
			});
			expect(prevented).toBe(true);
			await rest(page);
			expect(await focused(page)).toBe('find');
			expect((await seen(page)).head).toEqual(before);
		} finally {
			await page.close();
		}
	});
});
