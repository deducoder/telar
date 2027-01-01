import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';

afterAll(closeHarness);

const BUTTON = 'button[aria-haspopup="dialog"]';
const WRAP = '.t-popover-wrap';
const BOX = '.t-popover';

const start = (props: Record<string, string> = {}, options: OpenOptions = {}) => openFixture('PopoverFixture', { width: 1000, height: 800, props, ...options });
const rest = (page: FixturePage) => page.raw.waitForFunction((wrap) => document.querySelector(`${wrap}:not(.is-closed)`)?.getAnimations().length === 0, WRAP);
const open = async (page: FixturePage) => {
	await page.raw.locator(BUTTON).first().click();
	await rest(page);
};
/** The button, its box and the middle of the arrow. */
const places = async (page: FixturePage) => {
	const [button, box, arrow] = [await page.rect(BUTTON), await page.rect(BOX), await page.rect('.t-popover-wrap > .t-arrow')];
	return { button, box, tip: { x: (arrow.left + arrow.right) / 2, y: (arrow.top + arrow.bottom) / 2 } };
};

describe('a popover and its button', () => {
	it('appears 8 from it when it is pressed, as a menu does, with its arrow at the middle of it', async () => {
		const page = await start({ x: '500' });
		const menu = await openFixture('MenuFixture', { width: 1000, height: 800 });
		try {
			expect(await page.raw.isVisible(BOX)).toBe(false);
			expect(await page.attribute(BUTTON, 'aria-expanded')).toBe('false');
			await open(page);
			const { button, box, tip } = await places(page);
			expect(box.top - button.bottom).toBeCloseTo(8, 0);
			expect(tip.x).toBeCloseTo((button.left + button.right) / 2, 0);
			expect(tip.y).toBeCloseTo(box.top, 0);
			expect(await page.attribute(BUTTON, 'aria-expanded')).toBe('true');

			const motion = ['transitionProperty', 'transitionDuration', 'transitionTimingFunction'];
			expect(await page.style(WRAP, motion)).toEqual(await menu.style('.t-menu-wrap:not(.t-popover-wrap)', motion).then(async (closed) => {
				await menu.raw.click('button[aria-haspopup="menu"]');
				return { ...closed, ...(await menu.style('.t-menu-wrap', motion)) };
			}));
			expect(await page.style('.t-menu-shadow', ['boxShadow', 'borderRadius'])).toEqual(await menu.style('.t-menu-shadow', ['boxShadow', 'borderRadius']));
			const [surface, line] = [(await menu.style('.t-menu-fill', ['backgroundColor'])).backgroundColor, (await menu.style('.t-menu', ['backgroundColor'])).backgroundColor];
			expect(await page.style(BOX, ['backgroundColor', 'borderTopColor', 'borderTopWidth'])).toEqual({ backgroundColor: surface, borderTopColor: line, borderTopWidth: '1px' });
			expect(await page.style('.t-popover-wrap > .t-arrow', ['backgroundColor', 'borderTopColor', 'borderTopWidth'])).toEqual({ backgroundColor: surface, borderTopColor: line, borderTopWidth: '1px' });
		} finally {
			await page.close();
			await menu.close();
		}
	});

	it('does not open with a pointer over it', async () => {
		const page = await start();
		try {
			await page.stopClock();
			await page.raw.hover(BUTTON);
			// Two seconds of the clock of the page with the pointer on it
			await page.raw.clock.runFor(2000);
			expect(await page.raw.isVisible(BOX)).toBe(false);
		} finally {
			await page.close();
		}
	});

	it('only fades with less motion', async () => {
		const page = await start({}, { reducedMotion: true });
		try {
			expect((await page.style(WRAP, ['translate'])).translate).toBe('none');
			await open(page);
			expect((await page.style(WRAP, ['transitionDuration'])).transitionDuration).toBe('0.12s, 0.12s');
		} finally {
			await page.close();
		}
	});
});

