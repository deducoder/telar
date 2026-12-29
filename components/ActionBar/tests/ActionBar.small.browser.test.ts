import { afterAll, describe, expect, it } from 'vitest';
import { BAR, acts, bar, using } from '../../../tests/browser/action-bar';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const height = async (page: FixturePage) => (await page.rect(BAR)).height;
const small = (page: FixturePage) => expect.poll(() => height(page)).toBe(52);
const full = (page: FixturePage) => expect.poll(() => height(page)).toBe(64);
const settle = (page: FixturePage) => page.raw.evaluate(() => document.getAnimations().filter((one) => one.timeline === document.timeline).forEach((one) => one.finish()));
/** Lets two frames go by, in which the page tells it was scrolled. */
const frames = (page: FixturePage) => page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

describe('ActionBar while the page is scrolled', () => {
	it.each([
		[390, 'Exportar,Archivar,Eliminar'],
		[320, 'Exportar,Archivar,Eliminar'],
		[320, 'Descargar todo,Mover,Eliminar'],
		[320, 'Exportar,Archivar,Duplicar,Eliminar'],
		[1280, 'Exportar']
	])('gets smaller going down, with every action and its whole name, and comes back going up: %i wide, %s', (width, names) =>
		using({ width, props: { names, chosen: '1' } }, async (page) => {
			const before = await page.rect(BAR);
			await page.scrollTo(300);
			await small(page);
			await settle(page);
			const [after, drawn] = [await page.rect(BAR), await acts(page)];
			expect(after.bottom).toBe(before.bottom);
			expect(after.width).toBeLessThanOrEqual(before.width);
			expect(after.left + after.right).toBeCloseTo(before.left + before.right, 0);
			expect(drawn).toHaveLength(Math.min(names.split(',').length, 3));
			for (const one of drawn) expect(one, one.name).toMatchObject({ whole: true, icon: false, height: 44 });
			// What is drawn of its surface is as wide as the box its actions are in
			const cut = await page.raw.evaluate(() => {
				const shape = document.querySelector('.t-chosenbar-shape')!;
				const [top, side] = getComputedStyle(shape, '::before').clipPath.match(/[\d.]+(?=px)/g)!.map(Number);
				const { left, top: over } = shape.getBoundingClientRect();
				return [left + side, over + top];
			});
			expect(cut[0]).toBeCloseTo(after.left, 0);
			expect(cut[1]).toBeCloseTo(after.top, 0);
			await page.scrollTo(250);
			await full(page);
			await settle(page);
			expect((await acts(page)).every(({ icon, whole }) => icon && whole)).toBe(true);
			expect(await page.rect(BAR)).toEqual(before);
		}));

	it('leaves 28 px for each name, and is no wider than that', () =>
		using({ props: { names: 'Exportar,Archivar', chosen: '1' } }, async (page) => {
			await page.scrollTo(300);
			await small(page);
			const widest = await page.raw.evaluate(() => Math.max(...[...document.querySelectorAll('.t-chosenbar-name')].map((one) => one.scrollWidth)));
			expect((await page.rect(BAR)).width).toBeCloseTo(2 * (widest + 28) + 10, 0);
		}));

	it('takes its actions from one size to the other without a jump, and its icons go first', () =>
		using({ props: { chosen: '1' } }, async (page) => {
			const seen = await page.raw.evaluate(async () => {
				const names = () => [...document.querySelectorAll('.t-chosenbar-name')].map((one) => one.getBoundingClientRect()).map(({ left, top }) => [left, top]);
				const before = names();
				scrollTo(0, 300);
				while (document.querySelector('.t-chosenbar-body')!.clientHeight !== 52) await new Promise(requestAnimationFrame);
				const moves = document.querySelector('.t-chosenbar')!.getAnimations({ subtree: true });
				const at = (time: number) => {
					for (const one of moves) {
						one.pause();
						one.currentTime = time;
					}
				};
				at(0);
				const start = names();
				at(150);
				const icon = getComputedStyle(document.querySelector('.t-chosenbar .t-ico')!).opacity;
				const middle = names();
				// The movement has started: what held each action until then is gone
				await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
				at(400);
				return { before, start, icon, middle, end: names() };
			});
			seen.start.flat().forEach((at, one) => expect(at).toBeCloseTo(seen.before.flat()[one], 0));
			expect(seen.icon).toBe('0');
			expect(seen.end[0][0]).toBeGreaterThan(seen.before[0][0] + 5);
			expect(seen.middle[0][0]).toBeGreaterThan(seen.before[0][0]);
			expect(seen.middle[0][0]).toBeLessThan(seen.end[0][0]);
		}));

	it.each([['smaller', 0, 300, 52], ['whole', 300, 250, 64]])('never draws an icon over its edge on its way to be %s', (_, from, to, tall) =>
		using({ props: { chosen: '1' } }, async (page) => {
			await page.scrollTo(from);
			await (from ? small : full)(page);
			await settle(page);
			const out = await page.raw.evaluate(async ([to, tall]) => {
				scrollTo(0, to);
				while (document.querySelector('.t-chosenbar-body')!.clientHeight !== tall) await new Promise(requestAnimationFrame);
				const moves = document.querySelector('.t-chosenbar')!.getAnimations({ subtree: true });
				const shape = document.querySelector('.t-chosenbar-shape')!;
				const over: { time: number; opacity: number; by: number }[] = [];
				let seen = 0;
				for (let time = 0; time < 400; time += 8) {
					for (const one of moves) {
						one.pause();
						one.currentTime = Math.min(time, Number(one.effect!.getComputedTiming().endTime));
					}
					const top = shape.getBoundingClientRect().top + Number(/[\d.]+(?=px)/.exec(getComputedStyle(shape, '::before').clipPath)![0]);
					for (const icon of document.querySelectorAll('.t-chosenbar-face>.t-ico')) {
						const opacity = Number(getComputedStyle(icon).opacity);
						// What is drawn of an icon starts 3 px under the top of its box
						const by = top - icon.getBoundingClientRect().top - 3;
						if (opacity > 0) seen++;
						if (opacity > 0.1 && by > 0) over.push({ time, opacity, by });
					}
				}
				return { over, seen };
			}, [to, tall]);
			expect(out.seen).toBeGreaterThan(0);
			expect(out.over).toEqual([]);
		}));

	it.each([['smaller', 0, 300, 52], ['whole', 300, 250, 64]])('has its names where they were in a frame that is drawn before they start to move, on its way to be %s', (_, from, to, tall) =>
		using({ props: { chosen: '1' } }, async (page) => {
			await page.scrollTo(from);
			await (from ? small : full)(page);
			await settle(page);
			// Safari may draw one frame before it starts an animation: here it has none
			const [before, first] = await page.raw.evaluate(async ([to, tall]) => {
				const names = () => [...document.querySelectorAll('.t-chosenbar-name')].map((one) => one.getBoundingClientRect()).map(({ left, top }) => [Math.round(left), Math.round(top)]);
				const before = names();
				const animate = Element.prototype.animate;
				let first: number[][] = [];
				Element.prototype.animate = function (...given) {
					const move = animate.apply(this, given);
					const now = move.currentTime;
					queueMicrotask(() => {
						if (first.length) return;
						const faces = [...document.querySelectorAll('.t-chosenbar-face')].flatMap((face) => face.getAnimations());
						const effects = faces.map((one) => one.effect);
						for (const one of faces) one.effect = null;
						first = names();
						faces.forEach((one, at) => ((one.effect = effects[at]), (one.currentTime = now)));
					});
					return move;
				};
				scrollTo(0, to);
				while (document.querySelector('.t-chosenbar-body')!.clientHeight !== tall) await new Promise(requestAnimationFrame);
				await new Promise(requestAnimationFrame);
				return [before, first];
			}, [to, tall]);
			expect(first).toEqual(before);
			// And nothing of it is left when they arrive
			await settle(page);
			await expect.poll(() => page.raw.locator('.t-chosenbar-face').evaluateAll((all) => all.map((one) => (one as HTMLElement).style.transform).join(''))).toBe('');
		}));

	it('changes its size at once for a person who asked for less motion', () =>
		using({ reducedMotion: true, props: { chosen: '1' } }, async (page) => {
			const moves = () => page.raw.evaluate(() => document.querySelector('.t-chosenbar')!.getAnimations({ subtree: true }).length);
			await page.scrollTo(300);
			await small(page);
			expect(await moves()).toBe(0);
			await page.scrollTo(100);
			await full(page);
			expect(await moves()).toBe(0);
		}));

	it('stays as it is with a movement of the finger of 12 px or less, and is whole at the start of the page', () =>
		using({ props: { chosen: '1' } }, async (page) => {
			await page.scrollTo(12);
			await frames(page);
			expect(await height(page)).toBe(64);
			await page.scrollTo(300);
			await small(page);
			await page.scrollTo(290);
			await frames(page);
			expect(await height(page)).toBe(52);
			await page.scrollTo(0);
			await full(page);
		}));

	it('does not take the bounce at the ends of an iPhone for a change of way', () =>
		using({ props: { chosen: '1' } }, async (page) => {
			/** Tells a scroll at `y`, which past the ends is what Safari does while the page bounces. */
			const bounce = async (y: number) => {
				await page.raw.evaluate((y) => {
					const max = document.documentElement.scrollHeight - innerHeight;
					Object.defineProperty(window, 'scrollY', { configurable: true, get: () => (y < 0 ? y : max + y) });
					window.dispatchEvent(new Event('scroll'));
					document.dispatchEvent(new Event('scroll'));
				}, y);
				await frames(page);
			};
			// `scrollY` is a property of the window itself, so it is kept to put it back
			await page.raw.evaluate(() => ((window as any).__scrollY = Object.getOwnPropertyDescriptor(window, 'scrollY')));
			await bounce(-60);
			await bounce(-20);
			expect(await height(page)).toBe(64);
			await bounce(-1);
			expect(await height(page)).toBe(64);
			await page.raw.evaluate(() => Object.defineProperty(window, 'scrollY', (window as any).__scrollY));
			await page.scrollTo(await page.raw.evaluate(() => document.documentElement.scrollHeight - innerHeight));
			await small(page);
			for (const y of [60, 30, 10]) {
				await bounce(y);
				expect(await height(page)).toBe(52);
			}
		}));

	it('stays whole in a page that does not scroll', () =>
		using({ props: { chosen: '1', lines: '3' } }, async (page) => {
			await page.raw.evaluate(() => {
				window.scrollTo(0, 300);
				window.dispatchEvent(new Event('scroll'));
			});
			await frames(page);
			expect(await height(page)).toBe(64);
		}));

	it('hears what scrolls under it when it is not the page', () =>
		using({ props: { at: 'scroller', chosen: '1' } }, async (page) => {
			const go = (y: number) => page.raw.evaluate((y) => document.querySelector('#box')!.scrollTo(0, y), y);
			await go(300);
			await small(page);
			await go(200);
			await full(page);
		}));

	it.each([390, 1280])('hears the page or the list of an AppShell, whichever scrolls in a window of %i', (width) =>
		using({ width, props: { at: 'shell', chosen: '1' } }, async (page) => {
			const go = (y: number) => page.raw.evaluate(([y, wide]) => (wide ? document.querySelector('.own')! : window).scrollTo(0, y), [y, Number(width > 1000)]);
			await go(300);
			await small(page);
			await go(200);
			await full(page);
		}));

	it('does not change with the page around a box that scrolls', () =>
		using({ props: { at: 'scroller', chosen: '1' } }, async (page) => {
			await page.raw.evaluate(() => (document.body.style.minHeight = '4000px'));
			await page.scrollTo(400);
			await frames(page);
			expect(await height(page)).toBe(64);
		}));

	it('comes whole each time, wherever the page is, and without going from one size to the other', () =>
		using({ props: { chosen: '1' } }, async (page) => {
			await page.scrollTo(300);
			await small(page);
			// Out of the window: they are pressed from the script, so the page is not scrolled to them
			await page.raw.evaluate(() => document.querySelector<HTMLElement>('input[value="1"]')!.click());
			await expect.poll(() => bar(page).count()).toBe(0);
			await page.raw.evaluate(() => document.querySelector<HTMLElement>('input[value="1"]')!.click());
			expect(await height(page)).toBe(64);
			expect(await page.raw.evaluate(() => document.querySelector('.t-chosenbar')!.getAnimations({ subtree: true }).filter((one) => one.playState === 'running' && (one as CSSTransition).transitionProperty === 'clip-path').length)).toBe(0);
		}));

	it('opens its menu 8 over it when it is small, and keeps its size while the menu is open', () =>
		using({ props: { names: 'Exportar,Archivar,Duplicar,Eliminar', chosen: '1' } }, async (page) => {
			await page.scrollTo(400);
			await small(page);
			await settle(page);
			await bar(page).getByRole('button', { name: 'Más' }).click();
			await page.settled();
			const [menu, under] = [await page.rect('.t-chosenbar [role="menu"]'), await page.rect(BAR)];
			expect(under.height).toBe(52);
			expect(under.top - menu.bottom).toBeCloseTo(8, 0);
			expect(under.right - menu.right).toBeCloseTo(0, 0);
			// The product scrolls the page: a person who does it closes the menu
			await page.raw.evaluate(() => window.scrollBy(0, -100));
			await frames(page);
			expect(await page.raw.getByRole('menu', { name: 'Más' }).count()).toBe(1);
			expect(await height(page)).toBe(52);
			await page.raw.keyboard.press('Escape');
			await page.settled();
			await page.scrollTo(200);
			await full(page);
		}));

	it('keeps its size and the focus while an action asks with a Dialog, and gives the focus back to what is left', () =>
		using({ props: { ask: 'yes' } }, async (page) => {
			await page.raw.getByRole('checkbox', { name: 'Elemento 20', exact: true }).focus();
			await page.raw.keyboard.press('Space');
			await page.settled();
			const y = await page.raw.evaluate(() => scrollY);
			await page.scrollTo(y + 60);
			await small(page);
			const remove = bar(page).getByRole('button', { name: 'Eliminar' });
			await remove.click();
			await page.raw.getByRole('button', { name: 'Conservar' }).waitFor();
			await page.settled();
			await frames(page);
			expect(await height(page)).toBe(52);
			await page.raw.getByRole('button', { name: 'Conservar' }).click();
			await expect.poll(() => remove.evaluate((one) => one === document.activeElement)).toBe(true);
			await page.settled();
			await frames(page);
			expect(await height(page)).toBe(52);
			await remove.click();
			await page.raw.getByRole('button', { name: 'Sí, eliminar' }).click();
			await expect.poll(() => page.raw.evaluate(() => document.activeElement?.getAttribute('aria-label'))).toBe('Elemento 21');
		}));

	it('keeps the focus where it is when it gets smaller', () =>
		using({ props: { chosen: '1' } }, async (page) => {
			await bar(page).getByRole('button', { name: 'Archivar' }).focus();
			await page.scrollTo(300);
			await small(page);
			expect(await page.raw.evaluate(() => document.activeElement!.textContent!.trim())).toBe('Archivar');
		}));
});
