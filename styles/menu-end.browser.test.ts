import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

const TRIGGER = 'button[aria-haspopup="menu"]';
// Nothing of the menu is still on its way, neither its movement nor what waits for the end of it
const rest = (page: Page) => page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap')!.getAnimations({ subtree: true }).length === 0);
const open = async (page: Page) => {
	await page.raw.click(TRIGGER);
	await page.raw.waitForFunction(() => !document.querySelector('.t-menu-wrap')!.classList.contains('is-closed'));
	await rest(page);
};
const opensUp = async (page: Page) => (await page.attribute('.t-menu-wrap', 'class'))!.includes('t-menu-wrap--up');
const scrollHeight = (page: Page) => page.raw.evaluate(() => document.scrollingElement!.scrollHeight);

interface Frame {
	phase: string;
	time: number;
	opacity: number;
	visibility: string;
	/** How far the menu is from its open place: the panel, and the `translate` of the movement. */
	top: number;
	left: number;
	move: number;
}

/** The frames of opening, closing and opening again half way through closing, each held at a time of its own. */
async function frames(page: Page) {
	await open(page);
	const placed = await page.rect('.t-menu');
	const up = await opensUp(page);
	await page.raw.keyboard.press('Escape');
	await rest(page);
	const all = await page.raw.evaluate(
		async ({ top, left }) => {
			const wrap = document.querySelector<HTMLElement>('.t-menu-wrap')!;
			const panel = document.querySelector<HTMLElement>('.t-menu')!;
			const button = document.querySelector<HTMLElement>('[aria-haspopup="menu"]')!;
			const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
			const seen: Frame[] = [];
			const held = async (phase: string, act: () => void, times: number[]) => {
				// Taken as they are born, when the menu changes: on a slow machine they can end before its next frame
				const before = new Set(wrap.getAnimations());
				const moving = await new Promise<Animation[]>((born) => {
					const look = () => {
						const now = wrap.getAnimations().filter((one) => !before.has(one));
						if (!now.length) return;
						changes.disconnect();
						born(now);
					};
					const changes = new MutationObserver(look);
					changes.observe(wrap, { attributes: true });
					act();
				});
				moving.forEach((one) => one.pause());
				for (const time of times) {
					moving.forEach((one) => (one.currentTime = time));
					const style = getComputedStyle(wrap);
					const box = panel.getBoundingClientRect();
					const move = Number(style.translate.split(' ')[1]?.replace('px', '') ?? 0);
					seen.push({ phase, time, opacity: Number(style.opacity), visibility: style.visibility, top: box.top - top, left: box.left - left, move });
				}
			};
			const escape = () => document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
			const finish = () => wrap.getAnimations().forEach((one) => one.finish());
			const whole = [0, 20, 40, 75, 100, 140];
			await held('opening', () => button.click(), whole);
			finish();
			await frame();
			await held('closing', escape, whole);
			finish();
			await frame();
			await held('opening', () => button.click(), whole);
			finish();
			await frame();
			await held('closing', escape, [20, 75]);
			await held('reopening', () => button.click(), whole);
			return seen;
		},
		{ top: placed.top, left: placed.left }
	);
	return { up, all };
}

/** The frames of the first opening since the page was drawn, by its button or by the product through `open`, and where it ends. */
async function firstOpening(page: Page, by: 'button' | 'open') {
	return page.raw.evaluate(async (by) => {
		const wrap = document.querySelector<HTMLElement>('.t-menu-wrap')!;
		const panel = document.querySelector<HTMLElement>('.t-menu')!;
		const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
		if (by === 'button') document.querySelector<HTMLElement>('[aria-haspopup="menu"]')!.click();
		else (window as unknown as { __open: (value: boolean) => void }).__open(true);
		// The product's opening places the menu while it is still closed: what moves before it is shown is not the opening
		let moving: Animation[] = [];
		while (wrap.classList.contains('is-closed') || !moving.length) {
			await frame();
			moving = wrap.getAnimations();
		}
		moving.forEach((one) => one.pause());
		const held = [0, 20, 40, 75, 100, 140].map((time) => {
			moving.forEach((one) => (one.currentTime = time));
			const style = getComputedStyle(wrap);
			const box = panel.getBoundingClientRect();
			return { time, visibility: style.visibility, move: Number(style.translate.split(' ')[1]?.replace('px', '') ?? 0), top: box.top, left: box.left };
		});
		moving.forEach((one) => one.finish());
		await frame();
		const placed = panel.getBoundingClientRect();
		return { held, up: wrap.classList.contains('t-menu-wrap--up'), top: placed.top, left: placed.left };
	}, by);
}

