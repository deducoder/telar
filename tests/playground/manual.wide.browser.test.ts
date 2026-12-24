import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openManual } from '../browser/harness';

afterAll(closeHarness);

const PHONE = { width: 390, height: 844, touch: true };
/** Every page of components written from its board: each of its examples is checked. */
const boards = readdirSync(fileURLToPath(new URL('./manual/docs/', import.meta.url)))
	.filter((name) => name.endsWith('.ts') && name !== 'types.ts')
	.map((name) => `components/${name.replace(/\.ts$/, '')}`);
describe('an example of the manual wider than the phone', () => {
	it('slides sideways inside its box to its last element, on every page of components, and the page never goes sideways', async () => {
		expect(boards.length).toBeGreaterThan(10);
		const wide: string[] = [];
		const failures: Record<string, string[]> = {};
		for (const path of boards) {
			const page = await openManual(path, PHONE);
			try {
				await page.raw.waitForSelector('[data-stage]');
				const found = await page.raw.evaluate(async () => {
					const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
					const wide: string[] = [];
					const failures: string[] = [];
					// A box that covers its screen (a sheet, a veil) draws its layer inside it and clips it on purpose
					for (const stage of document.querySelectorAll<HTMLElement>('[data-stage]:not(.screen)')) {
						const demo = stage.closest('[data-demo]')!.getAttribute('data-demo')!;
						stage.scrollIntoView({ block: 'center' });
						stage.scrollLeft = 0;
						await frame();
						/** What the example draws loose in its box: not what a piece inside it clips or slides on its own, nor a layer over the screen,
						 * nor what is hidden, as a closed menu that waits where it opens. */
						const loose = [...stage.querySelectorAll<Element>('*')].filter((el) => {
							const box = el.getBoundingClientRect();
							if (!box.width || !box.height || getComputedStyle(el).visibility === 'hidden') return false;
							for (let up: Element | null = el; up && up !== stage; up = up.parentElement) {
								const style = getComputedStyle(up);
								if (style.position === 'fixed' || (up !== el && style.overflowX !== 'visible')) return false;
							}
							return true;
						});
						// The box slides only sideways: what it shows from top to bottom is not cut
						if (stage.scrollHeight > stage.clientHeight + 1) failures.push(`${demo}: it slides ${stage.scrollHeight - stage.clientHeight}px up and down`);
						if (!loose.length) continue;
						const view = () => {
							const box = stage.getBoundingClientRect();
							return { left: box.left + stage.clientLeft, right: box.left + stage.clientLeft + stage.clientWidth };
						};
						const left = Math.min(...loose.map((el) => el.getBoundingClientRect().left));
						const right = Math.max(...loose.map((el) => el.getBoundingClientRect().right));
						const at = view();
						if (left >= at.left - 0.5 && right <= at.right + 0.5) continue;
						wide.push(demo);
						// Its first element is whole before it slides: nothing is cut on its left, where no slide reaches
						if (left < at.left - 0.5) failures.push(`${demo}: its first element starts ${Math.round(at.left - left)}px before its box`);
						// It slides to its end, and its last element is then whole inside the box
						stage.scrollLeft = stage.scrollWidth;
						await frame();
						const last = loose.reduce((a, b) => (b.getBoundingClientRect().right > a.getBoundingClientRect().right ? b : a));
						const end = last.getBoundingClientRect().right;
						if (stage.scrollLeft <= 0 || end > view().right + 0.5) failures.push(`${demo}: slid ${stage.scrollLeft}px of ${stage.scrollWidth - stage.clientWidth}, its last element ends ${Math.round(end - view().right)}px past its box`);
						stage.scrollLeft = 0;
					}
					// The page itself never goes sideways
					if (document.documentElement.scrollWidth > innerWidth || scrollX !== 0) failures.push(`the page is ${document.documentElement.scrollWidth}px wide in ${innerWidth}px`);
					return { wide, failures };
				});
				wide.push(...found.wide.map((demo) => `${path} ${demo}`));
				if (found.failures.length) failures[path] = found.failures;
			} finally {
				await page.close();
			}
		}
		// The Badge of Feedback is one of them; the States of Buttons is not, as each of its rows slides on its own
		expect(wide).toContain('components/badges badge');
		expect(wide).not.toContain('components/buttons states');
		expect(failures).toEqual({});
	}, 300000);
});

