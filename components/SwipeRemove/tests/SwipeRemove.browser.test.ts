import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844, touch: true } as const;

const open = (options: { reducedMotion?: boolean; theme?: 'light' | 'dark' } = {}) => openFixture('SwipeRemoveFixture', { ...phone, ...options });

/** Waits until no card is still sliding. */
const settle = (page: FixturePage) =>
	page.raw.waitForFunction(() => [...document.querySelectorAll('.t-swipe-card, .t-swipe-act')].every((one) => one.getAnimations().length === 0), undefined, { polling: 20 });

/** How far the card of a line is taken from its place, and where its action is. */
const place = (page: FixturePage, id: string) =>
	page.raw.evaluate((id) => {
		const line = document.getElementById(id)!;
		const root = line.closest('.t-swipe')!;
		const card = root.querySelector('.t-swipe-card')!.getBoundingClientRect();
		const act = root.querySelector('.t-swipe-act')!;
		const box = root.getBoundingClientRect();
		const a = act.getBoundingClientRect();
		return {
			shift: Math.round(card.left - box.left),
			cardRight: card.right,
			card: { height: card.height, radius: getComputedStyle(line).borderTopLeftRadius },
			act: { left: a.left, right: a.right, width: a.width, height: a.height, radius: getComputedStyle(act).borderTopLeftRadius, text: act.textContent?.trim(), name: act.getAttribute('aria-label'), icon: act.querySelectorAll('svg.t-ico').length },
			box: { right: box.right }
		};
	}, id);

