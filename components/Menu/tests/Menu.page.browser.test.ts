import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';
import { PANEL, drag, frames, isOpen, middle, open, pace, put, scrolled, wheel } from '../../../tests/browser/scrolls';

afterAll(closeHarness);

const opener = 'button[aria-label="More"]';
const MENU = `${PANEL}>.t-menu`;
const one = { opener, panel: PANEL, holder: null };

/** What a menu of so many options measures, whole. */
const tall = (count: number) => count * 44 + 18;
const PORTRAIT = { width: 390, height: 664, count: 8, top: 310 };
const LANDSCAPE = { width: 844, height: 390, count: 4, top: 200 };
type Case = typeof PORTRAIT;
/** How far the page goes up for the menu to be whole, with 16 under it. */
const needed = ({ height, count, top }: Case) => top + 44 + 8 + tall(count) + 16 - height;

/** A menu on a page, in no box, with its button (44 tall) at `top`. `alter` changes the page first. */
async function start({ width, height, count, top }: Case, alter = '', options: OpenOptions = {}): Promise<FixturePage> {
	const page = await openFixture('MenuBoxFixture', { width, height, props: { css: 'overflow:visible', side: 'right', count: String(count), before: String(top - 200) }, ...options });
	await page.raw.waitForSelector(opener);
	if (alter) await page.raw.evaluate((alter) => new Function(alter)(), alter);
	await frames(page);
	return page;
}
/** A bar 56 tall that sticks at the top, `at` px down the page and over what is there. */
const bar = (at: number) => `
	const [app, bar, lead] = [document.querySelector('.telar'), document.createElement('div'), document.createElement('div')];
	bar.style.cssText = 'position:sticky;top:0;height:56px;margin-bottom:-56px;z-index:9;background:gray';
	lead.style.height = '${at}px';
	app.firstElementChild.style.height = '${200 - at}px';
	app.prepend(lead, bar)`;
/** Two bars 56 tall that stick at the top, the second one under the first. */
const STACKED = `for (const top of [56, 0]) {
	const bar = document.createElement('div');
	bar.className = 'bar';
	bar.style.cssText = 'position:sticky;top:' + top + 'px;height:56px;margin-bottom:-56px;z-index:9;background:gray';
	document.querySelector('.telar').prepend(bar);
}`;
/** Leaves `after` px of page under the zone of the button. */
const short = (after: number) => `document.querySelector('.telar').style.minHeight='0';const zone=document.querySelector('#zone');zone.style.height='auto';zone.nextElementSibling.style.height='${after}px'`;

/** The page is where it goes and does not move from there. */
async function rests(page: FixturePage, at: number): Promise<void> {
	await expect.poll(() => scrolled(page, null), { timeout: 5000 }).toBe(at);
	await page.settled();
	await frames(page);
	expect(await scrolled(page, null)).toBe(at);
}
const press = (page: FixturePage) => page.raw.evaluate((opener) => document.querySelector<HTMLElement>(opener)!.click(), opener);
const opens = (page: FixturePage, which: string) => page.raw.evaluate((which) => (window as unknown as { __which: (value: string) => void }).__which(which), which);
/** For how many frames the page has to be still before an open menu measures its room again, as the piece says it. */
const LOOKS = Number(/^const QUIET = (\d+);$/m.exec(readFileSync(new URL('../../shared/anchored.svelte.ts', import.meta.url), 'utf8'))![1]);
/** The page has nothing left to do and the menu, which looks at it once a frame, has looked at it still as many times as it needs. */
async function looked(page: FixturePage): Promise<void> {
	await page.quiet();
	// fixed wait: the time itself is what is checked, what the menu does once its own count of still frames is over, and not before
	await page.raw.evaluate((looks) => new Promise<void>((done) => requestAnimationFrame(function next() { if (looks--) requestAnimationFrame(next); else done(); })), LOOKS);
	await page.quiet();
}
const seen = async (page: FixturePage) => {
	const [button, menu] = [await page.rect(opener), await page.rect(MENU)];
	return { button, menu, tall: await page.raw.$eval(MENU, (one) => one.classList.contains('is-tall')) };
};
/** Which part of its last option in sight a menu that scrolls shows: 0.5 is up to its middle. */
const shows = (page: FixturePage) =>
	page.raw.$eval(MENU, (menu) => {
		const end = menu.getBoundingClientRect().bottom;
		const last = [...menu.querySelectorAll('[role="menuitem"]')].map((one) => one.getBoundingClientRect()).find((one) => one.bottom > end)!;
		return (end - last.top) / last.height;
	});

