import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from 'svelte/server';
import { chromium, webkit, type Browser } from 'playwright';
import { behaviorThemes, closeHarness, currentEngine, nativeTouch, openFixture } from '../../../tests/browser/harness';
import PaginationFixture from '../../../tests/browser/fixtures/PaginationFixture.svelte';

let bare: Browser | undefined;
afterAll(async () => {
	await bare?.close();
	await closeHarness();
});

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');
const open = (props: Record<string, string> = {}, touch = false) => openFixture('PaginationFixture', { width: 1100, height: 600, touch, theme: behaviorThemes[0], props });

type Page = Awaited<ReturnType<typeof open>>;

const CLEAR = 'rgba(0, 0, 0, 0)';
const ACCENT = 'color-mix(in srgb, var(--accent) 12%, transparent)';
/** A share of the text color over a base. */
const mark = (share: number, base = 'transparent') => `color-mix(in srgb, var(--text) ${share}%, ${base})`;
/** The color the browser computes for a background written with tokens. */
const paint = (page: Page, value: string) =>
	page.raw.evaluate((value) => {
		const probe = document.createElement('i');
		probe.style.background = value;
		document.querySelector('.telar')!.append(probe);
		const color = getComputedStyle(probe).backgroundColor;
		probe.remove();
		return color;
	}, value);
const background = async (page: Page, selector: string) => (await page.style(selector, ['backgroundColor'])).backgroundColor;
const number = (one: number) => `nav a[aria-label="Página ${one}"]`;

