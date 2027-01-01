import { afterAll, describe, expect, it } from 'vitest';
import { BAR, bar, pick, using } from '../../../tests/browser/action-bar';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';
import { bornStill } from '../../../tests/browser/midway';

afterAll(closeHarness);

const TABS = '.t-tabbar-wrap > nav';

/** Picks a row, holds what that moves from its start and gives how much is drawn of the tab bar and of the ActionBar at every 10 ms of it, to its end. */
const both = async (page: FixturePage, row: number) => {
	await page.raw.evaluate(() => {
		const win = window as unknown as { __moves: Promise<Animation[]> };
		win.__moves = new Promise((done) =>
			document.addEventListener(
				'change',
				// In the same turn of the page, before it draws: a slow one draws the next frame with the movement over
				() => setTimeout(() => {
					const moves = document.getAnimations().filter((one) => one.timeline === document.timeline);
					for (const one of moves) one.pause();
					done(moves);
				}),
				{ once: true }
			)
		);
	});
	await pick(page, row);
	return page.raw.evaluate(async (TABS) => {
		const moves = await (window as unknown as { __moves: Promise<Animation[]> }).__moves;
		const drawn = (selector: string) => {
			const { opacity, visibility } = getComputedStyle(document.querySelector(selector)!);
			return visibility === 'visible' ? Number(opacity) : 0;
		};
		const seen: [number, number][] = [];
		for (let at = 0; at <= 600; at += 10) {
			for (const one of moves) one.currentTime = at;
			seen.push([drawn(TABS), drawn('.t-chosenbar')]);
		}
		for (const one of moves) one.finish();
		return seen;
	}, TABS);
};

/** Scrolls what scrolls to its end: the page and the boxes of the list. */
const toEnd = (page: FixturePage) =>
	page.raw.evaluate(async () => {
		for (const one of [document.scrollingElement!, ...document.querySelectorAll('#box,.own')]) one.scrollTop = one.scrollHeight;
		await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
	});

describe('ActionBar in a screen with a tab bar', () => {
	it.each(['tabs', 'shell'])('takes the place of the tab bar and gives it back, and the two are never drawn at once (%s)', (at) =>
		using({ props: { at } }, async (page) => {
			const tabs = await page.rect('.t-tabbar');
			const coming = await both(page, 1);
			expect(coming.filter(([one, other]) => one > 0 && other > 0)).toEqual([]);
			expect([coming[0][0] > 0.9, coming.at(-1)]).toEqual([true, [0, 1]]);
			expect(await page.raw.getByRole('navigation', { name: 'Principal' }).count()).toBe(0);
			const { top, bottom } = await page.rect(BAR);
			expect([top, bottom]).toEqual([tabs.top, tabs.bottom]);
			const going = await both(page, 1);
			expect(going.filter(([one, other]) => one > 0 && other > 0)).toEqual([]);
			expect(going.at(-1)).toEqual([1, 0]);
			expect(await page.raw.getByRole('navigation', { name: 'Principal' }).count()).toBe(1);
		}));

	it('changes one for the other at once with less motion', () =>
		using({ reducedMotion: true, props: { at: 'tabs' } }, async (page) => {
			await pick(page, 1);
			expect(await page.raw.evaluate((TABS) => [TABS, '.t-chosenbar'].map((one) => getComputedStyle(document.querySelector(one)!).visibility), TABS)).toEqual(['hidden', 'visible']);
			await pick(page, 1);
			expect(await page.raw.evaluate((TABS) => [TABS, '.t-chosenbar'].map((one) => getComputedStyle(document.querySelector(one)!).visibility), TABS)).toEqual(['visible', 'hidden']);
		}));

	it('is reached with the keyboard after the list, and the tabs are not', () =>
		using({ props: { at: 'tabs', lines: '1', chosen: '1' } }, async (page) => {
			await page.raw.getByRole('checkbox', { name: 'Elemento 1' }).focus();
			const reached: (string | undefined)[] = [];
			for (let at = 0; at < 4; at++) {
				await page.raw.keyboard.press(page.engine === 'webkit' ? 'Alt+Tab' : 'Tab');
				reached.push(await page.raw.evaluate(() => (document.activeElement?.closest('.t-tabbar') ? 'tab' : document.activeElement?.textContent?.trim())));
			}
			expect(reached.slice(0, 3)).toEqual(['Exportar', 'Archivar', 'Eliminar']);
			expect(reached).not.toContain('tab');
		}));

	it('comes without waiting on a computer, where the shell has no tab bar', () =>
		using({ width: 1280, props: { at: 'shell' } }, async (page) => {
			await pick(page, 1);
			await page.settled();
			expect((await page.style('.t-chosenbar', ['transitionDelay'])).transitionDelay).toMatch(/^0s(, 0s)*$/);
		}));

	it('is over the fade under the bars, which stays', () =>
		using({ props: { at: 'tabs', chosen: '1' } }, async (page) => {
			await page.scrollTo(200);
			expect(await page.raw.evaluate(() => Number(getComputedStyle(document.querySelector('.t-tabbar-wrap')!, '::after').opacity))).toBe(1);
			const [under, over] = await page.raw.evaluate(() => ['.t-tabbar-wrap', '.t-chosenbar'].map((one) => Number(getComputedStyle(document.querySelector(one)!).zIndex)));
			expect(over).toBeGreaterThan(under);
		}));

	it('hangs a fade of its own in a tab screen without tabs, only while it is open', () =>
		using({ props: { at: 'bare' } }, async (page) => {
			const fade = () => page.raw.evaluate(() => getComputedStyle(document.querySelector('.t-chosenbar')!, '::after').content !== 'none');
			expect(await fade()).toBe(false);
			await pick(page, 1);
			expect(await fade()).toBe(true);
		}));

	it.each(['tabs', 'bare', 'shell'])('goes under a summary bar, 16 from it (%s)', async (at) => {
		for (const width of at === 'shell' ? [390, 1280] : [390])
			await using({ width, props: { at, summary: 'yes', chosen: '1' } }, async (page) => {
				expect((await page.rect(BAR)).top - (await page.rect('.t-sumbar')).bottom).toBeCloseTo(16, 0);
			});
	});

	it('ends the room of a menu of the list, which opens over its button instead of under the bar', () =>
		using({ props: { menu: 'yes', chosen: '1' } }, async (page) => {
			await page.raw.getByRole('button', { name: 'Opciones' }).click();
			await page.settled();
			expect((await page.rect('#menu [role="menu"]')).bottom).toBeLessThan((await page.rect('#menu button')).top);
		}));

	it('leaves an empty list in the middle of its screen', () =>
		using({ props: { at: 'tabs', lines: '1', chosen: '1', names: 'Eliminar' } }, async (page) => {
			await bar(page).getByRole('button', { name: 'Eliminar' }).click();
			await page.settled();
			const [empty, head, tabs] = [await page.rect('.t-empty'), await page.rect('.t-appbar'), await page.rect('.t-tabbar')];
			expect(empty.top - head.bottom).toBeGreaterThan(100);
			expect(Math.abs(empty.top - head.bottom - (tabs.top - empty.bottom))).toBeLessThan(2);
		}));
});