describe('the first opening of a menu', () => {
	const ways = (['button', 'open'] as const).flatMap((by) =>
		[
			{ side: 'under', scroll: 500, up: false },
			{ side: 'over', scroll: 0, up: true }
		].flatMap((place) => [false, true].map((reducedMotion) => ({ ...place, by, reducedMotion, motion: reducedMotion ? 'less motion' : 'motion', how: by === 'button' ? 'its button' : '`open`' })))
	);

	it.each(ways)('comes from 8 px away to $side its button, opened by $how ($motion)', async ({ by, scroll, up, reducedMotion }) => {
		const page = await openFixture('MenuEndFixture', { width: 390, height: 844, reducedMotion, props: { at: 'mid', filler: '600', more: '1200' } });
		try {
			await page.scrollTo(scroll);
			const run = await firstOpening(page, by);
			expect(run.up).toBe(up);
			expect(run.held[0].move).toBe(reducedMotion ? 0 : up ? 8 : -8);
			for (const one of run.held) {
				const at = `at ${one.time} ms`;
				expect(one.visibility, at).toBe('visible');
				expect(one.top - one.move, at).toBeCloseTo(run.top, 1);
				expect(one.left, at).toBeCloseTo(run.left, 1);
			}
		} finally {
			await page.close();
		}
	});
});

describe('a menu taller than its window, at the end of the page', () => {
	it('is whole in the window with its button, does not make the page longer and scrolls inside to every option', async () => {
		const page = await openFixture('MenuEndFixture', { width: 390, height: 220, props: { filler: '0' } });
		try {
			await open(page);
			expect(await opensUp(page)).toBe(false);
			const inside = async (selector: string) => {
				const { top, bottom } = await page.rect(selector);
				expect(top, selector).toBeGreaterThanOrEqual(0);
				expect(bottom, selector).toBeLessThanOrEqual(220);
			};
			await inside(TRIGGER);
			await inside('.t-menu');
			expect((await page.rect('.t-menu')).top - (await page.rect(TRIGGER)).bottom).toBeCloseTo(8, 0);
			expect(await scrollHeight(page)).toBe(220);
			// Its first and its last option, each in sight inside the menu
			for (const [name, to] of [['Rename', -1000], ['Remove', 1000]] as const) {
				const { left, top } = await page.rect('.t-menu');
				await page.raw.mouse.move(left + 40, top + 40);
				await page.raw.mouse.wheel(0, to);
				await expect
					.poll(() =>
						page.raw.evaluate((name) => {
							const menu = document.querySelector('.t-menu')!.getBoundingClientRect();
							const option = [...document.querySelectorAll('.t-menu [role="menuitem"]')].find((one) => one.textContent!.trim() === name)!.getBoundingClientRect();
							return option.top >= menu.top && option.bottom <= menu.bottom;
						}, name)
					)
					.toBe(true);
				expect(await page.attribute(TRIGGER, 'aria-expanded'), name).toBe('true');
				expect(await page.attribute('.t-menu-wrap', 'class'), name).not.toContain('is-closed');
			}
		} finally {
			await page.close();
		}
	});
});

describe('a menu while it can be seen', () => {
	const places = [
		{ name: 'under its button', props: {}, scroll: 500, up: false },
		{ name: 'centered under its button', props: { center: '1' }, scroll: 500, up: false },
		{ name: 'over its button', props: {}, scroll: 0, up: true }
	];
	const cases = places.flatMap((place) => [false, true].map((reducedMotion) => ({ ...place, reducedMotion, motion: reducedMotion ? 'less motion' : 'motion' })));

	it.each(cases)('stays in its place $name, only 8 px away as it moves, opening, closing and opening again ($motion)', async ({ props, scroll, up, reducedMotion }) => {
		const page = await openFixture('MenuEndFixture', { width: 390, height: 844, reducedMotion, props: { at: 'mid', filler: '600', more: '1200', ...props } });
		try {
			await page.scrollTo(scroll);
			const run = await frames(page);
			expect(run.up).toBe(up);
			// The first frame of an opening is read too, though nothing shows in it yet: the menu is already on its way from its own place
			const seen = run.all.filter((one) => one.visibility === 'visible' && (one.opacity > 0 || one.time === 0));
			expect(new Set(seen.map((one) => one.phase))).toEqual(new Set(['opening', 'closing', 'reopening']));
			for (const one of seen) {
				const at = `${one.phase} at ${one.time} ms`;
				expect(one.top - one.move, at).toBeCloseTo(0, 1);
				expect(one.left, at).toBeCloseTo(0, 1);
				expect(Math.abs(one.move), at).toBeLessThanOrEqual(8);
				if (reducedMotion) expect(one.move, at).toBe(0);
			}
		} finally {
			await page.close();
		}
	});
});

// How far the page goes on under the last thing in it
const under = (page: Page) => page.raw.evaluate(() => document.scrollingElement!.scrollHeight - (document.querySelector('#last')!.getBoundingClientRect().bottom + window.scrollY));

const motions = [
	{ reducedMotion: false, motion: 'motion' },
	{ reducedMotion: true, motion: 'less motion' }
];