describe('Pagination', () => {
	it('draws each number 44 wide at least and 44 high, the open page in the accent', async () => {
		const page = await open();
		try {
			const numbers = await page.raw.locator('nav a[aria-label]').evaluateAll((all) => all.map((one) => [one.getBoundingClientRect().width, one.getBoundingClientRect().height]));
			expect(numbers).toEqual([1, 2, 3, 4, 5, 12].map(() => [44, 44]));
			const tops = await page.raw.locator('nav a').evaluateAll((all) => new Set(all.map((one) => one.getBoundingClientRect().top)).size);
			expect(tops).toBe(1);
			const accent = await page.raw.evaluate(() => {
				const probe = document.createElement('i');
				probe.style.color = 'var(--accent)';
				document.querySelector('.telar')!.append(probe);
				const { color } = getComputedStyle(probe);
				probe.remove();
				return color;
			});
			expect(await page.style('nav a[aria-current]', ['color', 'fontWeight'])).toEqual({ color: accent, fontWeight: '500' });
			expect((await page.style('nav a[aria-label="Página 3"]', ['color'])).color).not.toBe(accent);
		} finally {
			await page.close();
		}
	}, 60000);

	it('keeps previous and next in their place on every page, so a person can press next again and again', async () => {
		const page = await open({ page: '1' });
		try {
			const steps = () => page.raw.locator('nav a[rel]').evaluateAll((all) => all.map((one) => [one.getBoundingClientRect().left, one.getBoundingClientRect().width]));
			const current = () => page.raw.locator('nav a[aria-current]').textContent();
			const first = await steps();
			const next = await page.rect('nav a[rel="next"]');
			for (let at = 2; at <= 12; at++) {
				await page.raw.mouse.click(next.left + 8, next.top + 22);
				await expect.poll(current).toBe(String(at));
				expect(await steps(), `page ${at}`).toEqual(first);
			}
		} finally {
			await page.close();
		}
	}, 60000);

	it('draws the numbers where they fit and the short form where they do not, at 320 too', async () => {
		const page = await open();
		try {
			const at = (width: number) =>
				page.raw.evaluate((width) => {
					document.getElementById('place')!.style.width = `${width}px`;
					const nav = document.querySelector('nav')!;
					const seen = (one: Element) => one.getClientRects().length > 0;
					const links = [...nav.querySelectorAll('a')].filter(seen);
					const boxes = [...links, ...[...nav.querySelectorAll('span[aria-live]')].filter(seen)].map((one) => one.getBoundingClientRect());
					const count = nav.querySelector('span[aria-live]')!;
					return {
						links: links.map((one) => one.getAttribute('aria-label') ?? one.textContent!.trim()),
						count: seen(count) ? count.textContent : null,
						steps: [links[0], links.at(-1)!].map((one) => Math.round(one.getBoundingClientRect().width)),
						height: nav.getBoundingClientRect().height,
						inside: boxes.every((box) => box.left >= nav.getBoundingClientRect().left && box.right <= nav.getBoundingClientRect().right + 0.5),
						edges: [boxes[0].left - nav.getBoundingClientRect().left, nav.getBoundingClientRect().right - links.at(-1)!.getBoundingClientRect().right].map(Math.round),
						slides: nav.scrollWidth > nav.clientWidth
					};
				}, width);
			for (const width of [900, 600]) expect(await at(width), `${width}`).toMatchObject({ links: ['Anterior', 'Página 1', 'Página 2', 'Página 3', 'Página 4', 'Página 5', 'Página 12', 'Siguiente'], count: null, height: 44, inside: true, slides: false });
			// Nothing but the two ends is a link there: the numbers are not heard either
			for (const width of [599, 358, 288]) expect(await at(width), `${width}`).toEqual({ links: ['Anterior', 'Siguiente'], count: 'Página 4 de 12', steps: [44, 44], height: 44, inside: true, edges: [0, 0], slides: false });
		} finally {
			await page.close();
		}
	}, 60000);

	/** Where each link, gap and count that is drawn is, the lines they take and whether one goes out of the piece. */
	const drawn = (page: Page) =>
		page.raw.evaluate(() => {
			const nav = document.querySelector('nav')!;
			const box = nav.getBoundingClientRect();
			const parts = [...nav.querySelectorAll('.t-pagination-row > *')].filter((one) => one.getClientRects().length);
			const boxes = parts.map((one) => one.getBoundingClientRect());
			return {
				count: parts.some((one) => one.matches('[aria-live]')),
				numbers: parts.filter((one) => one.matches('a[aria-label]')).length,
				lines: new Set(boxes.map((one) => one.top)).size,
				inside: boxes.every((one) => one.left >= box.left - 0.5 && one.right <= box.right + 0.5 && one.bottom <= box.bottom + 0.5) && nav.scrollWidth <= nav.clientWidth
			};
		});

	it('draws one form whole in a place of exactly 600, with numbers of three and four figures', async () => {
		const page = await open({ width: '600', page: '600', pages: '1200' });
		try {
			expect(await drawn(page)).toEqual({ count: false, numbers: 5, lines: 1, inside: true });
		} finally {
			await page.close();
		}
	}, 60000);

	it('goes on in another line, and never out of its place, with long texts or numbers of six figures', async () => {
		for (const props of [{ previous: 'Página anterior', next: 'Página siguiente' }, { page: '600000', pages: '900000' }] as Record<string, string>[]) {
			const page = await open({ width: '600', ...props });
			try {
				expect(await drawn(page), JSON.stringify(props)).toEqual({ count: false, numbers: props.pages ? 5 : 6, lines: 2, inside: true });
			} finally {
				await page.close();
			}
		}
	}, 60000);

	it.each(['12', '1200'])('draws the short form whole in a place that is as wide as what it holds, on the last of %s pages', async (pages) => {
		const page = await open({ inside: '1', page: pages, pages });
		try {
			const found = await page.raw.locator('[data-place]').evaluateAll((all) =>
				all.map((place) => {
					const nav = place.querySelector('nav')!;
					const box = nav.getBoundingClientRect();
					const parts = [...nav.querySelectorAll('a, span[aria-live]')].filter((one) => one.getClientRects().length).map((one) => one.getBoundingClientRect());
					return { place: place.getAttribute('data-place'), width: Math.round(box.width), height: Math.round(box.height), parts: parts.length, inside: parts.every((one) => one.left >= box.left - 0.5 && one.right <= box.right + 0.5) && box.right <= place.getBoundingClientRect().right + 0.5 };
				})
			);
			expect(await page.raw.locator('nav [aria-live]').first().textContent()).toBe(`Página ${pages} de ${pages}`);
			expect(found).toEqual(['flex', 'inline-block', 'fit-content', 'grid', 'table', 'centered'].map((place) => ({ place, width: 280, height: 44, parts: 3, inside: true })));
		} finally {
			await page.close();
		}
	}, 60000);

	it('is as wide as its place beside another piece in a row', async () => {
		const page = await open();
		try {
			await page.raw.evaluate(() => (document.getElementById('place')!.style.display = 'flex'));
			expect((await page.rect('nav')).width).toBe(720);
		} finally {
			await page.close();
		}
	}, 60000);

	it('names previous and next also where only their arrow is seen', async () => {
		const page = await open({ width: '358', page: '1' });
		try {
			await page.raw.getByRole('link', { name: 'Siguiente', exact: true }).click();
			expect(await page.raw.locator('nav [aria-live]').textContent()).toBe('Página 2 de 12');
			await page.raw.getByRole('link', { name: 'Anterior', exact: true }).click();
			expect(await page.raw.locator('nav [aria-live]').textContent()).toBe('Página 1 de 12');
		} finally {
			await page.close();
		}
	}, 60000);

	it('answers a touch on a number with its background only, and nothing travels', async () => {
		const page = await open();
		try {
			const places = () => page.raw.locator('nav a').evaluateAll((all) => all.map((one) => JSON.stringify(one.getBoundingClientRect())));
			const rest = await places();
			for (const [selector, at, pressed, over] of [
				[number(3), CLEAR, mark(12), mark(6)],
				[number(4), ACCENT, mark(12, ACCENT), mark(6, ACCENT)],
				['nav a[rel="next"]', CLEAR, mark(12), mark(6)]
			] as const) {
				expect(await background(page, selector), `${selector} at rest`).toBe(await paint(page, at));
				await page.raw.hover(selector);
				await page.settled();
				expect(await background(page, selector), `${selector} under a pointer`).toBe(await paint(page, over));
				await page.raw.mouse.down();
				// Only its color is on its way
				const moving = await page.raw.evaluate(() => document.getAnimations().map((one) => (one as CSSTransition).transitionProperty));
				expect([...new Set(moving)], selector).toEqual(['background-color']);
				await page.settled();
				expect(await background(page, selector), `${selector} pressed`).toBe(await paint(page, pressed));
				expect(await places(), selector).toEqual(rest);
				await page.raw.mouse.move(1, 1);
				await page.raw.mouse.up();
				await page.settled();
			}
			// A page opened: the open one is marked in its place at once
			await page.raw.click(number(5));
			await page.raw.mouse.move(1, 1);
			await page.settled();
			expect(await page.raw.locator('nav a[aria-current]').textContent()).toBe('5');
			expect(await background(page, number(4))).toBe(CLEAR);
		} finally {
			await page.close();
		}
	}, 60000);

	it('changes the page at once: no mark travels, and nothing in the piece moves or changes its size', async () => {
		const page = await open({ page: '2' });
		try {
			// By a number and by next, in the same window of numbers and into another one
			for (const [selector, at] of [[number(3), '3'], ['nav a[rel="next"]', '4'], ['nav a[rel="next"]', '5'], [number(12), '12']]) {
				await page.raw.evaluate(() => {
					const seen: { open: string; parts: string[]; row: string[]; moving: string[]; others: string[] }[] = [];
					const box = (one: Element) => { const { left, top, width, height } = one.getBoundingClientRect(); return `${one.localName} ${left} ${top} ${width} ${height}`; };
					const look = () => {
						const nav = document.querySelector('nav')!;
						seen.push({
							open: nav.querySelector('a[aria-current]')!.textContent!,
							parts: [nav, ...nav.querySelectorAll('*')].map(box),
							row: [...nav.firstElementChild!.children].filter((one) => one.getClientRects().length).map((one) => box(one).replace(/^\w+ /, '')),
							moving: document.getAnimations().filter((one) => nav.contains((one.effect as KeyframeEffect).target)).map((one) => (one as CSSTransition).transitionProperty ?? (one as CSSAnimation).animationName ?? 'script'),
							others: [...nav.children, ...nav.firstElementChild!.children].filter((one) => !one.matches('.t-pagination-row, a, span[aria-hidden="true"], span[aria-live]')).map((one) => one.outerHTML)
						});
						frame = requestAnimationFrame(look);
					};
					let frame = requestAnimationFrame(look);
					Object.assign(window, { stopLooking: () => { cancelAnimationFrame(frame); return seen; } });
				});
				const before = await page.raw.locator('nav a[aria-current]').textContent();
				await page.raw.click(selector);
				await expect.poll(() => page.raw.locator('nav a[aria-current]').textContent()).toBe(at);
				await page.raw.waitForTimeout(400);
				const seen = await page.raw.evaluate(() => (window as unknown as { stopLooking: () => { open: string; parts: string[]; row: string[]; moving: string[]; others: string[] }[] }).stopLooking());
				const after = seen.filter((one) => one.open === at);
				expect(after.length, at).toBeGreaterThan(5);
				expect(new Set(after.map((one) => one.parts.join('\n'))).size, `${at}: every part stays where it is drawn`).toBe(1);
				// The seven places and the two ends are the same ones as before
				expect(seen.find((one) => one.open === before)!.row, at).toEqual(after[0].row);
				expect([...new Set(seen.flatMap((one) => one.moving))].filter((one) => !['background-color', 'color'].includes(one)), at).toEqual([]);
				expect(seen.flatMap((one) => one.others), at).toEqual([]);
			}
		} finally {
			await page.close();
		}
	}, 60000);

	it('answers a finger with its background while it is down, and keeps none once it is lifted', async () => {
		const page = await open({ page: '2' }, true);
		try {
			await page.raw.tap(number(4));
			await expect.poll(() => page.raw.locator('nav a[aria-current]').textContent()).toBe('4');
			await page.raw.tap(number(3));
			await expect.poll(() => page.raw.locator('nav a[aria-current]').textContent()).toBe('3');
			await page.settled();
			expect(await background(page, number(3)), 'the page that was opened').toBe(await paint(page, ACCENT));
			await page.raw.tap('nav a[rel="next"]');
			await expect.poll(() => page.raw.locator('nav a[aria-current]').textContent()).toBe('4');
			await page.settled();
			expect(await background(page, 'nav a[rel="next"]'), 'next, lifted').toBe(CLEAR);
			// The tap of WebKit in a test presses nothing: its pressed state is looked at on an iPhone
			if (!nativeTouch()) return;
			// A tap is shorter than the change of color, so it is read with no transition, at each frame the number is pressed, with its page kept from opening
			await page.raw.addStyleTag({ content: 'nav a { transition: none !important }' });
			await page.raw.evaluate((selector) => {
				addEventListener('click', (event) => { event.preventDefault(); event.stopPropagation(); }, { capture: true, once: true });
				const one = document.querySelector(selector)!;
				const seen: string[] = [];
				Object.assign(window, { pressed: seen });
				const look = () => { if (one.matches(':active')) seen.push(getComputedStyle(one).backgroundColor); requestAnimationFrame(look); };
				look();
			}, number(5));
			await page.raw.tap(number(5));
			await expect.poll(() => page.raw.evaluate(() => (window as unknown as { pressed: string[] }).pressed.at(-1))).toBe(await paint(page, mark(12)));
			await expect.poll(() => background(page, number(5)), 'a number, lifted').toBe(CLEAR);
			expect(await page.raw.locator('nav a[aria-current]').textContent()).toBe('4');
		} finally {
			await page.close();
		}
	}, 60000);

	it('answers on its arrows in the short form as an icon button, and not where there is no page', async () => {
		const page = await open({ width: '358', page: '1' });
		try {
			for (const [selector, over, pressed, scale] of [
				['nav a[rel="next"]', mark(11), mark(17), 'matrix(0.97, 0, 0, 0.97, 0, 0)'],
				['nav a[rel="prev"]', mark(5), mark(5), 'none']
			] as const) {
				expect(await background(page, selector)).toBe(await paint(page, mark(5)));
				await page.raw.hover(selector);
				await page.settled();
				expect(await background(page, selector), `${selector} under a pointer`).toBe(await paint(page, over));
				await page.raw.mouse.down();
				await page.settled();
				expect(await background(page, selector), `${selector} pressed`).toBe(await paint(page, pressed));
				expect((await page.style(selector, ['transform'])).transform, selector).toBe(scale);
				await page.raw.mouse.move(1, 1);
				await page.raw.mouse.up();
				await page.settled();
			}
		} finally {
			await page.close();
		}
	}, 60000);

	it('does not sink its arrows for who asks for less motion', async () => {
		const page = await openFixture('PaginationFixture', { width: 390, height: 600, reducedMotion: true, theme: behaviorThemes[0], props: { width: '358' } });
		try {
			await page.raw.hover('nav a[rel="next"]');
			await page.raw.mouse.down();
			await page.settled();
			expect((await page.style('nav a[rel="next"]', ['transform'])).transform).toBe('none');
		} finally {
			await page.close();
		}
	}, 60000);

	it('selects no text of a link when it is held and is not dragged', async () => {
		const page = await open();
		try {
			const held = await page.raw.locator('nav a').evaluateAll((all) => all.map((one) => [getComputedStyle(one).getPropertyValue('-webkit-user-select'), getComputedStyle(one).getPropertyValue('-webkit-user-drag')]));
			expect(new Set(held.map(([select]) => select))).toEqual(new Set(['none']));
			expect(new Set(held.map(([, drag]) => drag))).toEqual(new Set(['none']));
		} finally {
			await page.close();
		}
	}, 60000);

	it('shows the ring of the keyboard whole and keeps the focus on the link that was used', async () => {
		const page = await open({ page: '11' });
		try {
			// The ring as this browser computes it: each one rounds its 1.5 to the dots of its screen
			const ring = await page.raw.evaluate(() => {
				const probe = document.createElement('i');
				probe.style.cssText = 'outline:1.5px solid var(--line-strong);outline-offset:2px';
				document.querySelector('.telar')!.append(probe);
				const { outlineStyle, outlineWidth, outlineOffset, outlineColor } = getComputedStyle(probe);
				probe.remove();
				return { outlineStyle, outlineWidth, outlineOffset, outlineColor };
			});
			// WebKit skips links with Tab alone
			const tab = currentEngine() === 'webkit' ? 'Alt+Tab' : 'Tab';
			await page.raw.keyboard.press(tab);
			await page.raw.keyboard.press(tab);
			const focused = () => page.raw.evaluate(() => { const one = document.activeElement!; return one.getAttribute('aria-label') ?? one.textContent!.trim(); });
			expect(await focused()).toBe('Página 1');
			expect(await page.style(number(1), ['outlineStyle', 'outlineWidth', 'outlineOffset', 'outlineColor'])).toEqual(ring);
			// The number that was used is the open page now, and next is still held at the last page, where it leads nowhere
			await page.raw.focus(number(10));
			await page.raw.keyboard.press('Enter');
			await expect.poll(() => page.raw.locator('nav a[aria-current]').textContent()).toBe('10');
			expect(await focused()).toBe('Página 10');
			await page.raw.focus('nav a[rel="next"]');
			await page.raw.keyboard.press('Enter');
			await page.raw.keyboard.press('Enter');
			await expect.poll(() => page.raw.locator('nav a[aria-current]').textContent()).toBe('12');
			await page.settled();
			expect(await focused()).toBe('Siguiente');
			// Tab goes past it
			await page.raw.focus(number(12));
			await page.raw.keyboard.press(tab);
			expect(await focused()).not.toBe('Siguiente');
		} finally {
			await page.close();
		}
	}, 60000);

	it('opens the page of a number with JavaScript off', async () => {
		bare ??= await (currentEngine() === 'webkit' ? webkit : chromium).launch();
		const context = await bare.newContext({ viewport: { width: 1100, height: 600 }, javaScriptEnabled: false });
		const css = read('../../../dist/tokens.css') + read('../../../styles/telar.css');
		const page = await context.newPage();
		await page.route('http://telar.test/**', (route) => {
			const at = new URL(route.request().url()).searchParams.get('pagina') ?? '4';
			const { body } = render(PaginationFixture, { props: { page: at } });
			return route.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body style="margin:0">${body}</body></html>` });
		});
		try {
			await page.goto('http://telar.test/clientes');
			await page.getByRole('link', { name: 'Página 5', exact: true }).click();
			await page.waitForURL('http://telar.test/clientes?pagina=5');
			expect(await page.locator('nav a[aria-current="page"]').textContent()).toBe('5');
			await page.getByRole('link', { name: 'Siguiente', exact: true }).click();
			await page.waitForURL('http://telar.test/clientes?pagina=6');
			expect(await page.locator('nav a[aria-current="page"]').textContent()).toBe('6');
		} finally {
			await context.close();
		}
	}, 60000);
});