describe('a menu on a page that fits neither under nor over its button', () => {
	it.each([
		{ name: 'a phone, with its button at half of it', at: PORTRAIT },
		{ name: 'a phone held sideways', at: LANDSCAPE }
	])('takes the page up only as far as it needs to be whole with its button, and stays open: $name', async ({ at }) => {
		const page = await start(at);
		try {
			await open(page, one);
			await rests(page, needed(at));
			const { button, menu, tall } = await seen(page);
			expect([button.top, menu.top - button.bottom, menu.bottom, tall]).toEqual([at.top - needed(at), 8, at.height - 16, false]);
			expect([await isOpen(page), await page.raw.evaluate(() => document.activeElement!.textContent!.trim())]).toEqual([true, 'Rename']);
		} finally {
			await page.close();
		}
	});

	it('takes the page as far with its button still small from the press', async () => {
		const page = await start(PORTRAIT);
		try {
			await page.raw.$eval(opener, (one) => ((one as HTMLElement).style.cssText += ';transition:none;scale:.96'));
			await open(page, one);
			await rests(page, needed(PORTRAIT));
		} finally {
			await page.close();
		}
	});

	it('does the same when the product opens it', async () => {
		const page = await start(PORTRAIT);
		try {
			await page.raw.evaluate(() => (window as unknown as { __open: (value: boolean) => void }).__open(true));
			await rests(page, needed(PORTRAIT));
			expect(await isOpen(page)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it.each([
		{ reducedMotion: false, name: 'little by little' },
		{ reducedMotion: true, name: 'at once with less motion' }
	])('goes $name', async ({ reducedMotion }) => {
		const page = await start(PORTRAIT, '', { reducedMotion });
		try {
			await pace(page, 100);
			await page.raw.evaluate(() => {
				const seen = new Set<number>();
				Object.assign(window, { __tops: seen });
				requestAnimationFrame(function look() {
					seen.add(scrollY);
					requestAnimationFrame(look);
				});
			});
			await open(page, one);
			await rests(page, needed(PORTRAIT));
			const between = await page.raw.evaluate(() => [...(window as unknown as { __tops: Set<number> }).__tops].length - 2);
			if (reducedMotion) expect(between).toBe(0);
			else expect(between).toBeGreaterThan(0);
		} finally {
			await page.close();
		}
	});

	it('goes little by little also when its first option, which takes the focus, starts out of the window', async () => {
		const at = { ...LANDSCAPE, count: 8, top: 340 };
		const page = await start(at);
		try {
			await page.raw.evaluate(() => {
				const focus = HTMLElement.prototype.focus;
				Object.assign(window, { __moved: [] });
				HTMLElement.prototype.focus = function (options) {
					const from = scrollY;
					focus.call(this, options);
					(window as unknown as { __moved: number[] }).__moved.push(scrollY - from);
				};
			});
			await open(page, one);
			await rests(page, at.top - 8);
			expect(await page.raw.evaluate(() => (window as unknown as { __moved: number[] }).__moved)).toEqual([0]);
		} finally {
			await page.close();
		}
	});

	it.each(['overflow-x:hidden', 'overflow:hidden', 'overflow:auto'])('does the same in an app whose wrapper grows with it and scrolls nothing: %s', async (css) => {
		const page = await start(PORTRAIT, `document.querySelector('.telar').style.cssText += ';${css}'`);
		try {
			await open(page, one);
			await rests(page, needed(PORTRAIT));
			const { button, menu, tall } = await seen(page);
			expect([menu.top - button.bottom, menu.bottom, tall, await isOpen(page)]).toEqual([8, 664 - 16, false, true]);
		} finally {
			await page.close();
		}
	});

	it.each([
		{ name: 'the page goes on after it', after: 1200 },
		{ name: 'the page ends with it', after: 0 }
	])('is reached whole at the end of a wrapper that clips it, where $name', async ({ after }) => {
		const page = await start(PORTRAIT, `${short(20)}; const app = document.querySelector('.telar'); app.style.overflowX = 'hidden'; app.insertAdjacentHTML('afterend', '<div style="height:${after}px"></div>')`);
		try {
			await open(page, one);
			await looked(page);
			const { button, menu, tall } = await seen(page);
			expect(menu.top).toBeGreaterThanOrEqual(0);
			expect(menu.bottom).toBeLessThanOrEqual(664);
			expect(button.top).toBeGreaterThanOrEqual(0);
			if (tall) await wheel(page, 3000, await middle(page, MENU));
			await looked(page);
			const last = await page.raw.evaluate(() => (({ top, bottom }) => ({ top, bottom }))([...document.querySelectorAll('[role="menuitem"]')].at(-1)!.getBoundingClientRect()));
			expect(last.bottom).toBeLessThanOrEqual((await page.rect(MENU)).bottom + 1);
		} finally {
			await page.close();
		}
	});

	it.each([
		{ name: 'the top of the window', alter: '', top: 8 },
		{ name: 'a bar that is there', alter: bar(0), top: 64 },
		{ name: 'a bar that gets there with the page', alter: bar(100), top: 64 }
	])('leaves its button 8 under $name, and scrolls inside from there', async ({ alter, top }) => {
		const at = { ...LANDSCAPE, count: 8 };
		const page = await start(at, alter);
		try {
			await open(page, one);
			await rests(page, at.top - top);
			const { button, menu, tall } = await seen(page);
			expect([button.top, menu.top - button.bottom, tall]).toEqual([top, 8, true]);
			expect(menu.bottom).toBeLessThanOrEqual(at.height - 16);
			expect(menu.bottom).toBeGreaterThan(at.height - 16 - 44);
			expect(await shows(page)).toBeCloseTo(0.5, 1);
			// All of it is reached, and the page stays
			await wheel(page, 3000, await middle(page, MENU));
			await expect.poll(() => page.raw.$eval(MENU, (one) => one.scrollHeight - one.clientHeight - one.scrollTop)).toBeLessThan(1);
			expect([await isOpen(page), await scrolled(page, null)]).toEqual([true, at.top - top]);
		} finally {
			await page.close();
		}
	});

	it.each([
		{ name: 'a bar at the bottom, as t-actionbar', css: 'left:0;right:0;bottom:24px;height:48px', at: { width: 1024, height: 500, count: 14, top: 440 } },
		{ name: 'a notice near the top', css: 'left:16px;right:16px;top:16px;height:48px', at: { ...LANDSCAPE, count: 14, top: 230 } },
		{ name: 'a notice over its button', css: 'left:16px;right:16px;bottom:100px;height:52px', at: { ...PORTRAIT, count: 14, top: 580 } },
		{ name: 'a bubble in its column', css: 'right:16px;top:240px;width:56px;height:56px', at: { ...PORTRAIT, count: 14 } }
	])('takes no more care of $name than if it was not there: only what is at the top edge is a bar of the top', async ({ css, at }) => {
		const page = await start(at, `const one = document.createElement('div'); one.style.cssText = 'position:fixed;${css}'; document.querySelector('.telar').append(one)`);
		try {
			// Pressed by a script: what is over it takes no press from it
			await press(page);
			await rests(page, at.top - 8);
			const { button, menu } = await seen(page);
			// 8 over the button and 8 under it
			expect([button.top, menu.top]).toEqual([8, 16 + (at.width < 1024 ? 44 : 40)]);
			expect(menu.bottom).toBeGreaterThan(at.height - 16 - 44);
		} finally {
			await page.close();
		}
	});

	it.each(['1', '1.5'])('leaves its button 8 under two bars, one that stacks from the other, with the app at a zoom of %s', async (zoom) => {
		const at = { ...LANDSCAPE, height: 600, count: 10, top: 300 };
		const page = await start(at, STACKED, { props: { css: 'overflow:visible', side: 'right', count: '10', before: '100', zoom } });
		try {
			await open(page, one);
			await rests(page, (at.top - 120) * Number(zoom));
			const bars = await page.raw.$$eval('.bar', (all) => Math.max(...all.map((one) => one.getBoundingClientRect().bottom)));
			expect([bars, (await page.rect(opener)).top]).toEqual([112 * Number(zoom), 120 * Number(zoom)]);
		} finally {
			await page.close();
		}
	});

	it('is never too short to be used, however little room its button leaves', async () => {
		const page = await start({ ...LANDSCAPE, height: 220, count: 8, top: 88 }, `document.querySelector('#zone').style.cssText = 'position:fixed;top:88px;left:0;right:0;height:44px'`);
		try {
			await open(page, one);
			await looked(page);
			const { menu, tall } = await seen(page);
			// The middle of the second option
			expect([tall, menu.bottom - menu.top]).toEqual([true, 75]);
			expect(menu.top).toBeGreaterThanOrEqual(0);
			expect(menu.bottom).toBeLessThanOrEqual(220);
		} finally {
			await page.close();
		}
	});

	it('scrolls inside where the page ends before it is whole, and does not make the page longer', async () => {
		const page = await start(PORTRAIT, short(330));
		try {
			const left = 310 + 44 + 330 - 664;
			await open(page, one);
			await rests(page, left);
			const { button, menu, tall } = await seen(page);
			expect([button.top, tall]).toEqual([310 - left, true]);
			expect(menu.bottom).toBeLessThanOrEqual(664 - 16);
			expect(await shows(page)).toBeCloseTo(0.5, 1);
			expect(await page.raw.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBe(left);
		} finally {
			await page.close();
		}
	});

	it.each(['documentElement', 'body'])('scrolls inside, with the page still, when a person cannot scroll it: overflow hidden in %s', async (which) => {
		const page = await start(PORTRAIT, `document.${which}.style.overflow = 'hidden'`);
		try {
			await open(page, one);
			await looked(page);
			const { button, menu, tall } = await seen(page);
			expect([await scrolled(page, null), button.top, menu.top, tall]).toEqual([0, 310, 362, true]);
			expect(menu.bottom).toBeLessThanOrEqual(664 - 16);
			expect(await shows(page)).toBeCloseTo(0.5, 1);
		} finally {
			await page.close();
		}
	});

	it('goes over its button, in sight, when the page ends under it', async () => {
		const page = await start({ width: 390, height: 500, count: 12, top: 800 }, short(20));
		try {
			await put(page, null, 5000);
			const from = await scrolled(page, null);
			await open(page, one);
			await page.settled();
			const { button, menu, tall } = await seen(page);
			expect([button.top - menu.bottom, tall]).toEqual([8, true]);
			expect(menu.top).toBeGreaterThanOrEqual(16);
			expect(button.bottom).toBeLessThanOrEqual(500);
			expect(await shows(page)).toBeCloseTo(0.5, 1);
			expect(await scrolled(page, null)).toBeLessThanOrEqual(from);
		} finally {
			await page.close();
		}
	});

	it.each([
		{ name: 'goes back where it was', points: [0, 700], count: 8 },
		{ name: 'goes too far, with its button out of the window', points: [0, 400], count: 14 }
	])('is not cut by the window when the page snaps to its own places and $name', async ({ points, count }) => {
		const page = await start({ ...PORTRAIT, count }, `
			document.documentElement.style.scrollSnapType = 'y mandatory';
			for (const top of ${JSON.stringify(points)}) {
				const one = document.createElement('div');
				one.style.cssText = 'position:absolute;left:0;width:1px;height:1px;scroll-snap-align:start;top:' + top + 'px';
				document.querySelector('.telar').append(one);
			}`);
		try {
			await open(page, one);
			await looked(page);
			await rests(page, 0);
			const { button, menu, tall } = await seen(page);
			expect([button.top, menu.top, tall]).toEqual([310, 362, true]);
			expect(menu.bottom).toBeLessThanOrEqual(664 - 16);
			expect(await shows(page)).toBeCloseTo(0.5, 1);
		} finally {
			await page.close();
		}
	});

	it.each([
		{ name: 'on its way', wait: (page: FixturePage) => page.raw.waitForFunction(() => scrollY > 40) },
		{ name: 'once it has arrived', wait: (page: FixturePage) => rests(page, needed(PORTRAIT)) }
	])('is not cut by the window when the product takes the page to another place: $name', async ({ wait }) => {
		const page = await start(PORTRAIT);
		try {
			await press(page);
			await wait(page);
			await page.raw.evaluate(() => scrollTo({ top: 30, behavior: 'instant' }));
			await looked(page);
			await rests(page, 30);
			const { button, menu, tall } = await seen(page);
			expect([button.top, menu.top, tall, await isOpen(page)]).toEqual([280, 332, true, true]);
			expect(menu.bottom).toBeLessThanOrEqual(664 - 16);
		} finally {
			await page.close();
		}
	});

	it('closes with the wheel once it has arrived, and the page stays where the person leaves it', async () => {
		const page = await start(PORTRAIT);
		try {
			await open(page, one);
			await rests(page, needed(PORTRAIT));
			await wheel(page, 40, { x: 20, y: 600 });
			await expect.poll(() => isOpen(page)).toBe(false);
			await rests(page, needed(PORTRAIT) + 40);
			expect(await page.raw.evaluate(() => document.activeElement!.getAttribute('aria-label'))).toBe('More');
		} finally {
			await page.close();
		}
	});

	it('closes with the wheel while the page is still on its way, which it leaves', async () => {
		const page = await start(PORTRAIT);
		try {
			await page.raw.mouse.move(20, 600);
			await page.raw.evaluate((opener) => document.querySelector<HTMLElement>(opener)!.click(), opener);
			await page.raw.waitForFunction(() => scrollY > 2);
			await page.raw.mouse.wheel(0, -400);
			await expect.poll(() => isOpen(page)).toBe(false);
			await looked(page);
			expect(await scrolled(page, null)).toBeLessThan(needed(PORTRAIT));
			// And the wheel goes on from there
			await wheel(page, -400, { x: 20, y: 600 });
			await rests(page, 0);
		} finally {
			await page.close();
		}
	});

	it.each([
		{ name: 'the wheel to a side', by: [[60, 0]] },
		{ name: 'what a trackpad still sends at rest', by: [[0, -1], [0, -1], [1, 0], [0, -1], [0, -1]] }
	])('stays, and the page arrives, with $name while it is on its way', async ({ by }) => {
		const page = await start(PORTRAIT);
		try {
			await page.raw.mouse.move(20, 600);
			const go = await pace(page);
			await page.raw.evaluate(() => {
				Object.assign(window, { __wheels: 0 });
				// Held from here, as soon as it is on its way: it could arrive before the test gets to hold it
				addEventListener('scroll', function start() {
					if (scrollY <= 1) return;
					removeEventListener('scroll', start);
					(window as unknown as { __pace: number }).__pace = 0;
				});
				addEventListener('wheel', () => (window as unknown as { __wheels: number }).__wheels++, { passive: true });
			});
			await press(page);
			await page.raw.waitForFunction(() => (window as unknown as { __pace: number }).__pace === 0);
			for (const [x, y] of by) await page.raw.mouse.wheel(x, y);
			// The browser may tell several as one
			await page.raw.waitForFunction(() => (window as unknown as { __wheels: number }).__wheels > 0);
			await frames(page);
			expect(await scrolled(page, null)).toBeLessThan(needed(PORTRAIT));
			await go(100);
			await looked(page);
			await page.settled();
			// What it sends once the page has arrived does move the page
			const late = by.reduce((sum, [, y]) => sum + y, 0);
			const at = await scrolled(page, null);
			expect([at <= needed(PORTRAIT), at >= needed(PORTRAIT) + Math.min(0, late)]).toEqual([true, true]);
			expect(await isOpen(page)).toBe(true);
			// And a person who scrolls now closes it
			await wheel(page, 40, { x: 20, y: 600 });
			await expect.poll(() => isOpen(page)).toBe(false);
		} finally {
			await page.close();
		}
	});

	it.runIf(nativeTouch())('closes with a finger that scrolls while the page is on its way, and not with one that rests', async () => {
		const page = await start(PORTRAIT, '', { touch: true });
		// On the menu: one out of it closes it as it lands
		const ON = { x: 300, y: 520 };
		try {
			let finger = await page.finger();
			await press(page);
			await page.raw.waitForFunction(() => scrollY > 1);
			await finger.down(ON);
			await finger.move({ x: ON.x + 1, y: ON.y + 1 });
			await looked(page);
			await rests(page, needed(PORTRAIT));
			expect(await isOpen(page)).toBe(true);
			await finger.up();
			await page.raw.keyboard.press('Escape');
			await expect.poll(() => isOpen(page)).toBe(false);
			await put(page, null, 0);
			await press(page);
			await page.raw.waitForFunction(() => scrollY > 1);
			finger = await page.finger();
			await finger.down(ON);
			await finger.move({ x: ON.x, y: ON.y - 30 });
			await expect.poll(() => isOpen(page)).toBe(false);
			await finger.up();
		} finally {
			await page.close();
		}
	});

	it.runIf(nativeTouch())('closes with a finger that scrolls the page once it has arrived', async () => {
		const page = await start(PORTRAIT, '', { touch: true });
		try {
			await open(page, one);
			await rests(page, needed(PORTRAIT));
			await drag(page, await middle(page, opener), -60);
			await expect.poll(() => isOpen(page)).toBe(false);
			expect(await scrolled(page, null)).toBeGreaterThan(needed(PORTRAIT) + 20);
		} finally {
			await page.close();
		}
	});

	it('leaves the page where it is when it closes: it never goes back', async () => {
		const page = await start(PORTRAIT);
		try {
			await open(page, one);
			await rests(page, needed(PORTRAIT));
			await page.raw.keyboard.press('Escape');
			await expect.poll(() => isOpen(page)).toBe(false);
			await page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap')!.getAnimations().length === 0);
			await rests(page, needed(PORTRAIT));
		} finally {
			await page.close();
		}
	});

	it('stops the page when it closes on its way', async () => {
		const page = await start(PORTRAIT);
		try {
			await pace(page);
			await page.raw.evaluate((opener) => {
				document.querySelector<HTMLElement>(opener)!.click();
				addEventListener('scroll', () => scrollY > 2 && document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })));
			}, opener);
			await expect.poll(() => scrolled(page, null)).toBeGreaterThan(2);
			await expect.poll(() => isOpen(page)).toBe(false);
			const at = await scrolled(page, null);
			expect(at).toBeLessThan(needed(PORTRAIT));
			await looked(page);
			expect(await scrolled(page, null)).toBe(at);
		} finally {
			await page.close();
		}
	});

	it('arrives at once when an arrow goes to an option that is not in sight yet', async () => {
		const page = await start(PORTRAIT);
		try {
			await page.raw.evaluate((opener) => {
				document.querySelector<HTMLElement>(opener)!.click();
				addEventListener('scroll', function press() {
					if (scrollY <= 2) return;
					removeEventListener('scroll', press);
					document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
				});
			}, opener);
			await rests(page, needed(PORTRAIT));
			expect([await isOpen(page), await page.raw.evaluate(() => document.activeElement!.textContent!.trim())]).toEqual([true, 'Option 8']);
		} finally {
			await page.close();
		}
	});

	it.each([
		{ place: 'top', gap: ({ button, menu }: Awaited<ReturnType<typeof seen>>) => menu.top - button.bottom },
		{ place: 'bottom', gap: ({ button, menu }: Awaited<ReturnType<typeof seen>>) => button.top - menu.bottom }
	])('scrolls inside, with the page still, when its button is in a bar at the $place of the window', async ({ place, gap }) => {
		const page = await start({ ...LANDSCAPE, count: 10 }, `document.querySelector('#zone').style.cssText = 'position:fixed;${place}:0;left:0;right:0;height:60px'`);
		try {
			await open(page, one);
			await looked(page);
			const now = await seen(page);
			expect([gap(now), now.tall, await scrolled(page, null)]).toEqual([8, true, 0]);
			expect(now.menu.top).toBeGreaterThanOrEqual(16);
			expect(now.menu.bottom).toBeLessThanOrEqual(LANDSCAPE.height - 16);
			expect(await shows(page)).toBeCloseTo(0.5, 1);
		} finally {
			await page.close();
		}
	});

	it.each([
		{ way: 'one in the middle', keys: ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown'], option: 'Option 6' },
		{ way: 'the last one', keys: ['End'], option: 'Option 14' }
	])('keeps in sight the option that has the focus when the window gets shorter, and the page still: $way', async ({ keys, option }) => {
		const page = await start({ ...LANDSCAPE, count: 14 });
		try {
			await open(page, one);
			await rests(page, 192);
			for (const key of keys) await page.raw.keyboard.press(key);
			await page.raw.setViewportSize({ width: 844, height: 270 });
			await expect.poll(async () => (await page.rect(MENU)).bottom).toBeLessThanOrEqual(270 - 16);
			await page.settled();
			const [menu, at] = [await page.rect(MENU), await page.raw.evaluate(() => (({ top, bottom }) => ({ top, bottom }))(document.activeElement!.getBoundingClientRect()))];
			expect(await page.raw.evaluate(() => document.activeElement!.textContent!.trim())).toBe(option);
			expect(at.top).toBeGreaterThanOrEqual(menu.top);
			expect(at.bottom).toBeLessThanOrEqual(menu.bottom);
			expect(await scrolled(page, null)).toBe(192);
		} finally {
			await page.close();
		}
	});

	it('closes when the phone is turned and leaves its button out of the window', async () => {
		const page = await start({ ...PORTRAIT, count: 6, top: 560 });
		try {
			await open(page, one);
			await page.raw.setViewportSize({ width: 844, height: 390 });
			await expect.poll(() => isOpen(page)).toBe(false);
			await page.settled();
			expect(await scrolled(page, null)).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('is still reached whole once the phone is turned', async () => {
		const page = await start({ ...PORTRAIT, height: 844, top: 300 });
		try {
			await open(page, one);
			expect(await scrolled(page, null)).toBe(0);
			await page.raw.setViewportSize({ width: 844, height: 390 });
			await expect.poll(async () => (await page.rect(opener)).top).toBe(8);
			await page.settled();
			const { button, menu, tall } = await seen(page);
			expect([button.top, menu.top - button.bottom, tall, await isOpen(page)]).toEqual([8, 8, true, true]);
			await page.raw.setViewportSize({ width: 390, height: 844 });
			await expect.poll(async () => (await seen(page)).tall).toBe(false);
		} finally {
			await page.close();
		}
	});

	it.each([
		{ first: 'first', second: 'second', at: 310 + 54 },
		{ first: 'second', second: 'first', at: 310 }
	])('ends whole when it opens while the page is on its way to another one: $second after $first', async ({ first, second, at }) => {
		const page = await openFixture('MenusFixture', { width: 390, height: 664 });
		try {
			await page.raw.waitForSelector('button[aria-label="first"]');
			// The second one opens as soon as the page is on its way: on a slow machine it would be almost there, where the second one fits and the page has to go nowhere
			await pace(page);
			await page.raw.evaluate(([first, second]) => {
				const which = (window as unknown as { __which: (value: string) => void }).__which;
				addEventListener('scroll', function start() {
					if (scrollY <= 2) return;
					removeEventListener('scroll', start);
					which(second);
					// From here on it is only to arrive
					(window as unknown as { __pace: number }).__pace = 100;
				});
				which(first);
			}, [first, second]);
			await page.raw.waitForFunction(() => (window as unknown as { __pace: number }).__pace === 100);
			await expect.poll(async () => (await page.rect(`button[aria-label="${second}"]`)).top).toBeLessThanOrEqual(226);
			await looked(page);
			const [button, menu] = [await page.rect(`button[aria-label="${second}"]`), await page.rect(MENU)];
			expect([menu.top - button.bottom, menu.bottom]).toEqual([8, Math.min(664 - 16, at + 44 + 8 + tall(8) - (await scrolled(page, null)))]);
			expect(menu.bottom).toBeLessThanOrEqual(664 - 16);
		} finally {
			await page.close();
		}
	});

	it.each([
		{ when: 'on its way', wait: (page: FixturePage) => page.raw.waitForFunction(() => scrollY > 40) },
		{ when: 'at rest', wait: (page: FixturePage) => rests(page, 84) }
	])('leaves the product scroll the page when an option is chosen with the page $when', async ({ wait }) => {
		const page = await openFixture('MenusFixture', { width: 390, height: 664 });
		try {
			await page.raw.waitForSelector('button[aria-label="first"]');
			await opens(page, 'first');
			await wait(page);
			await page.raw.keyboard.press('Enter');
			await rests(page, 900);
			expect([await isOpen(page), await page.raw.textContent('#chosen')]).toEqual([false, '1']);
		} finally {
			await page.close();
		}
	});
});