describe('where a popover goes', () => {
	const sides = ['bottom', 'top'] as const;
	const aligns = ['start', 'center', 'end'] as const;
	it.each(sides.flatMap((side) => aligns.map((align) => ({ side, align }))))('goes at the $side and lines up at the $align', async ({ side, align }) => {
		const page = await start({ side, align });
		try {
			await open(page);
			const { button, box, tip } = await places(page);
			expect(side === 'top' ? button.top - box.bottom : box.top - button.bottom).toBeCloseTo(8, 0);
			const off = { start: box.left - button.left, end: box.right - button.right, center: (box.left + box.right - button.left - button.right) / 2 };
			expect(off[align]).toBeCloseTo(0, 0);
			expect(tip.x).toBeCloseTo((button.left + button.right) / 2, 0);
			expect(tip.y).toBeCloseTo(side === 'top' ? box.bottom : box.top, 0);
		} finally {
			await page.close();
		}
	});

	it.each(sides.flatMap((side) => aligns.map((align) => ({ side, align }))))('queda en el mismo lugar si se abre mientras su botón regresa de la presión ($side, $align)', async ({ side, align }) => {
		/** Where the box and its arrow are from the button, opened with the button at `size` and seen once it is whole again. */
		const from = async (size: string) => {
			const page = await start({ side, align, x: '400', y: '400' });
			try {
				await page.raw.$eval(BUTTON, (one, size) => Object.assign((one as HTMLElement).style, { transition: 'none', scale: size }), size);
				await page.raw.$eval(BUTTON, (one) => (one as HTMLElement).click());
				await rest(page);
				await page.raw.$eval(BUTTON, (one) => ((one as HTMLElement).style.scale = ''));
				await page.quiet();
				const { button, box, tip } = await places(page);
				return { gap: side === 'top' ? button.top - box.bottom : box.top - button.bottom, left: box.left - button.left, tip: tip.x - button.left };
			} finally {
				await page.close();
			}
		};
		const still = await from('1');
		// The last of its way back: less than half a px is left
		const back = await from('.998');
		for (const key of ['gap', 'left', 'tip'] as const) expect(Math.abs(back[key] - still[key]), key).toBeLessThan(0.02);
	});

	it.each([
		{ side: 'bottom', y: '700', goes: 'top' },
		{ side: 'top', y: '10', goes: 'bottom' }
	])('goes to the other side when it does not fit at the $side, with its arrow', async ({ side, y, goes }) => {
		const page = await start({ side, y });
		try {
			await open(page);
			const { button, box, tip } = await places(page);
			expect(goes === 'top' ? button.top - box.bottom : box.top - button.bottom).toBeCloseTo(8, 0);
			expect(tip.y).toBeCloseTo(goes === 'top' ? box.bottom : box.top, 0);
		} finally {
			await page.close();
		}
	});

	it.each([
		{ width: 390, x: '16', align: 'end', left: 16 },
		{ width: 390, x: '290', align: 'start', right: 374 },
		{ width: 390, x: '16', align: 'center', left: 16 },
		{ width: 320, x: '100', align: 'end', left: 16, inside: 'long', right: 304 },
		{ width: 320, x: '16', align: 'end', left: 16, icon: '1' },
		{ width: 320, x: '260', align: 'end', right: 304, icon: '1' }
	])('stays 16 from the edges of a window of $width and still points at its button ($align at $x)', async ({ width, x, align, left, right, ...props }) => {
		const page = await start({ x, align, ...(props as Record<string, string>) }, { width, height: 700 });
		try {
			await open(page);
			const { button, box, tip } = await places(page);
			if (left !== undefined) expect(box.left).toBeCloseTo(left, 0);
			if (right !== undefined) expect(box.right).toBeCloseTo(right, 0);
			expect(tip.x).toBeCloseTo((button.left + button.right) / 2, 0);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('never makes the page wider while it is closed', async () => {
		const page = await start({ x: '290', align: 'start' }, { width: 1000 });
		try {
			const wider = () => page.raw.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
			expect(await wider()).toBe(0);
			await open(page);
			await page.raw.keyboard.press('Escape');
			await page.settled();
			await page.raw.setViewportSize({ width: 420, height: 700 });
			expect(await wider()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it.each(['clip', 'sheet'])('goes back to its box when the product closes it before it was seen, on a %s', async (box) => {
		const page = await start({ box });
		try {
			await page.settled();
			const seen = await page.raw.evaluate(async () => {
				const set = (window as unknown as { __open: (next: boolean) => void }).__open;
				const wrap = document.querySelector('.t-popover-wrap')!;
				await new Promise(requestAnimationFrame);
				set(true);
				// Placed, and with no frame in between
				for (let turn = 0; turn < 30; turn++) await null;
				const placed = wrap.matches(':popover-open.is-closed');
				set(false);
				await new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
				return [placed, wrap.hasAttribute('popover')];
			});
			expect(seen).toEqual([true, false]);
		} finally {
			await page.close();
		}
	});

	it('points at what it shares with a button wider than it', async () => {
		const page = await start({ wide: '500', x: '200' });
		try {
			await open(page);
			const { box, tip } = await places(page);
			expect(tip.x).toBeCloseTo((box.left + box.right) / 2, 0);
		} finally {
			await page.close();
		}
	});
});

describe('the size of a popover', () => {
	it.each([
		{ inside: 'text', width: 220 },
		{ inside: 'long', width: 320 }
	])('is $width wide with a content that is $inside', async ({ inside, width }) => {
		const page = await start({ inside });
		try {
			await open(page);
			expect((await page.rect(BOX)).width).toBeCloseTo(width, 0);
		} finally {
			await page.close();
		}
	});

	it.each(['page', 'plain', 'sheet', 'dialog'])('scrolls inside when it is taller than the window, whole next to its button, on a %s', async (box) => {
		const page = await start({ inside: 'tall', box, y: '40', x: '300' }, { height: 700 });
		try {
			await open(page);
			const { button, box: seen } = await places(page);
			expect(seen.top).toBeGreaterThanOrEqual(8 - 0.5);
			expect(seen.bottom).toBeLessThanOrEqual(692.5);
			expect(Math.min(Math.abs(seen.top - button.bottom - 8), Math.abs(button.top - seen.bottom - 8))).toBeLessThanOrEqual(1);
			const last = () => page.raw.evaluate(() => {
				const [body, last] = [document.querySelector('.t-popover-body')!, [...document.querySelectorAll('.t-popover-body>p')].at(-1)!];
				return last.getBoundingClientRect().bottom <= body.getBoundingClientRect().bottom + 0.5;
			});
			expect(await last()).toBe(false);
			// The keyboard reaches it, with nothing in it to stop at
			await expect.poll(() => page.raw.evaluate(() => document.activeElement!.className)).toBe('t-popover-body');
			await page.raw.keyboard.press('End');
			await expect.poll(last).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('scrolls with the wheel without moving the page behind it', async () => {
		const page = await start({ inside: 'tall', y: '40' }, { height: 700 });
		try {
			await open(page);
			const { box } = await places(page);
			await page.raw.mouse.move(box.left + 40, box.top + 80);
			for (let step = 0; step < 12; step++) await page.raw.mouse.wheel(0, 400);
			await expect.poll(() => page.raw.evaluate(() => document.querySelector('.t-popover-body')!.scrollTop > 300)).toBe(true);
			// Nor does the page move after the wheel
			await page.quiet();
			expect(await page.raw.evaluate(() => [scrollY, document.querySelector('.t-popover-body')!.scrollTop > 300])).toEqual([0, true]);
		} finally {
			await page.close();
		}
	});

	it('goes over its button, without its arrow, in a window with no room at either side of it', async () => {
		const page = await start({ inside: 'tall', zones: '1', y: '70' }, { height: 230 });
		try {
			await open(page);
			const box = await page.rect(BOX);
			expect(box.top).toBeGreaterThanOrEqual(7.5);
			expect(box.bottom).toBeLessThanOrEqual(222.5);
			expect((await page.rect('.t-popover-body')).height).toBeGreaterThanOrEqual(64);
			expect(await page.raw.locator(`${WRAP}:not(.is-closed) > .t-arrow`).count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('scrolls inside, next to its button and with its arrow, when it is only a few px taller than its room', async () => {
		const page = await start({ zones: '1', side: 'top', y: '190' }, { height: 420 });
		try {
			await open(page);
			const { button, box, tip } = await places(page);
			expect(button.top - box.bottom).toBeCloseTo(8, 0);
			expect(tip.y).toBeCloseTo(box.bottom, 0);
			expect(await page.raw.evaluate(() => { const body = document.querySelector('.t-popover-body')!; return body.scrollHeight - body.clientHeight; })).toBeGreaterThan(0);
		} finally {
			await page.close();
		}
	});

	it('stays next to its button when its content grows', async () => {
		const page = await start({ inside: 'lines', side: 'top' });
		try {
			await open(page);
			await page.raw.evaluate(() => (window as unknown as { __lines: (count: number) => void }).__lines(5));
			await expect.poll(async () => (await page.rect(BOX)).height).toBeGreaterThan(150);
			await expect.poll(async () => { const { button, box } = await places(page); return Math.round(button.top - box.bottom); }).toBe(8);
		} finally {
			await page.close();
		}
	});
});

describe('the head and the foot of a popover', () => {
	it('stay in sight while the content scrolls, with the arrow whole', async () => {
		const page = await start({ inside: 'tall', zones: '1', y: '40' }, { height: 700 });
		try {
			await open(page);
			const zones = async () => [await page.rect('.t-popover-head'), await page.rect('.t-popover-foot'), await page.rect('.t-popover-wrap > .t-arrow')];
			const before = await zones();
			await page.raw.evaluate(() => (document.querySelector('.t-popover-body')!.scrollTop = 500));
			expect(await zones()).toEqual(before);
			const box = await page.rect(BOX);
			expect(before[0].top).toBeCloseTo(box.top + 1, 0);
			expect(before[1].bottom).toBeCloseTo(box.bottom - 1, 0);
		} finally {
			await page.close();
		}
	});

	it('leave no room when they are not written', async () => {
		const page = await start({ inside: 'text' });
		try {
			await open(page);
			const [box, body] = [await page.rect(BOX), await page.rect('.t-popover-body')];
			expect([body.top - box.top, box.bottom - body.bottom].map(Math.round)).toEqual([1, 1]);
			expect(await page.raw.locator('.t-popover-head,.t-popover-foot').count()).toBe(0);
		} finally {
			await page.close();
		}
	});
});
