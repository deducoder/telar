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
				act();
				let moving: Animation[] = [];
				while (!moving.length) {
					await frame();
					moving = wrap.getAnimations();
				}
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

describe('a menu past the end of the page', () => {
	it('can be scrolled to while it is open', async () => {
		const page = await openFixture('MenuEndFixture', { width: 390, height: 220, props: { filler: '0' } });
		try {
			await open(page);
			expect(await opensUp(page)).toBe(false);
			expect((await page.rect('.t-menu')).bottom).toBeGreaterThan(220);
			// The menu is taller than this window: each of its two ends can be brought into it
			for (const [end, to] of [['top', 0], ['bottom', (await scrollHeight(page)) - 220]] as const) {
				await page.scrollTo(to);
				const edge = (await page.rect('.t-menu'))[end];
				expect(edge, end).toBeGreaterThanOrEqual(0);
				expect(edge, end).toBeLessThanOrEqual(220);
				expect(await page.attribute(TRIGGER, 'aria-expanded'), end).toBe('true');
				expect(await page.attribute('.t-menu-wrap', 'class'), end).not.toContain('is-closed');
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
