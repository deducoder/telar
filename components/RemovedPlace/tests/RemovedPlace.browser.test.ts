import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

type Rect = { left: number; top: number; width: number; height: number };
const rects = (page: FixturePage, selector: string) =>
	page.raw.evaluate((selector) => [...document.querySelectorAll(selector)].map((el) => { const r = el.getBoundingClientRect(); return { id: el.id, left: r.left, top: r.top, width: r.width, height: r.height }; }), selector);
/** The keyframes of what runs on each child of a list, by its id. */
const motion = (page: FixturePage, selector: string) =>
	page.raw.evaluate((selector) => Object.fromEntries([...document.querySelectorAll(selector)].map((el) => [el.id, el.getAnimations().map((a) => (a.effect as KeyframeEffect).getKeyframes().map((k) => k.transform ?? `opacity ${k.opacity}`))])), selector);
/** The transforms that run on the first element of a selector, with the easing of each animation. */
const transforms = (page: FixturePage, selector: string) =>
	page.raw.evaluate((selector) => document.querySelector(selector)!.getAnimations().flatMap((a) => { const effect = a.effect as KeyframeEffect; const frames = effect.getKeyframes().map((k) => k.transform as string | undefined); return frames.some(Boolean) ? [{ frames, easing: effect.getTiming().easing }] : []; }), selector);
/** The delay of the slide of an element and of the fade of the place that closes, in ms. */
const delays = (page: FixturePage, selector: string) =>
	page.raw.evaluate((selector) => {
		const slide = document.querySelector(selector)!.getAnimations().find((a) => (a.effect as KeyframeEffect).getKeyframes().some((k) => String(k.transform).startsWith('translate')));
		return Number(slide?.effect?.getTiming().delay);
	}, selector);
/** The length and delay of each animation the piece runs on the first element of a selector, in ms: not the CSS transitions of its states. */
const times = (page: FixturePage, selector: string) =>
	page.raw.evaluate((selector) => document.querySelector(selector)!.getAnimations().filter((a) => !(a instanceof CSSTransition)).map((a) => { const timing = a.effect!.getTiming(); return [Number(timing.duration), Number(timing.delay)]; }), selector);
const settle = (page: FixturePage) => page.raw.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))));