describe('a closed menu at the end of a page', () => {
	const places = [
		{ name: 'in the last card', props: {} },
		{ name: 'alone', props: { at: 'loose' } },
		{ name: 'alone and centered', props: { at: 'loose', center: '1' } }
	];
	const widths = [
		{ width: 390, height: 844 },
		{ width: 1280, height: 800 }
	];
	const cases = places.flatMap((place) => widths.flatMap((size) => motions.map((motion) => ({ ...place, ...size, ...motion }))));

	it.each(cases)('adds nothing under a menu $name, $width px wide ($motion)', async ({ props, width, height, reducedMotion }) => {
		const page = await openFixture('MenuEndFixture', { width, height, reducedMotion, props });
		try {
			await rest(page);
			expect(await under(page)).toBeCloseTo(0, 0);
		} finally {
			await page.close();
		}
	});

	const heights = [
		{ size: 'that scrolls inside', height: 220, tall: true },
		{ size: 'that is whole', height: 400, tall: false }
	].flatMap((size) => motions.map((motion) => ({ ...size, ...motion })));

	it.each(heights)('adds nothing again once a menu $size under the end of the content is closed by the product ($motion)', async ({ height, tall, reducedMotion }) => {
		const page = await openFixture('MenuEndFixture', { width: 390, height, reducedMotion, props: { filler: '0' } });
		const set = (value: boolean) => page.raw.evaluate((value) => (window as unknown as { __open: (value: boolean) => void }).__open(value), value);
		try {
			await set(true);
			await page.raw.waitForFunction(() => !document.querySelector('.t-menu-wrap')!.classList.contains('is-closed'));
			await rest(page);
			expect(await opensUp(page)).toBe(false);
			expect((await page.attribute('.t-menu', 'class'))!.includes('is-tall')).toBe(tall);
			// It goes past the last thing of the page, and not past the window
			const menu = await page.rect('.t-menu');
			expect(menu.bottom).toBeGreaterThan((await page.rect('#last')).bottom);
			expect(menu.bottom).toBeLessThanOrEqual(height);
			expect(await scrollHeight(page)).toBe(height);
			await set(false);
			await page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap')!.classList.contains('is-closed'));
			await rest(page);
			// In a window as low as the content, what a closed menu adds is seen
			await page.raw.setViewportSize({ width: 390, height: 90 });
			await expect.poll(() => page.raw.evaluate(() => window.innerHeight)).toBe(90);
			expect(await scrollHeight(page)).toBe(90);
		} finally {
			await page.close();
		}
	});

	// A short window, where the menu opens downward past the last thing in it, and a long page, where it opens upward at its end
	const cycles = [
		{ name: 'that opens downward', window: 220, props: { filler: '0' }, up: false, start: false },
		{ name: 'at the left edge', window: 220, props: { at: 'loose', side: 'left', filler: '0' }, up: false, start: true },
		{ name: 'that opens upward', window: 844, props: {}, up: true, start: false }
	].flatMap((page) => [390, 1280].flatMap((width) => ['its button', 'Escape'].map((closer) => ({ ...page, width, closer }))));

	it.each(cycles)('adds nothing again once a menu $name is closed with $closer, $width px wide', async ({ window: height, props, width, closer, up, start }) => {
		const page = await openFixture('MenuEndFixture', { width, height, props });
		// Where the content of the page ends, and never less than the window: the page scrolls no further
		const end = () => page.raw.evaluate(() => Math.max(window.innerHeight, document.querySelector('#last')!.getBoundingClientRect().bottom + window.scrollY));
		try {
			// The button at the bottom of the window on a long page; a short one does not scroll to it
			await page.scrollTo(Math.max(0, Math.round((await end()) - height)));
			await open(page);
			expect(await opensUp(page)).toBe(up);
			expect((await page.attribute('.t-menu-wrap', 'class'))!.includes('t-menu-wrap--start')).toBe(start);
			if (closer === 'Escape') await page.raw.keyboard.press('Escape');
			else await page.raw.click(TRIGGER);
			await page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap')!.classList.contains('is-closed'));
			await rest(page);
			expect((await page.attribute('.t-menu-wrap', 'class'))!.includes('t-menu-wrap--start')).toBe(start);
			expect(await scrollHeight(page)).toBeCloseTo(await end(), 0);
		} finally {
			await page.close();
		}
	});

	const sheets = [
		{ width: 390, height: 844 },
		{ width: 1280, height: 800 }
	].flatMap((size) => motions.map((motion) => ({ ...size, ...motion })));

	it.each(sheets)('adds nothing under a menu at the end of a sheet, $width px wide ($motion)', async ({ width, height, reducedMotion }) => {
		const page = await openFixture('MenuEndFixture', { width, height, reducedMotion, props: { at: 'sheet' } });
		try {
			await page.raw.waitForSelector('.t-sheet>.body .t-menu-wrap', { state: 'attached' });
			await rest(page);
			const added = await page.raw.evaluate(() => {
				const body = document.querySelector('.t-sheet>.body')!;
				const wrap = document.querySelector<HTMLElement>('.t-menu-wrap')!;
				const whole = body.scrollHeight;
				wrap.style.display = 'none';
				const without = body.scrollHeight;
				wrap.style.display = '';
				return whole - without;
			});
			expect(added).toBe(0);
		} finally {
			await page.close();
		}
	});
});
