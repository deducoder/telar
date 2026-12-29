import { afterAll, describe, expect, it } from 'vitest';
import { BAR, bar, pick, using } from '../../../tests/browser/action-bar';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const TABS = '.t-tabbar-wrap > nav';

/** Holds what moves in the page and gives how much is drawn of the tab bar and of the ActionBar at every 10 ms of it, from its start to its end. */
const both = (page: FixturePage) =>
	page.raw.evaluate(async (TABS) => {
		await new Promise(requestAnimationFrame);
		const moves = document.getAnimations().filter((one) => one.timeline === document.timeline);
		for (const one of moves) one.pause();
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
			await pick(page, 1);
			const coming = await both(page);
			expect(coming.filter(([one, other]) => one > 0 && other > 0)).toEqual([]);
			expect([coming[0][0] > 0.9, coming.at(-1)]).toEqual([true, [0, 1]]);
			expect(await page.raw.getByRole('navigation', { name: 'Principal' }).count()).toBe(0);
			const { top, bottom } = await page.rect(BAR);
			expect([top, bottom]).toEqual([tabs.top, tabs.bottom]);
			await pick(page, 1);
			const going = await both(page);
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
			const [empty, head, tabs] = [await page.rect('.t-empty'), await page.rect('.t-pagehead'), await page.rect('.t-tabbar')];
			expect(empty.top - head.bottom).toBeGreaterThan(100);
			expect(Math.abs(empty.top - head.bottom - (tabs.top - empty.bottom))).toBeLessThan(2);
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
