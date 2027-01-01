import { afterAll, describe, expect, it } from 'vitest';
import { during } from '../../../tests/browser/during';
import { closeHarness, currentEngine, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';

afterAll(closeHarness);

const BUTTON = 'button[aria-haspopup="dialog"]';
const WRAP = '.t-popover-wrap';

const start = (props: Record<string, string> = {}, options: OpenOptions = {}) => openFixture('PopoverFixture', { width: 390, height: 700, props: { x: '120', after: '1400', ...props }, ...options });
const open = async (page: FixturePage) => {
	await page.raw.locator(BUTTON).first().click();
	await page.raw.waitForFunction((wrap) => document.querySelector(`${wrap}:not(.is-closed)`)?.getAnimations().length === 0, WRAP);
	// What the box measures of itself when it opens is over
	await page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
};

interface Seen {
	/** Which side of its button the box is at, and how far from it. */
	side: 'over' | 'under';
	gap: number;
	/** How far the arrow is from the middle of its button. */
	arrow: number;
	height: number;
	/** The top of the button in the window. */
	at: number;
}

/**
 * Moves what scrolls (the page, or `holder`) by `step` px at a time, `times` times, and says where the box is after each one: at once, before any script answers
 * to the move, or once the frame of the move is drawn. It ends when the box closes.
 */
const moves = (page: FixturePage, holder: string | null, step: number, times: number, at: 'at once' | 'drawn') =>
	page.raw.evaluate(
		async ({ holder, step, times, now, button, wrap }) => {
			const frame = () => new Promise<void>((done) => requestAnimationFrame(() => setTimeout(done)));
			const box = document.querySelector<HTMLElement>(wrap)!;
			const seen: Seen[] = [];
			const styles = new Set<string>();
			for (let move = 0; move < times; move++) {
				if (holder) document.querySelector(holder)!.scrollTop += step;
				else window.scrollBy({ top: step, behavior: 'instant' });
				if (!now) await frame();
				if (box.classList.contains('is-closed')) break;
				const [piece, panel, arrow] = [document.querySelector(button)!, box.querySelector('.t-popover')!, box.querySelector(':scope > .t-arrow')!].map((one) => one.getBoundingClientRect());
				const over = panel.top < piece.top;
				seen.push({ side: over ? 'over' : 'under', gap: over ? piece.top - panel.bottom : panel.top - piece.bottom, arrow: (arrow.left + arrow.right - piece.left - piece.right) / 2, height: panel.height, at: piece.top });
				styles.add(box.style.cssText);
				if (now) await frame();
			}
			return { seen, styles: [...styles] };
		},
		{ holder, step, times, now: at === 'at once', button: BUTTON, wrap: WRAP }
	);

/** The box was at `side`, 8 from its button, with its arrow on it and its height, in every place it was seen. */
function still(seen: Seen[], side: string) {
	expect(new Set(seen.map((one) => one.side))).toEqual(new Set([side]));
	for (const one of seen) {
		expect(one.gap).toBeCloseTo(8, 1);
		expect(one.arrow).toBeCloseTo(0, 0);
	}
	expect(new Set(seen.map((one) => Math.round(one.height))).size).toBe(1);
}

describe('a popover while the page scrolls', () => {
	it.each(
		(['page', 'clip'] as const).flatMap((box) => [
			{ box, side: 'bottom', goes: 'under', step: 24, y: '600' },
			{ box, side: 'bottom', goes: 'under', step: -24, y: '600' },
			{ box, side: 'top', goes: 'over', step: 24, y: '600' },
			{ box, side: 'top', goes: 'over', step: -24, y: '600' }
		])
	)('keeps its side ($goes) and goes with its button, moved by the page and not by a script, in a $box that moves $step', async ({ box, side, goes, step, y }) => {
		const page = await start({ box, side, y });
		try {
			await page.scrollTo(300);
			await open(page);
			const { seen, styles } = await moves(page, null, step, 40, 'at once');
			still(seen, goes);
			expect(seen.length).toBeGreaterThan(8);
			expect(styles).toHaveLength(1);
		} finally {
			await page.close();
		}
	});

	it('closes when its button leaves the window, and not before', async () => {
		const page = await start({ y: '300' });
		try {
			await open(page);
			const { seen } = await moves(page, null, 16, 60, 'drawn');
			expect(seen.at(-1)!.at).toBeLessThan(0);
			expect(seen.length).toBeLessThan(30);
			expect(await page.raw.textContent('#open')).toBe('false');
		} finally {
			await page.close();
		}
	});

	it('goes with a button that a bar keeps in the window while the page scrolls', async () => {
		const page = await start({ box: 'clip', y: '20', after: '60' });
		try {
			await page.raw.evaluate(() => {
				const bar = document.getElementById('holds')!;
				bar.style.cssText += ';position:sticky;top:0';
				bar.insertAdjacentHTML('afterend', '<div style="height:2000px"></div>');
			});
			await page.scrollTo(200);
			await open(page);
			const { seen } = await moves(page, null, 24, 12, 'at once');
			still(seen, 'under');
			expect(new Set(seen.map((one) => Math.round(one.at))).size).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('stays open in a part of the page that takes no hand for a moment', async () => {
		const page = await start({ y: '300' });
		try {
			await open(page);
			await page.raw.evaluate(() => (document.querySelector<HTMLElement>('.telar')!.inert = true));
			expect((await moves(page, null, 8, 4, 'drawn')).seen).toHaveLength(4);
		} finally {
			await page.close();
		}
	});

	it('keeps its height when it scrolls inside', async () => {
		const page = await start({ inside: 'tall', box: 'clip', y: '500' });
		try {
			await page.scrollTo(300);
			await open(page);
			still((await moves(page, null, -16, 12, 'at once')).seen, 'under');
		} finally {
			await page.close();
		}
	});

	it('leaves no place of its own in the page once it is closed', async () => {
		const page = await start({ box: 'clip', y: '600' });
		try {
			await page.scrollTo(300);
			await open(page);
			await page.raw.keyboard.press('Escape');
			await expect.poll(() => page.raw.evaluate((wrap) => document.querySelector(wrap)!.hasAttribute('popover'), WRAP)).toBe(false);
			await open(page);
			still((await moves(page, null, 24, 4, 'at once')).seen, 'under');
		} finally {
			await page.close();
		}
	});
});

describe('a popover in what scrolls on its own', () => {
	it.each([
		{ box: 'plain', holder: '#holds', side: 'bottom', goes: 'under', step: 12 },
		{ box: 'plain', holder: '#holds', side: 'top', goes: 'over', step: -12 },
		{ box: 'sheet', holder: '.t-sheet>.body', side: 'bottom', goes: 'under', step: 12 },
		{ box: 'sheet', holder: '.t-sheet>.body', side: 'bottom', goes: 'under', step: -12 }
	])('keeps its side ($goes) and its distance in a $box that moves $step', async ({ box, holder, side, goes, step }) => {
		const page = await start({ box, side, y: '200', after: '1400' }, { height: box === 'plain' ? 420 : 700 });
		try {
			await page.raw.evaluate((from) => (document.querySelector(from)!.scrollTop = 40), holder);
			await open(page);
			const { seen } = await moves(page, holder, step, 60, 'drawn');
			still(seen, goes);
			expect(seen.length).toBeGreaterThan(2);
			// What holds it did move
			expect(Math.abs(seen[0].at - seen[2].at)).toBeCloseTo(24, 0);
		} finally {
			await page.close();
		}
	});
});

/** What an iPhone says of what is seen, in the hands of the test: a keyboard makes it shorter and the window stays, and it moves inside the window. */
const fake = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const seen = window.visualViewport!;
		const now = { height: seen.height, offsetTop: 0, scale: 1 };
		for (const one of ['height', 'offsetTop', 'scale'] as const) Object.defineProperty(seen, one, { get: () => now[one] });
		Object.assign(window, {
			__see: (next: Partial<typeof now>) => {
				Object.assign(now, next);
				for (const event of ['resize', 'scroll']) seen.dispatchEvent(new Event(event));
			}
		});
	});
const see = (page: FixturePage, next: { height?: number; offsetTop?: number; scale?: number }) =>
	page.raw.evaluate((next) => {
		(window as unknown as { __see: (next: object) => void }).__see(next);
		return new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
	}, next);

describe('a popover when its room changes', () => {
	const side = (page: FixturePage) => page.raw.evaluate(([button, box]) => (document.querySelector(box)!.getBoundingClientRect().top < document.querySelector(button)!.getBoundingClientRect().top ? 'over' : 'under'), [BUTTON, '.t-popover']);

	it.each(['page', 'clip', 'sheet'])('is in its place in the first frame in which its content is longer or shorter, with no error in the page, on a %s', async (box) => {
		const page = await start({ box, inside: 'lines', y: '100' });
		try {
			await open(page);
			await page.raw.evaluate(() => {
				const errors: string[] = ((window as unknown as { __errors: string[] }).__errors = []);
				addEventListener('error', (event) => errors.push(event.message));
			});
			const look = `() => {
				const [piece, panel] = ['${BUTTON}', '${WRAP} .t-popover'].map((one) => document.querySelector(one).getBoundingClientRect());
				return { gap: panel.top < piece.top ? piece.top - panel.bottom : panel.top - piece.bottom, over: Math.max(0, panel.bottom - innerHeight, -panel.top), height: Math.round(panel.height) };
			}`;
			// Every frame that is drawn with each content, and not the one it had before
			const seen: { gap: number; over: number; height: number }[][] = [];
			for (const lines of [60, 2, 5, 60, 61]) seen.push((await during<{ gap: number; over: number; height: number }>(page, `() => window.__lines(${lines})`, look, { drawn: true })).slice(1));
			const errors = await page.raw.evaluate(() => (window as unknown as { __errors: string[] }).__errors);
			expect(errors).toEqual([]);
			for (const one of seen.flat()) {
				expect(one.gap).toBeCloseTo(8, 1);
				expect(one.over).toBe(0);
			}
			// Each content has one height from its first frame
			for (const all of seen) expect(new Set(all.map((one) => one.height)).size).toBe(1);
			expect(seen[0][0].height).toBeGreaterThan(seen[1][0].height);
		} finally {
			await page.close();
		}
	});

	it.each(['page', 'clip'])('chooses its side again in a window that gets shorter, on a %s', async (box) => {
		const page = await start({ box, y: '400' });
		try {
			await open(page);
			expect(await side(page)).toBe('under');
			await page.raw.setViewportSize({ width: 390, height: 500 });
			await expect.poll(() => side(page)).toBe('over');
		} finally {
			await page.close();
		}
	});

	it('chooses it again when its content grows', async () => {
		const page = await start({ box: 'clip', y: '540', inside: 'lines' });
		try {
			await open(page);
			expect(await side(page)).toBe('under');
			await page.raw.evaluate(() => (window as unknown as { __lines: (count: number) => void }).__lines(8));
			await expect.poll(() => side(page)).toBe('over');
		} finally {
			await page.close();
		}
	});

	it.each(['page', 'clip', 'sheet'])('stays open with its field in sight and in focus when a keyboard takes part of the window, on a %s', async (box) => {
		const page = await start({ box, inside: 'field', zones: '1', y: '440' }, { touch: true });
		try {
			await fake(page);
			await open(page);
			await page.raw.locator('#name').tap();
			await see(page, { height: 380 });
			const field = () => page.rect('#name');
			await expect.poll(async () => (await field()).bottom).toBeLessThanOrEqual(380);
			expect((await field()).top).toBeGreaterThanOrEqual(0);
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('name');
			expect(await page.raw.textContent('#open')).toBe('true');
		} finally {
			await page.close();
		}
	});

	it('stays as it is while two fingers make the page bigger and move what is seen of it', async () => {
		const page = await start({ box: 'clip', y: '600' }, { touch: true });
		try {
			await fake(page);
			await page.scrollTo(300);
			await open(page);
			// Partly out of the window: another choice would take it to the other side
			await page.scrollTo(60);
			const style = () => page.attribute(WRAP, 'style');
			const before = await style();
			for (const scale of [1.005, 1.3, 2]) {
				await see(page, { scale, height: 700 / scale, offsetTop: 700 - 700 / scale });
				expect(await style()).toBe(before);
			}
		} finally {
			await page.close();
		}
	});
});

const frames = (page: FixturePage) => page.raw.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));