describe('the States example of Buttons in the manual', () => {
	const ROWS = '[data-demo="states"] [data-stage] > div > div';
	const VARIANTS = ['Primary', 'Secondary', 'Text', 'Destructive'];
	/** What the outline of a focused button takes around it: 1.5 wide, 2 away. */
	const RING = 3.5;

	/** Where each row has slid, where its title and its buttons are, and what moves around the rows. */
	const read = (page: Awaited<ReturnType<typeof openManual>>) =>
		page.raw.evaluate((selector) => {
			const rows = [...document.querySelectorAll<HTMLElement>(selector)];
			const stage = rows[0].closest<HTMLElement>('[data-stage]')!;
			return {
				titles: rows.map((row) => {
					const title = row.previousElementSibling!;
					const box = title.getBoundingClientRect();
					const view = stage.getBoundingClientRect();
					return { text: title.textContent, x: box.x, y: box.y, shown: box.left >= view.left && box.right <= view.right };
				}),
				slid: rows.map((row) => row.scrollLeft),
				max: rows.map((row) => row.scrollWidth - row.clientWidth),
				upAndDown: rows.map((row) => row.scrollHeight - row.clientHeight),
				stage: stage.scrollWidth - stage.clientWidth,
				page: { wider: document.documentElement.scrollWidth - innerWidth, x: scrollX, y: Math.round(scrollY) }
			};
		}, ROWS);

	it('leaves room under the focus ring of each row for the scroll line an iPhone draws over the bottom of what slides', async () => {
		/** What the line takes from the bottom of the row on the phone of the report, with a little air. */
		const LINE = 8;
		const page = await openManual('components/buttons', PHONE);
		try {
			await page.raw.locator('[data-demo="states"] [data-stage]').scrollIntoViewIfNeeded();
			const under = await page.raw
				.locator(ROWS)
				.evaluateAll((rows) => rows.map((row) => row.getBoundingClientRect().bottom - Math.max(...[...row.querySelectorAll('button')].map((button) => button.getBoundingClientRect().bottom))));
			expect(under).toHaveLength(4);
			for (const room of under) expect(room - RING).toBeGreaterThanOrEqual(LINE);
		} finally {
			await page.close();
		}
	}, 60000);

	it('slides only the row under the finger, to its Disabled whole, with every title still and the page where it was', async () => {
		// WebKit of Playwright cannot drag a finger and has no wheel on a phone: there the engine itself slides the row under a
		// sideways wheel on a page of the same width, and on the phone nothing between a button and its row stops a finger
		const page = await openManual('components/buttons', nativeTouch() ? PHONE : { width: PHONE.width, height: PHONE.height });
		try {
			await page.raw.locator('[data-demo="states"] [data-stage]').scrollIntoViewIfNeeded();
			const start = await read(page);
			expect(start.titles.map((title) => title.text)).toEqual(VARIANTS);
			expect(start.titles.map((title) => title.shown)).toEqual([true, true, true, true]);
			// The five states of a row do not fit a phone, and it is the row that holds what is left over, not the example
			expect(start.max.every((max) => max > 0)).toBe(true);
			expect(start.upAndDown).toEqual([0, 0, 0, 0]);
			expect(start.stage).toBe(0);
			expect(start.page.wider).toBeLessThanOrEqual(0);
			for (const [index, variant] of VARIANTS.entries()) {
				const row = page.raw.locator(ROWS).nth(index);
				const box = (await row.boundingBox())!;
				const y = box.y + box.height / 2;
				if (nativeTouch()) {
					for (let i = 0; i < 3; i++) await page.swipe({ x: box.x + box.width - 30, y }, { x: box.x + 30, y }, 12);
				} else {
					await page.raw.mouse.move(box.x + box.width / 2, y);
					for (let i = 0; i < 3; i++) await page.raw.mouse.wheel(200, 0);
				}
				await page.raw.waitForTimeout(500);
				const after = await read(page);
				expect(after.slid[index], variant).toBeGreaterThanOrEqual(after.max[index] - 1);
				expect(after.slid.filter((_, other) => other !== index), variant).toEqual([0, 0, 0]);
				expect(after.titles, variant).toEqual(start.titles);
				expect(after.stage, variant).toBe(0);
				expect(after.page, variant).toEqual(start.page);
				const last = (await row.locator('button', { hasText: 'Disabled' }).boundingBox())!;
				expect(last.x, variant).toBeGreaterThanOrEqual(box.x);
				expect(last.x + last.width, variant).toBeLessThanOrEqual(box.x + box.width + 0.5);
				await row.evaluate((row) => (row.scrollLeft = 0));
			}
		} finally {
			await page.close();
		}
		if (nativeTouch()) return;
		const phone = await openManual('components/buttons', PHONE);
		try {
			const found = await phone.raw.locator(ROWS).evaluateAll((rows) => ({
				overflow: rows.map((row) => getComputedStyle(row).overflowX),
				blocked: rows.flatMap((row) => {
					const blocked: string[] = [];
					for (const button of row.querySelectorAll('button'))
						for (let up: Element | null = button; up && up !== row.parentElement; up = up.parentElement) {
							const action = getComputedStyle(up).touchAction;
							if (action !== 'auto' && action !== 'manipulation' && !action.includes('pan-x')) blocked.push(`${up.className}: ${action}`);
						}
					return blocked;
				})
			}));
			expect(found).toEqual({ overflow: ['auto', 'auto', 'auto', 'auto'], blocked: [] });
		} finally {
			await phone.close();
		}
	}, 60000);

	/** How much of the ring of each button the boxes that clip it would cut, with the button slid into view. */
	for (const width of [320, 390]) {
		it(`leaves the whole ring of every state inside what clips it on a phone at ${width}`, async () => {
			const page = await openManual('components/buttons', { ...PHONE, width });
			try {
				const cut = await page.raw.evaluate(
					({ selector, ring }) => {
						const cut: string[] = [];
						for (const row of document.querySelectorAll<HTMLElement>(selector)) {
							const buttons = [...row.querySelectorAll('button')];
							for (const [index, button] of buttons.entries()) {
								// The two ends of the row are the ones that can touch its sides: each is seen with the row slid to its end
								if (index === 0) row.scrollLeft = 0;
								else if (index === buttons.length - 1) row.scrollLeft = row.scrollWidth;
								const box = button.getBoundingClientRect();
								for (let up: Element | null = button.parentElement; up && !up.matches('[data-demo]'); up = up.parentElement) {
									if (getComputedStyle(up).overflowX === 'visible') continue;
									const clip = up.getBoundingClientRect();
									const sides = {
										top: box.top - ring - clip.top,
										bottom: clip.bottom - box.bottom - ring,
										...(index === 0 ? { left: box.left - ring - clip.left } : {}),
										...(index === buttons.length - 1 ? { right: clip.right - box.right - ring } : {})
									};
									for (const [side, room] of Object.entries(sides)) if (room < -0.5) cut.push(`${row.previousElementSibling!.textContent} ${button.textContent} ${side} ${Math.round(-room * 10) / 10}px`);
								}
							}
							row.scrollLeft = 0;
						}
						return cut;
					},
					{ selector: ROWS, ring: RING }
				);
				expect(cut).toEqual([]);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('leaves room for the ring of a state whenever a key slides its row to it, in a window as narrow as a phone', async () => {
		const page = await openManual('components/buttons', { width: PHONE.width, height: PHONE.height });
		try {
			await page.raw.locator(ROWS).first().locator('button').first().focus();
			const cut: string[] = [];
			const reached: string[] = [];
			let slides = 0;
			// Forwards to the last state and back to the first: a row slides to either side
			for (const key of [...Array(19).fill('Tab'), ...Array(19).fill('Shift+Tab')]) {
				const before = (await read(page)).slid;
				await page.raw.keyboard.press(key);
				// Chromium leaves a button seen in part where it is, as in any box that slides: what is checked is where a row lands
				const slid = (await read(page)).slid.some((left, row) => left !== before[row]);
				const found = await page.raw.evaluate(
					({ selector, ring }) => {
						const button = document.activeElement!;
						const row = button.closest(selector)!;
						const box = button.getBoundingClientRect();
						const clip = row.getBoundingClientRect();
						const name = `${row.previousElementSibling!.textContent} ${button.textContent}`;
						const past = Math.max(clip.left - (box.left - ring), box.right + ring - clip.right);
						return { name, past: Math.round(past * 10) / 10 };
					},
					{ selector: ROWS, ring: RING }
				);
				reached.push(found.name);
				if (!slid) continue;
				slides++;
				if (found.past > 0.5) cut.push(`${key} ${found.name}: ${found.past}px`);
			}
			expect(new Set(reached).size).toBe(20);
			expect(slides).toBeGreaterThanOrEqual(7);
			expect(cut).toEqual([]);
		} finally {
			await page.close();
		}
	}, 60000);

	it('keeps on a desktop the place of each title and its five states, with nothing to slide', async () => {
		const page = await openManual('components/buttons', { width: 1440, height: 900 });
		try {
			const now = await read(page);
			expect([now.max, now.upAndDown, now.stage]).toEqual([[0, 0, 0, 0], [0, 0, 0, 0], 0]);
			const places = await page.raw.locator(ROWS).evaluateAll((rows) => {
				const first = rows[0].previousElementSibling!.getBoundingClientRect();
				return rows.map((row) => {
					const title = row.previousElementSibling!.getBoundingClientRect();
					const buttons = [...row.querySelectorAll('button')].map((button) => button.getBoundingClientRect());
					return {
						title: Math.round(title.top - first.top),
						left: Math.round(buttons[0].left - title.left),
						under: Math.round(buttons[0].top - title.bottom),
						apart: [...new Set(buttons.slice(1).map((box, i) => Math.round(box.left - buttons[i].right)))]
					};
				});
			});
			expect(places).toEqual([0, 84, 168, 252].map((title) => ({ title, left: 0, under: 10, apart: [10] })));
			expect((await page.rect('[data-demo="states"] [data-stage]')).height).toBe(400);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the busy sheet example of Detail sheet in the manual', () => {
	for (const width of [390, 360]) {
		it(`does not slide sideways at ${width}, with its two decisions whole in equal columns`, async () => {
			const page = await openManual('components/detail-sheet', { ...PHONE, width });
			try {
				const acts = page.raw.locator('[data-demo="3-busy"] .body > .t-decide');
				await acts.scrollIntoViewIfNeeded();
				const read = await acts.evaluate((acts) => {
					const body = acts.closest('.body')!;
					const row = acts.getBoundingClientRect();
					return {
						wider: body.scrollWidth - body.clientWidth,
						buttons: [...acts.children].map((button) => {
							const box = button.getBoundingClientRect();
							return { width: box.width, inside: box.left >= row.left - 0.5 && box.right <= row.right + 0.5, cut: button.scrollWidth - button.clientWidth };
						})
					};
				});
				expect(read.wider).toBeLessThanOrEqual(0);
				expect(read.buttons.map(({ inside, cut }) => ({ inside, whole: cut <= 0 }))).toEqual([0, 1].map(() => ({ inside: true, whole: true })));
				expect(Math.abs(read.buttons[0].width - read.buttons[1].width)).toBeLessThanOrEqual(0.5);
			} finally {
				await page.close();
			}
		}, 60000);
	}
});

describe('the Decision pair of Buttons in the manual', () => {
	it('shows the pair side by side, stacked and with one answer, in a sheet and in a flow screen, the two answers of each of the same size', async () => {
		const page = await openManual('components/buttons', PHONE);
		try {
			const pairs = (demo: string) =>
				page.raw.locator(`[data-demo="${demo}"] .t-decide`).evaluateAll((all) =>
					all.map((pair) => {
						const row = pair.getBoundingClientRect();
						const boxes = [...pair.children].map((button) => button.getBoundingClientRect());
						return {
							count: boxes.length,
							side: boxes.length === 2 && Math.abs(boxes[0].top - boxes[1].top) < 0.5,
							same: boxes.every((box) => Math.abs(box.width - boxes[0].width) < 0.5 && Math.abs(box.height - boxes[0].height) < 0.5),
							full: boxes.length === 1 || boxes.every((box) => Math.abs(box.width - row.width) < 0.5) ? boxes.every((box) => Math.abs(box.width - row.width) < 0.5) : false
						};
					})
				);
			await page.raw.locator('[data-demo="decision-pair"]').scrollIntoViewIfNeeded();
			expect(await pairs('decision-pair')).toEqual([
				{ count: 2, side: true, same: true, full: false },
				{ count: 2, side: false, same: true, full: true },
				{ count: 1, side: false, same: true, full: true }
			]);
			expect(await pairs('decision-pair-in-a-sheet')).toEqual([{ count: 2, side: true, same: true, full: false }]);
			expect(await pairs('decision-pair-in-a-flow')).toEqual([{ count: 2, side: true, same: true, full: false }]);
			const text = await page.raw.locator('#decision-pair').evaluate((heading) => heading.closest('section')?.textContent ?? heading.parentElement!.textContent!);
			expect(text).toContain('se apilan a todo el ancho con el siguiente paso arriba');
			expect(text).toContain('miden lo mismo');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the Tab screen page of the manual', () => {
	it('shows the screen with a list, with a summary bar and at the end of a long list, and says that create lives in the header', async () => {
		const page = await openManual('components/tab-screen', PHONE);
		try {
			const read = (demo: string) =>
				page.raw.locator(`[data-demo="${demo}"] .t-screen`).evaluate((screen) => {
					const bar = screen.querySelector('.t-tabbar-wrap')!.getBoundingClientRect();
					const summary = screen.querySelector('.t-sumbar-wrap')?.getBoundingClientRect();
					const last = screen.querySelector('.t-row:last-child')!.getBoundingClientRect();
					return {
						summary: !!summary,
						// The controls that stay over the list on their own: neither of the header nor of the bars at the bottom
						floating: [...screen.querySelectorAll('a, button')].filter((control) => {
							if (control.closest('.t-pagehead, .t-tabbar-wrap, .t-sumbar-wrap')) return false;
							for (let up: Element | null = control; up && up !== screen; up = up.parentElement) if (/fixed|absolute|sticky/.test(getComputedStyle(up).position)) return true;
							return false;
						}).length,
						head: !!screen.querySelector('.t-pagehead--tab [aria-label="Crear elemento"]'),
						clear: Math.round((summary ?? bar).top - last.bottom)
					};
				});
			await page.raw.locator('[data-demo="tab-screen"]').scrollIntoViewIfNeeded();
			expect(await read('tab-screen')).toMatchObject({ summary: false, floating: 0, head: true });
			expect(await read('tab-screen-summary')).toMatchObject({ summary: true, floating: 0, head: true });
			expect(await read('tab-screen-end')).toEqual({ summary: false, floating: 0, head: true, clear: 24 });
			const text = await page.raw.locator('#tab-screen').evaluate((heading) => heading.closest('section')?.textContent ?? heading.parentElement!.textContent!);
			expect(text).toContain('Crear vive en la cabecera');
			expect(text).toContain('no lleva botón flotante');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the screen with no tabs on the Tab screen page of the manual', () => {
	it('shows it with and without tabs, the one without ending 24 above its summary bar, and says what changes', async () => {
		const page = await openManual('components/tab-screen', PHONE);
		try {
			expect(await page.raw.locator('[data-demo="tab-screen"] .t-screen > .t-tabbar-wrap').count()).toBe(1);
			const demo = page.raw.locator('[data-demo="tab-screen-no-tabs"]');
			expect(await demo.count()).toBe(1);
			await demo.scrollIntoViewIfNeeded();
			expect(await demo.locator('.t-screen > .t-screen-body > .t-pagehead--tab').count()).toBe(1);
			expect(await demo.locator('.t-tabbar-wrap, nav').count()).toBe(0);
			const clear = await demo.locator('.scroll').evaluate((scroll) => {
				scroll.scrollTop = scroll.scrollHeight;
				return Math.round(scroll.querySelector('.t-sumbar-wrap')!.getBoundingClientRect().top - scroll.querySelector('.t-row:last-child')!.getBoundingClientRect().bottom);
			});
			expect(clear).toBe(24);
			const text = await page.raw.locator('#tab-screen').evaluate((heading) => heading.closest('section')?.textContent ?? heading.parentElement!.textContent!);
			expect(text).toContain('Sin pestañas es la misma pantalla sin la barra de abajo');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the Scrolling pills of Selection in the manual', () => {
	it('shows the row at the start, slid to its end and as a filter under a segmented control, and says when to use it instead of the row that shares the width', async () => {
		const page = await openManual('components/selection', PHONE);
		try {
			await page.raw.locator('[data-demo="scrolling-pills"]').scrollIntoViewIfNeeded();
			const rows = await page.raw.locator('[data-demo="scrolling-pills"] .t-pills--scroll').evaluateAll((all) =>
				all.map((row) => ({
					scrolls: row.scrollWidth > row.clientWidth,
					slid: row.scrollLeft > 0,
					filter: !!row.previousElementSibling?.matches('.t-seg')
				}))
			);
			expect(rows).toEqual([
				{ scrolls: true, slid: false, filter: false },
				{ scrolls: true, slid: true, filter: false },
				{ scrolls: true, slid: false, filter: true }
			]);
			const text = await page.raw.locator('#scrolling-pills').evaluate((heading) => heading.closest('section')?.textContent ?? heading.parentElement!.textContent!);
			expect(text).toContain('t-pills--fill');
			expect(text).toContain('reparte el ancho');
			expect(text).toContain('Nunca estirar las pastillas');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the Scrolling pills of Selection in the manual, before its styles lay the row out', () => {
	// Until <html> has .laid-out, the row does not overflow: as it is when it mounts before its styles or its fonts
	const openUnlaid = (rule: string) =>
		openManual('components/selection', {
			...PHONE,
			prepare: (raw) =>
				raw.addInitScript((css) => {
					const style = document.createElement('style');
					style.textContent = css;
					new MutationObserver((_, watch) => {
						if (!document.head) return;
						document.head.append(style);
						watch.disconnect();
					}).observe(document, { childList: true, subtree: true });
				}, rule)
		});
	const middle = (page: Awaited<ReturnType<typeof openManual>>) => page.raw.locator('[data-demo="scrolling-pills"] .t-pills--scroll').nth(1);
	const atEnd = (row: ReturnType<typeof middle>) => row.evaluate((one) => one.scrollLeft > 0 && one.scrollLeft + one.clientWidth >= one.scrollWidth - 1);

	it('slides the middle row to its end once it overflows, and leaves it where the finger puts it after that', async () => {
		const page = await openUnlaid('html:not(.laid-out) [data-demo="scrolling-pills"] .t-pills--scroll{width:2000px!important}');
		try {
			const row = middle(page);
			await row.scrollIntoViewIfNeeded();
			expect(await row.evaluate((one) => one.scrollWidth > one.clientWidth)).toBe(false);
			await page.raw.evaluate(() => document.documentElement.classList.add('laid-out'));
			await page.fontsDrawn();
			expect(await atEnd(row)).toBe(true);
			await row.evaluate((one) => (one.scrollLeft = 0));
			await page.raw.setViewportSize({ width: PHONE.width - 20, height: PHONE.height });
			await page.fontsDrawn();
			expect(await row.evaluate((one) => one.scrollLeft)).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('slides it too when only its pills grow, as when their font arrives, and the row keeps its size', async () => {
		const page = await openUnlaid('html:not(.laid-out) [data-demo="scrolling-pills"] .t-pills--scroll>.t-pill{width:8px!important;padding:0!important;overflow:hidden!important}');
		try {
			const row = middle(page);
			await row.scrollIntoViewIfNeeded();
			const before = await row.evaluate((one) => ({ overflows: one.scrollWidth > one.clientWidth, width: one.clientWidth, height: one.clientHeight }));
			expect(before.overflows).toBe(false);
			await page.raw.evaluate(() => document.documentElement.classList.add('laid-out'));
			await page.fontsDrawn();
			expect(await row.evaluate((one) => ({ width: one.clientWidth, height: one.clientHeight }))).toEqual({ width: before.width, height: before.height });
			expect(await atEnd(row)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the Header actions of Navigation in the manual', () => {
	it('shows the pill, one action alone, ⋮ that opens the action sheet from below and a long title cut, and says the rule of the halves and where the settings go', async () => {
		const page = await openManual('components/navigation', { ...PHONE, reducedMotion: true });
		try {
			const demo = (id: string) => page.raw.locator(`[data-demo="${id}"]`);
			expect(await demo('header-pill').locator('.t-pagehead--tab > .t-headpill > .t-iconbtn + .t-iconbtn').count()).toBe(2);
			expect(await demo('header-one').locator('.t-pagehead--tab > .t-iconbtn').count()).toBe(1);
			expect(await demo('header-one').locator('.t-headpill').count()).toBe(0);
			const open = demo('header-open');
			await open.scrollIntoViewIfNeeded();
			await open.getByRole('button', { name: 'Más opciones de solicitudes' }).tap();
			const sheet = page.raw.locator('.t-actsheet', { hasText: 'Pausar solicitudes' });
			await sheet.waitFor();
			await expect.poll(async () => Math.round((await sheet.boundingBox())!.y + (await sheet.boundingBox())!.height)).toBe(PHONE.height);
			expect(await sheet.locator('button', { hasText: /^(Pausar solicitudes|Horario de atención|Ajustes de solicitudes)$/ }).count()).toBe(3);
			await sheet.getByRole('button', { name: 'Cerrar' }).tap();
			const long = await demo('header-long').locator('h1').evaluate((title) => ({ cut: title.scrollWidth > title.clientWidth, ellipsis: getComputedStyle(title).textOverflow }));
			expect(long).toEqual({ cut: true, ellipsis: 'ellipsis' });
			const text = (await page.raw.locator('[data-section="header-actions"]').textContent())!;
			for (const said of ['a la izquierda, lo de más valor', 'a la derecha, la alternativa', 'Dónde van los ajustes', 'desde la primera']) expect(text, said).toContain(said);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the Pills of On this page in the manual', () => {
	it('has a row of pills that stays at the top of its box, marks the section that reaches the top and takes the box to the one tapped', async () => {
		const page = await openManual('components/on-this-page', { ...PHONE, reducedMotion: true });
		try {
			const demo = page.raw.locator('[data-demo="pills"]');
			await demo.scrollIntoViewIfNeeded();
			const on = () => demo.locator('nav.t-pills--follow a.is-on').textContent();
			expect(await demo.locator('nav.t-pills--follow > a.t-pill').count()).toBe(5);
			expect(await on()).toBe('Destacados');
			const stood = await page.raw.evaluate(() => window.scrollY);
			await demo.locator('.panel').evaluate((box) => box.scrollTo({ top: box.scrollHeight, behavior: 'instant' }));
			await page.raw.waitForFunction(() => document.querySelector('[data-demo="pills"] nav a.is-on')?.textContent === 'Sección cuatro');
			await demo.locator('nav.t-pills--follow a', { hasText: 'Sección uno' }).tap();
			await page.raw.waitForFunction(() => document.querySelector('[data-demo="pills"] nav a.is-on')?.textContent === 'Sección uno');
			const gap = await demo.evaluate((box) => {
				const row = box.querySelector('nav.t-pills--follow')!.getBoundingClientRect();
				return Math.round(box.querySelector('#pastillas-uno')!.getBoundingClientRect().top - row.bottom);
			});
			expect(gap).toBe(0);
			// The example moves inside its own box: the page of the manual stays
			expect(await page.raw.evaluate(() => window.scrollY)).toBe(stood);
			const text = await page.raw.locator('#pills').evaluate((heading) => heading.closest('section')?.textContent ?? heading.parentElement!.textContent!);
			expect(text).toContain('En esta página');
			expect(text).toContain('teléfono');
			expect(text).toContain('pills');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the page of RangeField in the manual', () => {
	it('shows a schedule, a range of dates, the same error reversed, an amount, a date alone and, at 320, the dates without the icon', async () => {
		const page = await openManual('components/range-field', PHONE);
		try {
			await page.raw.locator('[data-demo="range-field"]').scrollIntoViewIfNeeded();
			const ranges = await page.raw.locator('[data-demo="range-field"] [data-range]').evaluateAll((all) =>
				all.map((field) => ({
					range: field.getAttribute('data-range'),
					type: field.querySelector('.t-range input')!.getAttribute('type'),
					icons: [...field.querySelectorAll('.t-range .t-ico')].filter((one) => one.getClientRects().length).length,
					error: !!field.querySelector('.t-help--error')
				}))
			);
			expect(ranges).toEqual([
				{ range: 'time', type: 'time', icons: 2, error: false },
				{ range: 'date', type: 'date', icons: 2, error: false },
				{ range: 'reversed', type: 'date', icons: 2, error: true },
				{ range: 'number', type: 'text', icons: 0, error: false },
				{ range: 'narrow', type: 'date', icons: 0, error: false }
			]);
			expect(await page.raw.locator('[data-demo="range-field"] [data-single] .t-affix > .t-ico + input.t-input[type="date"]').count()).toBe(1);
			// In the width of a 320 phone, both ends of the dates without the icon stay inside the range
			const narrow = await page.raw.locator('[data-demo="range-field"] [data-narrow] .t-range').evaluate((range) => {
				const box = range.getBoundingClientRect();
				return { width: box.width, inside: [...range.querySelectorAll('input')].every((input) => input.getBoundingClientRect().right <= box.right + 0.5) };
			});
			expect(narrow.width).toBeLessThanOrEqual(288);
			expect(narrow.inside).toBe(true);
			const text = await page.raw.locator('#range-field').evaluate((heading) => heading.closest('section')?.textContent ?? heading.parentElement!.textContent!);
			expect(text).toContain('RangeField');
			expect(text).toContain('320');
			expect(text).toContain('No hay DateField');
			expect(text).toContain('solo marca un fin antes del inicio');
			expect(text).toContain('la valida él');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the Overview card of Cards in the manual', () => {
	it('shows a thing active, paused, scheduled, finished and with a long name, each with its settings in its head, and says the settings go in the card', async () => {
		const page = await openManual('components/surfaces', PHONE);
		try {
			await page.raw.locator('[data-demo="overview-card"]').scrollIntoViewIfNeeded();
			const cards = await page.raw.locator('[data-demo="overview-card"] .t-card--overview').evaluateAll((all) =>
				all.map((card) => ({
					status: card.querySelector('.t-card-head .t-badge--plain')!.textContent!.trim(),
					figures: card.querySelectorAll(':scope > .t-figs dd').length,
					line: !!card.querySelector(':scope > .t-card-sum'),
					buttons: card.querySelectorAll('button').length,
					settings: !!card.querySelector('.t-card-head > .t-iconbtn--plain:last-child[aria-label="Ajustes"]'),
					lines: Math.round(card.querySelector('h4')!.getBoundingClientRect().height / 22)
				}))
			);
			expect(cards).toEqual([
				{ status: 'Activo', figures: 3, line: false, buttons: 1, settings: true, lines: 1 },
				{ status: 'En pausa', figures: 3, line: false, buttons: 1, settings: true, lines: 1 },
				{ status: 'Programado', figures: 0, line: true, buttons: 1, settings: true, lines: 1 },
				{ status: 'Terminado', figures: 3, line: false, buttons: 1, settings: true, lines: 1 },
				{ status: 'Activo', figures: 3, line: false, buttons: 1, settings: true, lines: 2 }
			]);
			const text = await page.raw.locator('#overview-card').evaluate((heading) => heading.closest('section')?.textContent ?? heading.parentElement!.textContent!);
			expect(text).toContain('OverviewCard');
			expect(text).toContain('van dentro de su tarjeta');
			expect(text).toContain('un solo botón de ícono');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the Code display example of its own page in the manual', () => {
	/** Each code of the example and its card: the compact one is its own card; the others sit in the bordered box around them. */
	const codes = (page: Awaited<ReturnType<typeof openManual>>) =>
		page.raw.locator('[data-demo="code-display"] [data-stage] .t-code').evaluateAll((all) =>
			all.map((code) => {
				const card = (code.classList.contains('t-code--compact') ? code : code.parentElement!).getBoundingClientRect();
				const stage = code.closest('[data-stage]')!.getBoundingClientRect();
				const parts = [...code.querySelectorAll('.t-qrtile, .t-qr, .val, .t-code-l, .t-iconbtn')];
				return {
					top: Math.round(card.top),
					tile: Math.round(code.querySelector('.t-qrtile')!.getBoundingClientRect().width),
					parts: parts.length,
					out: parts.flatMap((part) => {
						const box = part.getBoundingClientRect();
						const past = Math.max(card.left - box.left, box.right - card.right);
						return past > 0.5 ? [`${part.getAttribute('class')} goes ${Math.round(past)}px past its card`] : [];
					}),
					cardInStage: card.left >= stage.left - 0.5 && card.right <= stage.right + 0.5
				};
			})
		);

	for (const width of [320, 360, 390, 430]) {
		it(`shows every code whole inside its card on a phone at ${width}, with its QR at its size`, async () => {
			const page = await openManual('components/code-display', { ...PHONE, width });
			try {
				const found = await codes(page);
				expect(found.map((one) => one.parts)).toEqual([5, 5, 5]);
				expect(found.map((one) => one.out)).toEqual([[], [], []]);
				expect(found.map((one) => one.cardInStage)).toEqual([true, true, true]);
				expect(found.map((one) => one.tile)).toEqual([200, 200, 64]);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('keeps the two codes side by side on a desktop, as the canvas draws them', async () => {
		const page = await openManual('components/code-display', { width: 1440, height: 900 });
		try {
			const [waiting, ready] = await codes(page);
			expect(ready.top).toBe(waiting.top);
			expect([waiting.out, ready.out]).toEqual([[], []]);
		} finally {
			await page.close();
		}
	}, 60000);
});
