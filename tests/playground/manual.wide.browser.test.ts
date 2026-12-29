import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { exampleBox } from './drawn';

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
						const demo = stage.closest('[data-demo]')?.getAttribute('data-demo') ?? 'the table of states';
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
		// The Badge of Feedback is one of them; the states of Buttons are not, as their table fits
		expect(wide).toContain('components/badges badge');
		expect(wide).not.toContain('components/buttons the table of states');
		expect(failures).toEqual({});
	}, 300000);
});

describe('the states of Buttons in the manual', () => {
	/** What the outline of a focused button takes around it: 1.5 wide, 2 away. */
	const RING = 3.5;
	const TABLE = '[data-state-table]';

	for (const width of [320, 360, 390, 768, 1024, 1280, 1440]) {
		it(`are whole in their table with the ring of each one, apart from the next, at ${width}`, async () => {
			const page = await openManual('components/buttons', { width, height: 900, touch: width < 720 });
			try {
				// The wait of the buttons that wait has come out: it is as wide as they get
				await expect.poll(() => page.raw.locator(`${TABLE} .t-btn.is-busy`).count()).toBe(6);
				const found = await page.raw.locator(TABLE).evaluate((table, ring) => {
					const stage = table.querySelector('[data-stage]')!.getBoundingClientRect();
					const cut: string[] = [];
					const rows = [...table.querySelectorAll('tbody tr')].map((row) => {
						const name = row.querySelector('th')!.textContent!;
						const boxes = [...row.querySelectorAll('.t-btn')].map((button) => button.getBoundingClientRect());
						for (const [at, box] of boxes.entries()) {
							if (box.left - ring < stage.left || box.right + ring > stage.right || box.top - ring < stage.top || box.bottom + ring > stage.bottom) cut.push(`${name} ${at} is cut`);
							for (const other of boxes.slice(at + 1)) if (Math.abs(other.top - box.top) < 1 && other.left - box.right < ring) cut.push(`${name} ${at} is ${Math.round(other.left - box.right)} from the next`);
						}
						const lines = [...new Set(boxes.map((box) => Math.round(box.top)))].map((top) => boxes.filter((box) => Math.round(box.top) === top).length);
						return { name, lines };
					});
					return { rows, cut, wider: document.documentElement.scrollWidth - innerWidth };
				}, RING);
				expect(found.cut).toEqual([]);
				expect(found.wider).toBeLessThanOrEqual(0);
				expect(found.rows.map(({ name }) => name)).toEqual(['Reposo', 'Señalado', 'Presionado', 'Foco', 'Esperando', 'Desactivado']);
				const lines = width < 360 ? [2, 2, 2] : width < 1280 ? [3, 3] : [6];
				// Under the name of each form where they are in one line
				expect(await page.raw.locator(`${TABLE} thead`).evaluate((head) => head.getBoundingClientRect().height > 0 && getComputedStyle(head).clipPath === 'none')).toBe(width >= 1280);
				for (const row of found.rows) expect(row.lines, row.name).toEqual(lines);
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
			const read = async (demo: string) =>
				(await exampleBox(page.raw, demo)).locator('.t-screen').evaluate((screen) => {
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
			await (await exampleBox(page.raw, 'tab-screen')).scrollIntoViewIfNeeded();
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
			expect(await (await exampleBox(page.raw, 'tab-screen')).locator('.t-screen > .t-tabbar-wrap').count()).toBe(1);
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
	it('shows the pill, one action alone, ⋮ that opens the Sheet of actions from below and a long title cut, and says the rule of the halves and where the settings go', async () => {
		const page = await openManual('components/navigation', { ...PHONE, reducedMotion: true });
		try {
			const demo = (id: string) => page.raw.locator(`[data-demo="${id}"]`);
			expect(await demo('header-pill').locator('.t-pagehead--tab > .t-headpill > .t-iconbtn + .t-iconbtn').count()).toBe(2);
			expect(await demo('header-one').locator('.t-pagehead--tab > .t-iconbtn').count()).toBe(1);
			expect(await demo('header-one').locator('.t-headpill').count()).toBe(0);
			const open = demo('header-open');
			await open.scrollIntoViewIfNeeded();
			await open.getByRole('button', { name: 'Más opciones de solicitudes' }).tap();
			const sheet = page.raw.locator('.t-sheet', { hasText: 'Pausar solicitudes' });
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