describe('a popover when a person scrolls', () => {
	const said = (page: FixturePage, id: string) => page.raw.textContent(`#${id}`);
	const isOpen = async (page: FixturePage) => (await said(page, 'open')) === 'true';
	/** The wheel over a point of the window. */
	const wheel = async (page: FixturePage, by: number, at = { x: 30, y: 640 }) => {
		await page.raw.mouse.move(at.x, at.y);
		await page.raw.mouse.wheel(0, by);
	};
	/** What holds the button, and how far it is scrolled. */
	const scrolled = (page: FixturePage, holder: string | null) => page.raw.evaluate((holder) => (holder ? document.querySelector(holder)!.scrollTop : scrollY), holder);
	const holders = [
		{ box: 'page', holder: null, at: { x: 30, y: 640 } },
		{ box: 'clip', holder: null, at: { x: 30, y: 640 } },
		{ box: 'plain', holder: '#holds', at: { x: 330, y: 200 } },
		{ box: 'sheet', holder: '.t-sheet>.body', at: { x: 30, y: 640 } }
	];

	it.each(holders)('closes as it starts, with the focus back in its button and nothing moved for it, in a $box', async ({ box, holder, at }) => {
		const page = await start({ box, y: box === 'plain' ? '20' : '300' });
		try {
			await open(page);
			await wheel(page, 40, at);
			await expect.poll(() => isOpen(page)).toBe(false);
			expect(await said(page, 'asked')).toBe('scroll');
			await expect.poll(() => page.raw.evaluate((button) => document.activeElement!.matches(button), BUTTON)).toBe(true);
			await page.settled();
			expect(await scrolled(page, holder)).toBeCloseTo(40, 0);
			expect(await page.raw.evaluate((wrap) => document.querySelector(wrap)!.classList.contains('is-closed'), WRAP)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('leaves the focus where the person took it', async () => {
		const page = await start({ y: '300', keep: 'outside' });
		try {
			await open(page);
			await page.raw.click('#before');
			expect(await isOpen(page)).toBe(true);
			await page.raw.evaluate(() => document.getElementById('before')!.focus());
			await wheel(page, 40);
			await expect.poll(() => isOpen(page)).toBe(false);
			await frames(page);
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('before');
		} finally {
			await page.close();
		}
	});

	it('stays with less than 4 px, or with a scroll that no person made', async () => {
		const page = await start({ y: '300' });
		try {
			await open(page);
			await wheel(page, 2);
			await expect.poll(() => scrolled(page, null)).toBe(2);
			await page.raw.waitForTimeout(400); // fixed wait: the gesture of the wheel is over
			await page.raw.evaluate(() => scrollBy({ top: 60, behavior: 'instant' }));
			await frames(page);
			expect([await isOpen(page), await said(page, 'asked')]).toEqual([true, '']);
		} finally {
			await page.close();
		}
	});

	it('stays while two fingers or the wheel with Control make the page bigger, though it moves', async () => {
		const page = await start({ y: '300' });
		try {
			await open(page);
			await page.raw.evaluate(async () => {
				const on = document.getElementById('empty')!;
				const pinch = (type: string, count: number) => on.dispatchEvent(Object.assign(new Event(type, { bubbles: true }), { touches: Array(count).fill({}) }));
				const move = () => new Promise<void>((done) => (scrollBy({ top: 30, behavior: 'instant' }), requestAnimationFrame(() => requestAnimationFrame(() => done()))));
				pinch('touchstart', 1);
				pinch('touchstart', 2);
				pinch('touchmove', 2);
				await move();
				pinch('touchend', 1);
				pinch('touchmove', 1);
				pinch('touchend', 0);
				on.dispatchEvent(new WheelEvent('wheel', { bubbles: true, ctrlKey: true, deltaY: 30 }));
				await move();
			});
			expect([await isOpen(page), await said(page, 'asked')]).toEqual([true, '']);
		} finally {
			await page.close();
		}
	});

	it('stays when a press on its field, still held, makes the browser bring it into sight', async () => {
		const page = await start({ y: '300', inside: 'field' });
		try {
			await open(page);
			await page.raw.evaluate(() => {
				const field = document.getElementById('name')!;
				field.blur();
				field.addEventListener('focus', () => scrollBy({ top: 80, behavior: 'instant' }));
			});
			await page.raw.hover('#name');
			await page.raw.mouse.down();
			await expect.poll(() => scrolled(page, null)).toBe(80);
			await frames(page);
			await page.raw.mouse.up();
			expect([await isOpen(page), await said(page, 'asked')]).toEqual([true, '']);
		} finally {
			await page.close();
		}
	});

	it('closes with the keys that scroll the page', async () => {
		const page = await start({ y: '300', inside: 'text' });
		try {
			await open(page);
			await page.raw.keyboard.press('PageDown');
			await expect.poll(() => isOpen(page)).toBe(false);
		} finally {
			await page.close();
		}
	});

	// Each engine scrolls with its own keys, and with the Mac ones only some of them
	const together = currentEngine() === 'webkit' ? ['Control+ArrowDown', 'Alt+ArrowDown', 'Meta+ArrowDown', 'Meta+ArrowUp'] : ['Control+End', 'Control+Home', 'Alt+ArrowDown', 'Alt+ArrowUp'];
	it.each(together)('closes with the keys that scroll the page together: %s', async (keys) => {
		const page = await start({ y: '900', inside: 'text' });
		try {
			await page.scrollTo(600);
			await open(page);
			await page.raw.keyboard.press(keys);
			await expect.poll(() => scrolled(page, null)).not.toBe(600);
			await expect.poll(() => isOpen(page)).toBe(false);
			expect(await said(page, 'asked')).toBe('scroll');
		} finally {
			await page.close();
		}
	});

	it('stays with the keys of a shortcut, though the page moves', async () => {
		const page = await start({ y: '300', inside: 'text' });
		try {
			await open(page);
			await page.raw.evaluate(async () => {
				const keys = [...['+', '-', '0', 'c', 'PageUp', 'PageDown', 'ArrowLeft', 'ArrowRight', ' '].map((key) => ({ key, ctrlKey: true })), ...['+', '-', '0', 'c'].map((key) => ({ key, metaKey: true })), ...['ArrowLeft', 'ArrowRight'].map((key) => ({ key, altKey: true }))];
				for (const one of keys) {
					document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { ...one, bubbles: true }));
					scrollBy({ top: 10, behavior: 'instant' });
					await new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
				}
			});
			expect([await scrolled(page, null), await isOpen(page), await said(page, 'asked')]).toEqual([150, true, '']);
		} finally {
			await page.close();
		}
	});

	it('stays while its own content scrolls, and at the end of it', async () => {
		const page = await start({ inside: 'tall', y: '40' });
		try {
			await open(page);
			const box = await page.rect('.t-popover-body');
			for (let turn = 0; turn < 8; turn++) await wheel(page, 600, { x: box.left + 60, y: box.top + 80 });
			await expect.poll(() => page.raw.evaluate(() => { const body = document.querySelector('.t-popover-body')!; return body.scrollHeight - body.clientHeight - body.scrollTop; })).toBeLessThan(1);
			await wheel(page, 600, { x: box.left + 60, y: box.top + 80 });
			await frames(page);
			expect([await isOpen(page), await scrolled(page, null)]).toEqual([true, 0]);
		} finally {
			await page.close();
		}
	});

	it.each([
		{ keep: '1', follow: '', asked: 'scroll' },
		{ keep: '', follow: '1', asked: '' }
	])('goes on open next to its button when the product keeps it (asked: "$asked")', async ({ keep, follow, asked }) => {
		const page = await start({ y: '300', keep, follow });
		try {
			await open(page);
			for (let turn = 0; turn < 6; turn++) {
				await wheel(page, 20);
				await frames(page);
			}
			await expect.poll(() => scrolled(page, null)).toBe(120);
			expect([await isOpen(page), await said(page, 'asked')]).toEqual([true, asked]);
			const [button, box] = [await page.rect(BUTTON), await page.rect('.t-popover')];
			expect(box.top - button.bottom).toBeCloseTo(8, 1);
			await page.raw.waitForTimeout(400); // fixed wait: the next turn of the wheel is another gesture
			await wheel(page, 20);
			await expect.poll(() => said(page, 'asked')).toBe(asked && `${asked} ${asked}`);
		} finally {
			await page.close();
		}
	});

	it.each([
		{ box: 'page', bar: 'top', step: 12, y: '300', holder: null },
		{ box: 'clip', bar: 'top', step: 12, y: '300', holder: null },
		{ box: 'clip', bar: 'bottom', step: -12, y: '700', holder: null },
		{ box: 'sheet', bar: 'top', step: 12, y: '300', holder: '.t-sheet>.body' },
		{ box: 'dialog', bar: 'top', step: 12, y: '300', holder: '.t-dialog-body' }
	])('is kept open only until a bar at the $bar covers its button, on a $box', async ({ box, bar, step, y, holder }) => {
		const page = await start({ box, bar, y, follow: '1' });
		try {
			await page.raw.evaluate(([holder, y]) => (holder ? document.querySelector(holder)! : document.scrollingElement!).scrollTop = y as number, [holder, bar === 'bottom' ? 400 : 0] as const);
			await open(page);
			const { seen } = await moves(page, holder, step, 80, 'drawn');
			expect(await isOpen(page)).toBe(false);
			const edge = await page.rect('#bar');
			const [button, height] = [seen.at(-1)!.at, (await page.rect(BUTTON)).height];
			// Something of its button was in sight until the end, and the next step left nothing
			if (bar === 'top') {
				expect(button + height).toBeGreaterThan(edge.bottom);
				expect(button + height - 2 * step).toBeLessThanOrEqual(edge.bottom + 2);
			} else {
				expect(button).toBeLessThan(edge.top);
				expect(button - 2 * step).toBeGreaterThanOrEqual(edge.top - 2);
			}
		} finally {
			await page.close();
		}
	});

	it.each([
		{ follow: '1', keep: '' },
		{ follow: '', keep: 'scroll' }
	])('stays while its button is under what a bar only paints out of its box, and not under what sticks out of it (prop: "$follow")', async ({ follow, keep }) => {
		const page = await start({ bar: 'top', y: '300', follow, keep });
		try {
			await page.raw.addStyleTag({ content: '#bar::after{content:"";position:absolute;top:100%;left:0;right:0;height:64px;background:linear-gradient(#0003,transparent)}' });
			await open(page);
			await wheel(page, 315);
			await expect.poll(() => scrolled(page, null)).toBe(315);
			await frames(page);
			const [button, bar] = [await page.rect(BUTTON), await page.rect('#bar')];
			// Whole under the shadow
			expect([button.top >= bar.bottom, button.bottom <= bar.bottom + 64]).toEqual([true, true]);
			expect(await isOpen(page)).toBe(true);
			await page.raw.evaluate(() => document.getElementById('bar')!.insertAdjacentHTML('beforeend', '<div style="position:absolute;top:100%;left:0;right:0;height:64px;background:gray"></div>'));
			await wheel(page, 1);
			await expect.poll(() => isOpen(page)).toBe(false);
		} finally {
			await page.close();
		}
	});
});

describe('a popover and a finger', () => {
	const said = (page: FixturePage, id: string) => page.raw.textContent(`#${id}`);
	const drag = async (page: FixturePage, x: number, y: number, by: number) => {
		const finger = await page.finger();
		await finger.down({ x, y });
		for (let step = 1; step <= 10; step++) await finger.move({ x, y: y + (by * step) / 10 });
		// fixed wait: how long the finger rests before it lifts, so the page does not go on
		for (let step = 0; step < 20; step++) {
			await finger.move({ x, y: y + by + (step % 2) });
			await page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(done)));
		}
		return finger;
	};

	// WebKit of Playwright scrolls with no finger
	it.runIf(currentEngine() === 'chromium').each([
		{ props: {}, asked: 'scroll', stays: false },
		{ props: { keep: '1' }, asked: 'scroll', stays: true },
		{ props: { follow: '1' }, asked: '', stays: true }
	])('is asked for the scroll, and not for a press out of it, once ($asked, stays: $stays)', async ({ props, asked, stays }) => {
		const page = await start({ y: '300', ...props }, { touch: true });
		try {
			await open(page);
			const finger = await drag(page, 40, 640, -60);
			await expect.poll(() => page.raw.evaluate(() => scrollY)).toBeGreaterThan(20);
			await finger.up();
			await frames(page);
			await expect.poll(() => said(page, 'open')).toBe(String(stays));
			expect(await said(page, 'asked')).toBe(asked);
			if (!stays) return;
			// Another finger, that only presses
			const press = await page.finger();
			await press.down({ x: 40, y: 640 });
			await press.up();
			await expect.poll(() => said(page, 'asked')).toBe(`${asked} outside`.trim());
		} finally {
			await page.close();
		}
	});

	it('closes as it lifts when it only presses', async () => {
		const page = await start({ y: '300' }, { touch: true });
		try {
			await open(page);
			const finger = await page.finger();
			await finger.down({ x: 40, y: 640 });
			expect(await said(page, 'open')).toBe('true');
			await finger.up();
			await expect.poll(() => said(page, 'open')).toBe('false');
			expect(await said(page, 'asked')).toBe('outside');
		} finally {
			await page.close();
		}
	});

	it.runIf(currentEngine() === 'chromium')('stays while the keyboard is open for a field of the box, and closes once it is not', async () => {
		const page = await start({ y: '300', inside: 'field' }, { touch: true });
		try {
			await fake(page);
			await open(page);
			await page.raw.tap('#name');
			await see(page, { height: 380 });
			await (await drag(page, 40, 640, -60)).up();
			await expect.poll(() => page.raw.evaluate(() => scrollY)).toBeGreaterThan(20);
			expect([await said(page, 'open'), await page.raw.evaluate(() => document.activeElement!.id)]).toEqual(['true', 'name']);
			await see(page, { height: 700 });
			await (await drag(page, 40, 640, -60)).up();
			await expect.poll(() => said(page, 'open')).toBe('false');
		} finally {
			await page.close();
		}
	});

	it.runIf(currentEngine() === 'chromium')('stays when the browser brings its field into sight', async () => {
		const page = await start({ y: '300', inside: 'field' }, { touch: true });
		try {
			await open(page);
			await page.raw.evaluate(() => {
				const field = document.getElementById('name')!;
				field.blur();
				field.addEventListener('focus', () => scrollBy({ top: 80, behavior: 'instant' }));
			});
			await page.raw.tap('#name');
			await expect.poll(() => page.raw.evaluate(() => scrollY)).toBe(80);
			expect([await said(page, 'open'), await said(page, 'asked')]).toEqual(['true', '']);
		} finally {
			await page.close();
		}
	});
});