/** The middle of the bar and the one of the list, in px. */
const middles = (page: FixturePage) =>
	page.raw.evaluate(() => ['.t-chosenbar-body', '#list'].map((one) => document.querySelector(one)!.getBoundingClientRect()).map(({ left, right }) => (left + right) / 2));
const fold = (page: FixturePage, name: string) => page.raw.getByRole('button', { name, exact: true }).click();

describe('ActionBar next to a side navigation', () => {
	it.each(['shell', 'desk'])('is in the middle of the list, and goes with it when the navigation folds and opens (%s)', (at) =>
		using({ width: 1280, props: { at, chosen: '1' } }, async (page) => {
			await page.settled();
			const open = await middles(page);
			expect(open[0]).toBeCloseTo(open[1], 0);
			expect(open[0]).toBeGreaterThan(740);
			for (const name of ['Plegar', 'Abrir']) {
				await fold(page, name);
				await page.settled();
				const now = await middles(page);
				expect(now[0], name).toBeCloseTo(now[1], 0);
				expect(now[0], name).toBeCloseTo(open[0] - (name === 'Plegar' ? 88 : 0), 0);
			}
		}));

	it.each([['Plegar', 1280], ['Abrir', 1024]])('leaves from where it was and takes the time of the navigation (%s)', (name, width) =>
		using({ width, props: { at: 'shell', chosen: '1' } }, async (page) => {
			await page.settled();
			const [before] = await middles(page);
			await bornStill(page.raw, '.t-chosenbar');
			const seen = await page.raw.evaluate(async (name) => {
				const middle = () => {
					const { left, right } = document.querySelector('.t-chosenbar-body')!.getBoundingClientRect();
					return (left + right) / 2;
				};
				document.querySelector<HTMLElement>(`[aria-label="${name}"]`)!.click();
				// The navigation has started to fold and has not drawn it
				await new Promise((done) => setTimeout(done));
				const [nav] = document.querySelector('.t-sidenav')!.getAnimations();
				const bar = document.querySelector('.t-chosenbar')!;
				for (let at = 0; at < 20 && !bar.getAnimations().length; at++) await new Promise(requestAnimationFrame);
				const [move] = bar.getAnimations();
				move.currentTime = 0;
				const times = [move, nav].map((one) => one.effect!.getComputedTiming()).map(({ duration, easing }) => [duration, easing]);
				return { start: middle(), times };
			}, name);
			expect(seen.start).toBeCloseTo(before, 0);
			expect(seen.times[0]).toEqual(seen.times[1]);
		}));

	it('turns back from where it is when the navigation opens again halfway', () =>
		using({ width: 1280, props: { at: 'shell', chosen: '1' } }, async (page) => {
			await page.settled();
			await bornStill(page.raw, '.t-chosenbar');
			const [half, turned] = await page.raw.evaluate(async () => {
				const bar = document.querySelector('.t-chosenbar')!;
				const left = () => document.querySelector('.t-chosenbar-body')!.getBoundingClientRect().left;
				const next = () => new Promise(requestAnimationFrame);
				const click = (name: string) => document.querySelector<HTMLElement>(`[aria-label="${name}"]`)!.click();
				click('Plegar');
				while (!bar.getAnimations().length) await next();
				const [first] = bar.getAnimations();
				first.currentTime = 60;
				const half = left();
				click('Abrir');
				while (bar.getAnimations().includes(first) || !bar.getAnimations().length) await next();
				const [second] = bar.getAnimations();
				second.currentTime = 0;
				return [half, left()];
			});
			expect(turned).toBeCloseTo(half, 0);
		}));

	it('goes at once with less motion, and with the window', () =>
		using({ width: 1280, reducedMotion: true, props: { at: 'shell', chosen: '1' } }, async (page) => {
			await fold(page, 'Plegar');
			await expect.poll(async () => Math.abs((await middles(page)).reduce((one, other) => one - other))).toBeLessThan(1);
			expect(await page.raw.evaluate(() => document.querySelector('.t-chosenbar')!.getAnimations().length)).toBe(0);
			await page.raw.setViewportSize({ width: 1500, height: 844 });
			await expect.poll(async () => Math.abs((await middles(page)).reduce((one, other) => one - other))).toBeLessThan(1);
		}));

	it('goes with the list when something opens at its side', () =>
		using({ width: 1280, props: { at: 'shell', chosen: '1' } }, async (page) => {
			await page.settled();
			const [before] = await middles(page);
			await page.raw.evaluate(() => document.querySelector('.t-app')!.insertAdjacentHTML('beforeend', '<div style="flex:none;width:360px"></div>'));
			await expect.poll(async () => Math.round((await middles(page))[0] - before)).toBe(-192);
			const [bar, list] = await middles(page);
			expect(bar).toBeCloseTo(list, 0);
		}));

	it('is already in its place when it comes after the navigation folded', () =>
		using({ width: 1280, props: { at: 'shell' } }, async (page) => {
			await fold(page, 'Plegar');
			await page.settled();
			await pick(page, 1);
			expect(await page.raw.evaluate(() => document.querySelector('.t-chosenbar')!.getAnimations().filter((one) => !('transitionProperty' in one)).length)).toBe(0);
			const [bar, list] = await middles(page);
			expect(bar).toBeCloseTo(list, 0);
		}));

	it('is in the middle of the window on a phone', () =>
		using({ props: { at: 'shell', chosen: '1' } }, async (page) => {
			await page.settled();
			expect((await middles(page))[0]).toBeCloseTo(195, 0);
		}));
});