describe('RemovedPlace', () => {
	it('takes the place of a removed row with its same size, and nothing else of the list moves', async () => {
		const page = await openFixture('RemovedPlaceFixture', { width: 390, height: 1400 });
		try {
			const before = await rects(page, '#rows > *');
			await page.raw.click('#rm-row-dos');
			await settle(page);
			const after = await rects(page, '#rows > *');
			expect(after.map(({ top, height }) => [top, height])).toEqual(before.map(({ top, height }) => [top, height]));
			expect(await page.raw.locator('#rows .t-removed').getAttribute('role')).toBe('status');
			expect(await page.raw.locator('#rows .t-removed-said').textContent()).toBe('Quitado');
			const undo = page.raw.getByRole('button', { name: 'Deshacer quitar Elemento dos' });
			expect(await undo.textContent()).toBe('Deshacer');
			expect(await page.raw.locator('#rows .t-removed > span').first().getAttribute('aria-hidden')).toBe('true');
		} finally {
			await page.close();
		}
	});

	it('becomes its place where it is without sinking, and Deshacer slides in 8 from the right with --ease-out, after --motion-stagger', async () => {
		const page = await openFixture('RemovedPlaceFixture', { width: 390, height: 1400 });
		try {
			await page.raw.click('#rm-row-dos');
			expect(await transforms(page, '#rows .t-removed')).toEqual([]);
			// Its fill and line go in --motion-base
			expect((await times(page, '#rows .t-removed')).every(([duration]) => duration === 200)).toBe(true);
			const undo = await transforms(page, '#rows .t-removed-undo');
			expect(undo).toEqual([{ frames: ['translateX(8px)', 'none'], easing: expect.stringMatching(/^cubic-bezier\(/) }]);
			expect(await times(page, '#rows .t-removed-undo')).toEqual([[200, 80]]);
			expect(await page.raw.evaluate(() => document.querySelector('#rows .t-removed')!.getAnimations().some((a) => (a.effect as KeyframeEffect).getKeyframes().some((k) => k.backgroundColor)))).toBe(true);
			await page.raw.click('#rm-card-dos');
			// Over the photo of a card it slides in too, never grows
			expect((await transforms(page, '#cards .t-removed-over')).map(({ frames }) => frames)).toEqual([['translateX(8px)', 'none']]);
		} finally {
			await page.close();
		}
	});

	it('brings what was removed back to its same place with Deshacer: it only lights up, Deshacer slides away 8 faster, and nothing else moves', async () => {
		const page = await openFixture('RemovedPlaceFixture', { width: 390, height: 1400 });
		try {
			const before = await rects(page, '#rows > *');
			await page.raw.click('#rm-row-dos');
			await settle(page);
			await page.raw.getByRole('button', { name: 'Deshacer quitar Elemento dos' }).click();
			const running = await motion(page, '#rows > :not(.t-removed, #row-dos)');
			expect(Object.values(running).flat()).toEqual([]);
			expect(await transforms(page, '#row-dos')).toEqual([]);
			expect(await transforms(page, '#rows .t-removed-undo')).toEqual([{ frames: ['none', 'translateX(8px)'], easing: expect.stringMatching(/^cubic-bezier\(/) }]);
			expect(await times(page, '#rows .t-removed-undo')).toEqual([[150, 0]]);
			await page.raw.waitForFunction(() => !document.querySelector('#rows .t-removed'));
			await settle(page);
			expect(await rects(page, '#rows > *')).toEqual(before);
		} finally {
			await page.close();
		}
	});

	it('fades when it closes and what follows slides up to its new place with a transform only', async () => {
		const page = await openFixture('RemovedPlaceFixture', { width: 390, height: 1400 });
		try {
			await page.raw.click('#rm-row-dos');
			await settle(page);
			const before = await rects(page, '#row-tres, #row-cuatro');
			await page.raw.click('#leave');
			const running = await motion(page, '#row-uno, #row-tres, #row-cuatro, #cards');
			// Closed alone, the list moves at once while the place fades
			expect(await delays(page, '#row-tres')).toBe(0);
			expect(running['row-uno']).toEqual([]);
			expect(running['row-tres']).toEqual([[expect.stringMatching(/^translate\(0px, \d+(\.\d+)?px\)$/), 'none']]);
			// What is after the list comes up with it, the same distance and at the same time, so they never meet
			const rise = (frames: string[][]) => Number(/(\d+(\.\d+)?)px\)$/.exec(frames[0][0])![1]);
			expect(running['cards']).toEqual([[expect.stringMatching(/^translateY\(\d+(\.\d+)?px\)$/), 'none']]);
			expect(rise(running['cards'])).toBeCloseTo(rise(running['row-tres']), 0);
			await settle(page);
			await page.raw.waitForFunction(() => !document.querySelector('#rows .t-removed'));
			const after = await rects(page, '#row-tres, #row-cuatro');
			expect(after[0].top).toBeLessThan(before[0].top);
			expect(after[0].top - before[0].top).toBe(after[1].top - before[1].top);
		} finally {
			await page.close();
		}
	});

	it('puts the place of another removal where that row was and brings it up with the rest, so the last removed is the one seen', async () => {
		const page = await openFixture('RemovedPlaceFixture', { width: 390, height: 1400 });
		try {
			await page.raw.click('#rm-row-dos');
			await settle(page);
			const [tres, cuatro] = await rects(page, '#row-tres, #row-cuatro');
			await page.raw.click('#rm-row-tres');
			await page.raw.evaluate(() => {
				const place = [...document.querySelectorAll('#rows .t-removed')].find((el) => el.textContent!.includes('Elemento tres'))!;
				place.id = 'place-tres';
			});
			const running = await motion(page, '#place-tres, #row-cuatro');
			const shift = (keyframes: string[][]) => Number(/translate\(0px, ([\d.]+)px\)/.exec(keyframes.find((one) => one[0].startsWith('translate'))![0])![1]);
			expect(shift(running['place-tres'])).toBeGreaterThan(0);
			expect(shift(running['place-tres'])).toBeCloseTo(shift(running['row-cuatro']), 0);
			// The second removal closes the first one at once: the list moves right away and carries the new place with it, which
			// becomes its place without sinking
			expect(await delays(page, '#row-cuatro')).toBe(0);
			expect(await delays(page, '#place-tres')).toBe(0);
			const morph = await page.raw.evaluate(() => document.getElementById('place-tres')!.getAnimations().filter((a) => a.playState !== 'idle' && (a.effect as KeyframeEffect).getKeyframes().some((k) => k.backgroundColor || String(k.transform).startsWith('scale'))).map((a) => (a.effect as KeyframeEffect).getKeyframes().map((k) => k.transform ?? 'fill')));
			expect(morph).toEqual([['fill', 'fill']]);
			// Its Deshacer fades in on it, without coming from the side, so it is never seen apart from the row that moves
			expect(await transforms(page, '#place-tres .t-removed-undo')).toEqual([]);
			// (its hover, if the pointer is where it appears, is the button's own)
			const fades = await page.raw.evaluate(() => document.querySelector('#place-tres .t-removed-undo')!.getAnimations().filter((a) => !(a instanceof CSSTransition)).map((a) => ({ frames: (a.effect as KeyframeEffect).getKeyframes().map((k) => k.opacity), delay: a.effect!.getTiming().delay })));
			expect(fades).toEqual([{ frames: ['0', '1'], delay: 0 }]);
			await settle(page);
			await page.raw.waitForFunction(() => document.querySelectorAll('#rows .t-removed').length === 1);
			const place = await rects(page, '#place-tres');
			expect(tres.top - place[0].top).toBeCloseTo(shift(running['place-tres']), 0);
			expect(place[0].height).toBe(tres.height);
			expect((await rects(page, '#row-cuatro'))[0].top).toBeCloseTo(cuatro.top - shift(running['row-cuatro']), 0);
		} finally {
			await page.close();
		}
	});

	it('moves each card of a grid from its old place to its new one, also from one column to another', async () => {
		const page = await openFixture('RemovedPlaceFixture', { width: 390, height: 1400 });
		try {
			const card = await rects(page, '#card-uno');
			await page.raw.click('#rm-card-dos');
			await settle(page);
			const gap = await rects(page, '#cards .t-removed');
			expect([gap[0].width, gap[0].height]).toEqual([card[0].width, card[0].height]);
			await page.raw.click('#leave');
			const running = await motion(page, '#card-tres');
			expect(running['card-tres']).toEqual([[expect.stringMatching(/^translate\(-\d+(\.\d+)?px, \d+(\.\d+)?px\)$/), 'none']]);
		} finally {
			await page.close();
		}
	});

	it('keeps a bar fixed to the screen where it is: what holds it does not move with the list', async () => {
		const page = await openFixture('RemovedPlaceFixture', { width: 390, height: 1400 });
		try {
			await page.raw.click('#rm-row-dos');
			await settle(page);
			await page.raw.click('#leave');
			const running = await motion(page, '#cards, #after, #note');
			expect(running['cards']).toHaveLength(1);
			expect(running['after']).toEqual([]);
			expect(running['note']).toHaveLength(1);
		} finally {
			await page.close();
		}
	});

	it('starts each card from where it is seen when the grid scrolls inside itself', async () => {
		const page = await openFixture('RemovedPlaceFixture', { width: 390, height: 1400 });
		try {
			await page.raw.evaluate(() => Object.assign(document.getElementById('cards')!.style, { height: '320px', overflowY: 'auto' }));
			await page.raw.click('#rm-card-dos');
			await settle(page);
			await page.raw.evaluate(() => (document.getElementById('cards')!.scrollTop = 60));
			const seen = (await rects(page, '#card-tres'))[0];
			await page.raw.click('#leave');
			const start = await page.raw.evaluate(() => {
				const card = document.getElementById('card-tres')!;
				const slide = card.getAnimations()[0];
				slide.pause();
				slide.currentTime = 0;
				const r = card.getBoundingClientRect();
				return { left: r.left, top: r.top };
			});
			expect(start.left).toBeCloseTo(seen.left, 0);
			expect(start.top).toBeCloseTo(seen.top, 0);
		} finally {
			await page.close();
		}
	});

	// A loaded machine paints few frames, far apart: the second removal comes while the list moves, and the row is read at the
	// start of its new motion, not one frame later, which on such a machine is far along
	it.each([0, 250])('carries on from where a row is seen when another removal comes while the list still moves, busy %i ms a frame', async (busy) => {
		const page = await openFixture('RemovedPlaceFixture', { width: 390, height: 1400, busy });
		try {
			await page.raw.click('#rm-row-dos');
			await settle(page);
			const jump = await page.raw.evaluate(async () => {
				const row = document.getElementById('row-cinco')!;
				const top = () => row.getBoundingClientRect().top;
				document.getElementById('rm-row-tres')!.click();
				while (!row.getAnimations().some((one) => one.playState === 'running')) await new Promise((resolve) => requestAnimationFrame(resolve));
				const before = top();
				document.getElementById('rm-row-cuatro')!.click();
				await new Promise((resolve) => requestAnimationFrame(resolve));
				for (const one of row.getAnimations()) {
					one.pause();
					one.currentTime = 0;
				}
				return Math.abs(top() - before);
			});
			// It starts where it was seen, never back to where the first slide began
			expect(jump).toBeLessThan(1);
		} finally {
			await page.close();
		}
	});

	it('fades and lets the page come up when Deshacer was turned down and the place closes later', async () => {
		const page = await openFixture('RemovedPlaceFixture', { width: 390, height: 1400, props: { undo: 'keep' } });
		try {
			await page.raw.click('#rm-row-dos');
			await settle(page);
			await page.raw.click('#rows .t-removed-undo');
			await page.raw.click('#leave');
			const running = await motion(page, '#row-tres, #cards');
			expect(running['row-tres']).toHaveLength(1);
			expect(running['cards']).toHaveLength(1);
		} finally {
			await page.close();
		}
	});

	it('takes the keyboard to Deshacer when the removal came from the keyboard and its focus was lost with the row', async () => {
		const page = await openFixture('RemovedPlaceFixture', { width: 390, height: 1400 });
		try {
			await page.raw.focus('#rm-row-dos');
			await page.raw.keyboard.press('Enter');
			await page.raw.waitForFunction(() => document.activeElement?.classList.contains('t-removed-undo'));
			await page.raw.click('#leave');
			await page.raw.click('#rm-row-tres');
			await page.raw.waitForTimeout(100);
			expect(await page.raw.evaluate(() => document.activeElement === document.body)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('says what was removed once it is in the page, so a screen reader hears it', async () => {
		const page = await openFixture('RemovedPlaceFixture', { width: 390, height: 1400 });
		try {
			await page.raw.evaluate(() => {
				(window as unknown as { said: string[] }).said = [];
				new MutationObserver(() => {
					const said = document.querySelector('#rows .t-removed-said');
					if (said) (window as unknown as { said: string[] }).said.push(said.textContent ?? '');
				}).observe(document.getElementById('rows')!, { subtree: true, childList: true, characterData: true });
			});
			await page.raw.click('#rm-row-dos');
			await page.raw.waitForFunction(() => document.querySelector('#rows .t-removed-said')?.textContent === 'Quitado');
			expect((await page.raw.evaluate(() => (window as unknown as { said: string[] }).said))[0]).toBe('');
		} finally {
			await page.close();
		}
	});

	it('only fades with less motion', async () => {
		const page = await openFixture('RemovedPlaceFixture', { width: 390, height: 1400, reducedMotion: true });
		try {
			await page.raw.click('#rm-row-dos');
			await settle(page);
			await page.raw.click('#leave');
			const running = await motion(page, '#row-tres');
			expect(running['row-tres']).toEqual([['opacity 0', 'opacity 1']]);
		} finally {
			await page.close();
		}
	});

	describe('in the lines of an order', () => {
		const phone = { width: 390, height: 844, touch: true } as const;
		/** A finger put down on a line and taken past half of it to the left. */
		async function slideAway(page: FixturePage, id: string) {
			const card = await page.rect(`#${id}`);
			const from = { x: card.right - 24, y: card.top + card.height / 2 };
			const finger = await page.finger();
			await finger.down(from);
			for (let i = 1; i <= 12; i++) await finger.move({ x: from.x - (320 * i) / 12, y: from.y });
			await finger.up();
		}
		/** What runs on the place of a line in the frame it appears: its own transforms and fills, what was removed and Deshacer. */
		const whenItAppears = (page: FixturePage) =>
			page.raw.evaluate(() => {
				const w = window as unknown as { __appear?: unknown };
				const list = document.getElementById('cards')!;
				new MutationObserver((_, watch) => {
					const place = list.querySelector('.t-removed');
					if (!place) return;
					watch.disconnect();
					requestAnimationFrame(() => {
						const frames = (el: Element) => el.getAnimations().map((a) => (a.effect as KeyframeEffect).getKeyframes());
						w.__appear = {
							place: frames(place).map((keys) => keys.map((k) => k.transform ?? (k.backgroundColor ? 'fill' : `opacity ${k.opacity}`))),
							parts: [...place.querySelectorAll(':scope > .t-img, :scope > .t-li-b')].map((part) => frames(part).map((keys) => keys.map((k) => k.opacity))),
							undo: frames(place.querySelector('.t-removed-undo')!).map((keys) => keys.map((k) => k.transform)),
							undoEasing: place.querySelector('.t-removed-undo')!.getAnimations().map((a) => a.effect!.getTiming().easing)
						};
					});
				}).observe(list, { childList: true });
			});
		const appeared = (page: FixturePage) => page.raw.waitForFunction(() => (window as unknown as { __appear?: unknown }).__appear).then((handle) => handle.jsonValue());
		const height = (page: FixturePage, selector: string) => page.raw.evaluate((selector) => document.querySelector(selector)!.getBoundingClientRect().height, selector);
		const linesOf = (page: FixturePage, selector: string) =>
			page.raw.evaluate((selector) => [...document.querySelectorAll(`${selector} .t-li-t > *`)].map((text) => Math.round(text.getBoundingClientRect().height / parseFloat(getComputedStyle(text).lineHeight))), selector);

		it('takes the place of a line slid away as tall as the line, with each text cut to the lines it had', async () => {
			const page = await openFixture('SwipeToPlaceFixture', phone);
			try {
				const tall = await height(page, '#two');
				const lines = await linesOf(page, '#two');
				expect(lines[0]).toBeGreaterThan(1);
				await slideAway(page, 'two');
				await page.raw.waitForSelector('#cards .t-removed');
				await settle(page);
				expect([...(await page.raw.locator('#cards .t-removed').getAttribute('class'))!.split(' ')]).toEqual(['t-li', 't-li--edit', 't-removed']);
				expect(Math.abs((await height(page, '#cards .t-removed')) - tall)).toBeLessThanOrEqual(0.5);
				expect(await linesOf(page, '#cards .t-removed')).toEqual(lines);
			} finally {
				await page.close();
			}
		});

		it('does not sink nor lose a fill after a swipe: what was removed comes in dimmed and Deshacer slides in with --ease-out', async () => {
			const page = await openFixture('SwipeToPlaceFixture', phone);
			try {
				await whenItAppears(page);
				await slideAway(page, 'one');
				expect(await appeared(page)).toEqual({ place: [], parts: [[['0', '0.4']], [['0', '0.4']]], undo: [['translateX(8px)', 'none']], undoEasing: [expect.stringMatching(/^cubic-bezier\(/)] });
			} finally {
				await page.close();
			}
		});

		it('becomes the place of a line removed without a swipe as a row does: its fill goes, without sinking', async () => {
			const page = await openFixture('SwipeToPlaceFixture', phone);
			try {
				const tall = await height(page, '#three');
				await page.raw.click('#rm-three');
				expect(await transforms(page, '#cards .t-removed')).toEqual([]);
				expect(await page.raw.evaluate(() => document.querySelector('#cards .t-removed')!.getAnimations().some((a) => (a.effect as KeyframeEffect).getKeyframes().some((k) => k.backgroundColor)))).toBe(true);
				await settle(page);
				expect(Math.abs((await height(page, '#cards .t-removed')) - tall)).toBeLessThanOrEqual(0.5);
			} finally {
				await page.close();
			}
		});

		it('brings the line back with Deshacer: its card only lights up with its fill, and nothing else moves', async () => {
			const page = await openFixture('SwipeToPlaceFixture', phone);
			try {
				const before = await rects(page, '#cards > *');
				await slideAway(page, 'one');
				await page.raw.waitForSelector('#cards .t-removed');
				await settle(page);
				await page.raw.getByRole('button', { name: 'Deshacer quitar Elemento uno' }).click();
				await page.raw.waitForSelector('#one');
				const fill = await page.raw.evaluate(() => document.getElementById('one')!.getAnimations().flatMap((a) => (a.effect as KeyframeEffect).getKeyframes().map((k) => k.backgroundColor)));
				expect(fill[0]).toBe('transparent');
				expect(fill.at(-1)).toBe(await page.raw.evaluate(() => getComputedStyle(document.getElementById('two')!).backgroundColor));
				expect(await transforms(page, '#cards > .t-swipe:has(#one)')).toEqual([]);
				await page.raw.waitForFunction(() => !document.querySelector('#cards .t-removed'));
				await settle(page);
				expect((await rects(page, '#cards > *')).map(({ top, height }) => [top, height])).toEqual(before.map(({ top, height }) => [top, height]));
			} finally {
				await page.close();
			}
		});

		it('closes and brings the lines below up to their place with a transform only', async () => {
			const page = await openFixture('SwipeToPlaceFixture', phone);
			try {
				await slideAway(page, 'one');
				await page.raw.waitForSelector('#cards .t-removed');
				await settle(page);
				await page.raw.click('#leave');
				const running = await motion(page, '#cards > .t-swipe');
				const slides = Object.values(running).flat();
				expect(slides.length).toBeGreaterThan(0);
				for (const frames of slides) expect(frames[0]).toMatch(/^translate\(0px, \d+(\.\d+)?px\)$/);
			} finally {
				await page.close();
			}
		});

		it('only fades with less motion', async () => {
			const page = await openFixture('SwipeToPlaceFixture', { ...phone, reducedMotion: true });
			try {
				await whenItAppears(page);
				await slideAway(page, 'one');
				const seen = (await appeared(page)) as { place: string[][]; undo: string[][] };
				expect(seen.place.flat().filter((frame) => !frame.startsWith('opacity'))).toEqual([]);
				expect(seen.undo).toEqual([]);
			} finally {
				await page.close();
			}
		});
	});
});