/** How much of Quitar is seen: only the room the card leaves when it goes aside, less the 8 between them. */
const seen = (page: FixturePage, id: string) =>
	page.raw.evaluate((id) => {
		const act = document.getElementById(id)!.closest('.t-swipe')!.querySelector('.t-swipe-act')!;
		const width = act.getBoundingClientRect().width;
		const cut = /^inset\(\S+ \S+ \S+ (calc\(100% - ([\d.]+)px\)|([\d.]+)%|([\d.]+)px)/.exec(getComputedStyle(act).clipPath);
		if (!cut) return Math.round(width);
		if (cut[2] !== undefined) return Math.round(Number(cut[2]));
		if (cut[3] !== undefined) return Math.round(width * (1 - Number(cut[3]) / 100));
		return Math.round(width - Number(cut[4]));
	}, id);

/** Where the icon of Quitar is, and how much it is seen. */
const inside = (page: FixturePage, id: string) =>
	page.raw.evaluate((id) => {
		const one = document.getElementById(id)!.closest('.t-swipe')!.querySelector('.t-swipe-in')!;
		const { left, right } = one.getBoundingClientRect();
		const style = getComputedStyle(one);
		return { left, right, middle: (left + right) / 2, opacity: Number(style.opacity), scale: style.scale };
	}, id);

/** Watches the action of a line while it leaves: what the line looked like when the action lost its fill, and whether it was removed by then. */
const watchLeave = (page: FixturePage, id: string) =>
	page.raw.evaluate((id) => {
		const act = document.getElementById(id)!.closest('.t-swipe')!.querySelector<HTMLElement>('.t-swipe-act')!;
		const w = window as unknown as { __removed: string[]; __leave?: unknown };
		const root = act.closest('.t-swipe')!;
		new MutationObserver((_, watch) => {
			if (!act.classList.contains('is-gone')) return;
			watch.disconnect();
			// What is seen when it starts to lose its color
			const box = root.getBoundingClientRect();
			const cut = /calc\(100% - ([\d.]+)px\)/.exec(getComputedStyle(act).clipPath);
			const icon = act.querySelector('.t-swipe-in')!.getBoundingClientRect();
			const atGone = { card: root.querySelector('.t-swipe-card')!.getBoundingClientRect().right - box.left, seen: cut ? Math.min(Number(cut[1]), box.width) : 0, width: box.width, icon: (icon.left + icon.right) / 2, middle: box.left + box.width / 2 };
			const removedWhenGone = w.__removed.length;
			// Where it goes: a line read with no transition, before the product takes its place
			const inner = act.querySelector<HTMLElement>('.t-swipe-in')!;
			for (const one of [act, inner]) one.style.transition = 'none';
			const style = getComputedStyle(act);
			w.__leave = { atGone, removedWhenGone, background: style.backgroundColor, outline: style.outlineStyle, icon: getComputedStyle(inner).opacity };
			for (const one of [act, inner]) one.style.transition = '';
		}).observe(act, { attributes: true, attributeFilter: ['class'] });
	}, id);
const leaveOf = (page: FixturePage) => page.raw.waitForFunction(() => (window as unknown as { __leave?: unknown }).__leave).then((handle) => handle.jsonValue());

/** Waits until the line has left and the product was told. */
const gone = (page: FixturePage, count = 1) => page.raw.waitForFunction((count) => (window as unknown as { __removed: string[] }).__removed.length >= count, count, { polling: 20 });

/** Lets what follows the finger in a short slide of its own reach it. */
const breathe = (page: FixturePage) => page.settled();

/** A finger put down on a line, on the side it has room, taken `dx` to the side and `dy` down in small steps, and lifted unless told not to. */
async function slide(page: FixturePage, id: string, dx: number, { dy = 0, lift = true } = {}) {
	const line = await page.rect(`#${id} .t-li-t`);
	const card = await page.rect(`#${id}`);
	const from = { x: dx < 0 ? card.right - 24 : line.left + 24, y: line.top + line.height / 2 };
	const finger = await page.finger();
	await finger.down(from);
	const steps = 12;
	for (let i = 1; i <= steps; i++) await finger.move({ x: from.x + (dx * i) / steps, y: from.y + (dy * i) / steps });
	if (lift) await finger.up();
	return finger;
}

const removed = (page: FixturePage) => page.raw.evaluate(() => (window as unknown as { __removed: string[] }).__removed);

describe('a line of an order slid aside to remove it', () => {
	it('takes its whole card to the left and shows Quitar beside it, 88 wide, as tall as the card, with its corners and only its icon in its middle', async () => {
		const page = await open();
		try {
			const finger = await slide(page, 'one', -70, { lift: false });
			expect((await place(page, 'one')).shift).toBe(-70);
			// The other lines stay where they are
			expect((await place(page, 'two')).shift).toBe(0);
			// What goes past the edge of the list is cut there: the page never goes sideways, and its rings are inside
			expect(await page.raw.evaluate(() => [getComputedStyle(document.querySelector('.t-swipe')!).overflowX, document.documentElement.scrollWidth])).toEqual(['clip', 390]);
			await finger.up();
			await settle(page);
			const one = await place(page, 'one');
			expect(await seen(page, 'one')).toBe(88);
			expect([one.act.height, one.act.radius, one.act.right]).toEqual([one.card.height, one.card.radius, one.box.right]);
			expect([one.act.text, one.act.name, one.act.icon]).toEqual(['', 'Quitar Elemento uno', 1]);
			expect(Math.round((await inside(page, 'one')).middle)).toBe(Math.round(one.box.right - 44));
		} finally {
			await page.close();
		}
	});

	it('follows the finger with some resistance past Quitar, and a little to the right, where it springs back', async () => {
		const page = await open();
		try {
			let finger = await slide(page, 'one', -200, { lift: false });
			const far = (await place(page, 'one')).shift;
			expect(far).toBeLessThan(-96);
			expect(far).toBeGreaterThan(-180);
			// Quitar grows with the room the card leaves
			expect(await seen(page, 'one')).toBe(-far - 8);
			await finger.up();
			await settle(page);
			expect((await place(page, 'one')).shift).toBe(-96);
			await page.raw.locator('#outside').tap();
			await settle(page);
			finger = await slide(page, 'one', 60, { lift: false });
			const right = (await place(page, 'one')).shift;
			expect(right).toBeGreaterThan(0);
			expect(right).toBeLessThan(40);
			await finger.up();
			await settle(page);
			expect((await place(page, 'one')).shift).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('keeps the icon of Quitar in the middle of what is seen as it stretches, and it goes back with it', async () => {
		const page = await open();
		try {
			const finger = await slide(page, 'one', -320, { lift: false });
			const one = await place(page, 'one');
			expect(-one.shift).toBeGreaterThan(358 / 2);
			const wide = await seen(page, 'one');
			expect(wide).toBeGreaterThan(160);
			expect(Math.round((await inside(page, 'one')).middle)).toBe(Math.round(one.box.right - wide / 2));
			await finger.up();
			await gone(page);
			expect(await removed(page)).toEqual(['one']);
			// Let go of a stretch that does not remove: it goes back to the middle of the 88 with it
			await settle(page);
			await slide(page, 'two', -170);
			await settle(page);
			expect(Math.round((await inside(page, 'two')).middle)).toBe(Math.round(one.box.right - 44));
		} finally {
			await page.close();
		}
	});

	it('shows nothing of Quitar at rest: it comes out of the card as the card goes aside', async () => {
		const page = await open();
		try {
			expect(await seen(page, 'one')).toBe(0);
			const finger = await slide(page, 'one', -30, { lift: false });
			expect(await seen(page, 'one')).toBe(22);
			// Its icon comes in small and faint, in the middle of what is seen
			await breathe(page);
			const coming = await inside(page, 'one');
			expect(coming.opacity).toBeGreaterThan(0);
			expect(coming.opacity).toBeLessThan(1);
			expect(coming.scale).not.toBe('none');
			expect(Math.round(coming.middle)).toBe(Math.round((await place(page, 'one')).box.right - 11));
			await finger.up();
			await settle(page);
			expect(await seen(page, 'one')).toBe(0);
			await slide(page, 'one', -70);
			await settle(page);
			expect(await seen(page, 'one')).toBe(88);
			expect([(await inside(page, 'one')).opacity, (await inside(page, 'one')).scale]).toEqual([1, '1']);
		} finally {
			await page.close();
		}
	});

	it('goes back when let go before half of Quitar, and rests open 8 from it past that half', async () => {
		const page = await open();
		try {
			await slide(page, 'one', -40);
			await settle(page);
			expect((await place(page, 'one')).shift).toBe(0);
			await slide(page, 'one', -70);
			await settle(page);
			const one = await place(page, 'one');
			expect(one.shift).toBe(-96);
			expect(one.box.right - (await seen(page, 'one')) - one.cardRight).toBe(8);
			expect(await removed(page)).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('leaves when let go past half of its card: the card goes out whole, the action fills the line with the trash in its middle, then loses its fill for a dashed line, and only then the line is removed', async () => {
		const page = await open();
		try {
			await watchLeave(page, 'one');
			await slide(page, 'one', -320);
			expect(await removed(page)).toEqual([]);
			await gone(page);
			const leave = (await leaveOf(page)) as { atGone: { card: number; seen: number; width: number; icon: number; middle: number } };
			// When it starts to lose its color the card is out and the action fills the line, with the trash in its middle
			expect(leave.atGone.card).toBeLessThanOrEqual(0);
			expect(Math.abs(leave.atGone.seen - leave.atGone.width)).toBeLessThanOrEqual(1);
			expect(Math.abs(leave.atGone.icon - leave.atGone.middle)).toBeLessThanOrEqual(2);
			expect(leave).toMatchObject({ removedWhenGone: 0, background: 'rgba(0, 0, 0, 0)', outline: 'dashed', icon: '0' });
			expect(await removed(page)).toEqual(['one']);
		} finally {
			await page.close();
		}
	});

	it('is removed by a tap on Quitar while it is open', async () => {
		const page = await open();
		try {
			await slide(page, 'two', -70);
			await settle(page);
			const act = await inside(page, 'two');
			const line = await page.rect('#two');
			await watchLeave(page, 'two');
			await page.raw.touchscreen.tap(act.middle, line.top + line.height / 2);
			expect(await removed(page)).toEqual([]);
			await gone(page);
			expect(await leaveOf(page)).toMatchObject({ removedWhenGone: 0, background: 'rgba(0, 0, 0, 0)', outline: 'dashed', icon: '0' });
			expect(await removed(page)).toEqual(['two']);
		} finally {
			await page.close();
		}
	});

	it('goes back with a tap anywhere else, which does nothing more, or when another line is slid', async () => {
		const page = await open();
		try {
			await slide(page, 'one', -70);
			await settle(page);
			await page.raw.locator('#outside').tap();
			await settle(page);
			expect((await place(page, 'one')).shift).toBe(0);
			expect(await page.raw.evaluate(() => (window as unknown as { __taps: number }).__taps)).toBe(0);
			await slide(page, 'one', -70);
			await settle(page);
			await slide(page, 'two', -70);
			await settle(page);
			expect([(await place(page, 'one')).shift, (await place(page, 'two')).shift]).toEqual([0, -96]);
			expect(await removed(page)).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('slides a line that ran out as well, with Quitar at full color', async () => {
		const page = await open();
		try {
			await slide(page, 'three', -70);
			await settle(page);
			expect((await place(page, 'three')).shift).toBe(-96);
			expect(await page.raw.evaluate(() => getComputedStyle(document.getElementById('three')!.closest('.t-swipe')!.querySelector('.t-swipe-act')!).opacity)).toBe('1');
		} finally {
			await page.close();
		}
	});

	it('does not move when the finger goes down the page, which scrolls', async () => {
		const page = await open();
		try {
			await slide(page, 'one', -20, { dy: -200 });
			await settle(page);
			expect((await place(page, 'one')).shift).toBe(0);
			// Only a real finger scrolls the page
			if (nativeTouch()) expect(await page.raw.evaluate(() => window.scrollY)).toBeGreaterThan(100);
		} finally {
			await page.close();
		}
	});

	it('goes back and opens at once with less motion', async () => {
		const page = await open({ reducedMotion: true });
		try {
			await slide(page, 'one', -70);
			expect(await page.raw.evaluate(() => document.querySelector('.t-swipe')!.getAnimations({ subtree: true }).length)).toBe(0);
			expect((await place(page, 'one')).shift).toBe(-96);
			await page.raw.locator('#outside').tap();
			expect((await place(page, 'one')).shift).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('opens when the keyboard reaches Quitar, so a line that ran out is removed without a finger', async () => {
		const page = await openFixture('SwipeRemoveFixture', { width: 390, height: 844 });
		try {
			await page.raw.evaluate(() => (document.querySelector('#three')!.closest('.t-swipe')!.querySelector('.t-swipe-act') as HTMLElement).focus());
			await settle(page);
			expect((await place(page, 'three')).shift).toBe(-96);
			await page.raw.keyboard.press('Enter');
			await gone(page);
			expect(await removed(page)).toEqual(['three']);
		} finally {
			await page.close();
		}
	});

	it('lets go of the keyboard focus when another line closes it, so nothing hidden keeps it', async () => {
		const page = await open();
		try {
			await page.raw.evaluate(() => (document.querySelector('#one')!.closest('.t-swipe')!.querySelector('.t-swipe-act') as HTMLElement).focus());
			await settle(page);
			expect((await place(page, 'one')).shift).toBe(-96);
			await slide(page, 'two', -70);
			await settle(page);
			expect((await place(page, 'one')).shift).toBe(0);
			expect(await page.raw.evaluate(() => document.activeElement?.classList.contains('t-swipe-act') ?? false)).toBe(false);
		} finally {
			await page.close();
		}
	});

	it('does not eat the next tap when the touch that closed a line went on to scroll the page', async () => {
		// Only a real finger scrolls and cancels its pointer
		if (!nativeTouch()) return;
		const page = await open();
		try {
			await slide(page, 'one', -70);
			await settle(page);
			// The finger scrolls the page and brings it back, then rests, so nothing keeps sliding
			const below = await page.rect('#three');
			const finger = await page.finger();
			const from = { x: 200, y: below.bottom + 80 };
			await finger.down(from);
			for (let i = 1; i <= 3; i++) await finger.move({ x: from.x, y: from.y - 40 * i });
			for (let i = 2; i >= 0; i--) await finger.move({ x: from.x, y: from.y - 40 * i });
			// fixed wait: how long the finger rests, since the browser reads the speed of a finger from the time and throws the page with it
			await page.raw.waitForTimeout(80);
			await finger.up();
			const outside = await page.rect('#outside');
			await page.raw.touchscreen.tap(outside.left + outside.width / 2, outside.top + outside.height / 2);
			expect(await page.raw.evaluate(() => (window as unknown as { __taps: number }).__taps)).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('rests open on a narrow card before it is removed: letting go past Quitar does not remove it', async () => {
		const page = await open();
		try {
			await page.raw.evaluate(() => ((document.getElementById('cards') as HTMLElement).style.width = '160px'));
			await slide(page, 'one', -85);
			await settle(page);
			expect((await place(page, 'one')).shift).toBe(-96);
			expect(await removed(page)).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('keeps its card under what is fixed or floats over the page, as any other block', async () => {
		const page = await open();
		try {
			const line = await page.rect('#one');
			const over = await page.raw.evaluate(({ top, left }) => {
				const bar = document.createElement('div');
				Object.assign(bar.style, { position: 'fixed', top: `${top}px`, left: `${left}px`, width: '100px', height: '40px', zIndex: '1', background: 'red' });
				bar.id = 'bar';
				document.body.prepend(bar);
				return document.elementFromPoint(left + 50, top + 20)?.id;
			}, line);
			expect(over).toBe('bar');
		} finally {
			await page.close();
		}
	});

	it('keeps leaving when its action takes the focus or a finger while it leaves', async () => {
		const page = await open();
		try {
			const box = await page.rect('#cards > .t-swipe:first-child');
			await watchLeave(page, 'one');
			await slide(page, 'one', -320);
			await page.raw.evaluate(() => (document.querySelector('#cards > .t-swipe:first-child .t-swipe-act') as HTMLElement).focus());
			await page.raw.touchscreen.tap(box.left + box.width / 2, box.top + box.height / 2);
			await gone(page);
			// When it loses its color the card is still out, not back half open
			const leave = (await leaveOf(page)) as { atGone: { card: number } };
			expect(leave.atGone.card).toBeLessThanOrEqual(0);
			expect(await removed(page)).toEqual(['one']);
		} finally {
			await page.close();
		}
	});

	it('comes back to its place when the product does not take the line away', async () => {
		const page = await openFixture('SwipeRemoveFixture', { ...phone, props: { remove: 'keep' } });
		try {
			await slide(page, 'one', -320);
			await gone(page);
			await page.raw.waitForFunction(() => !document.querySelector('#cards .t-swipe-act.is-gone'), undefined, { polling: 20 });
			await settle(page);
			expect((await place(page, 'one')).shift).toBe(0);
			expect(await seen(page, 'one')).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('is removed at once with less motion', async () => {
		const page = await open({ reducedMotion: true });
		try {
			await slide(page, 'one', -320);
			expect(await removed(page)).toEqual(['one']);
		} finally {
			await page.close();
		}
	});

	it('hands its place to the removed place of the line where the action was seen last, as tall and in the same place', async () => {
		const page = await openFixture('SwipeToPlaceFixture', phone);
		try {
			const box = await page.rect('#cards > .t-swipe:first-child');
			await slide(page, 'one', -320);
			await page.raw.waitForSelector('#cards .t-removed');
			const place = await page.rect('#cards .t-removed');
			expect([place.left, place.top, place.width, place.height]).toEqual([box.left, box.top, box.width, box.height]);
		} finally {
			await page.close();
		}
	});
});