describe('the last row of the list under ActionBar', () => {
	it.each([
		['page', 390],
		['scroller', 390],
		['scroller', 1280],
		['tabs', 390],
		['bare', 390],
		['shell', 390],
		['shell', 1280],
		['desk', 1280]
	])('stops 24 above it: %s, %i wide', (at, width) =>
		using({ width, props: { at } }, async (page) => {
			await pick(page, 1);
			await page.settled();
			await toEnd(page);
			// From the bar whole, the size it comes back to: at the end of the page it is small
			const room = (await page.rect('.t-chosenbar')).top - (await page.rect('#list > :last-child')).bottom;
			// The page and the box had 16 of their own under the list
			expect(room).toBeCloseTo(at === 'page' || at === 'scroller' ? 40 : 24, 0);
			await pick(page, 1);
			await page.settled();
			expect(await page.raw.evaluate(() => [document.querySelector<HTMLElement>('.telar')!.style.cssText, document.querySelector<HTMLElement>('#box')?.style.paddingBottom ?? '16px'])).toEqual(['', '16px']);
		}));

	it('stops above it too when the colors of Telar are on the root of the page', () =>
		using({}, async (page) => {
			await page.raw.evaluate(() => document.documentElement.classList.add('telar'));
			await pick(page, 1);
			await page.settled();
			await toEnd(page);
			expect((await page.rect('.t-chosenbar')).top - (await page.rect('#list > :last-child')).bottom).toBeGreaterThanOrEqual(24);
		}));

	it.each(['page', 'scroller', 'tabs', 'bare'])('stops over it when the keyboard reaches it (%s)', (at) =>
		using({ props: { at, chosen: '1' } }, async (page) => {
			await page.raw.getByRole('checkbox', { name: 'Elemento 20' }).focus();
			for (let row = 21; row <= 26; row++) {
				await page.raw.keyboard.press(page.engine === 'webkit' ? 'Alt+Tab' : 'Tab');
				const box = await page.raw.evaluate(() => document.activeElement!.closest('.t-row')!.getBoundingClientRect().bottom);
				expect(box, `row ${row}`).toBeLessThanOrEqual((await page.rect(BAR)).top);
			}
		}));
});
