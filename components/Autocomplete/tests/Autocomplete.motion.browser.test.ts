import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const field = '#city';
const shown = (page: FixturePage) => page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap:not(.is-closed)')?.getAnimations({ subtree: true }).length === 0);

/**
 * What moves a menu as it arrives or leaves: each property, how long it takes, its curve and from where to where. And whether it is whole
 * on its way: what it measures in each frame, and anything that would cut it or change its size.
 */
const moves = (page: FixturePage) =>
	page.raw.evaluate(async () => {
		const wrap = document.querySelector('.t-menu-wrap')!;
		const panel = wrap.querySelector<HTMLElement>('.t-menu')!;
		for (let tries = 0; tries < 20 && !wrap.getAnimations().length; tries++) await new Promise(requestAnimationFrame);
		const all = wrap.getAnimations({ subtree: true });
		const how = Object.fromEntries(
			all
				.filter((one) => ['opacity', 'translate', 'scale', 'clipPath', 'height'].includes((one as CSSTransition).transitionProperty))
				.map((one) => {
					const { duration, easing } = one.effect!.getTiming();
					const name = (one as CSSTransition).transitionProperty;
					return [name, [duration, easing, ...(one.effect as KeyframeEffect).getKeyframes().map((frame) => frame[name])]];
				})
		);
		const sizes = new Set<string>();
		const cuts = new Set<string>();
		while (all.some((one) => one.playState === 'running') && wrap.isConnected) {
			sizes.add(`${panel.getBoundingClientRect().width} ${Math.round(panel.getBoundingClientRect().height * 100) / 100}`);
			for (const one of [wrap, panel, ...panel.querySelectorAll('*')]) {
				const { clipPath, scale } = getComputedStyle(one);
				if (clipPath !== 'none' || scale !== 'none') cuts.add(`${one.className}: ${clipPath} ${scale}`);
			}
			await new Promise(requestAnimationFrame);
		}
		return { how, sizes: [...sizes], cuts: [...cuts] };
	});

describe('the list of an Autocomplete arrives and leaves as a menu', () => {
	/** How the Menu of Telar does it, on the same side of what opens it. */
	async function menu(place: string) {
		const page = await openFixture('MenuFixture', { width: 390, height: 760, touch: true, props: { place } });
		try {
			await page.raw.tap('button[aria-haspopup="menu"]');
			const { how: arrives } = await moves(page);
			await shown(page);
			const [button, panel] = [await page.rect('button[aria-haspopup="menu"]'), await page.rect('.t-menu')];
			await page.raw.keyboard.press('Escape');
			return { arrives, leaves: (await moves(page)).how, gap: Math.round(Math.max(panel.top - button.bottom, button.top - panel.bottom)) };
		} finally {
			await page.close();
		}
	}

	it.each([
		['under', '0', 'top'],
		['over', '560', 'bottom']
	])('%s its field: from as far, in the same time and with the same curve, whole all the way, and leaves faster', async (_, top, place) => {
		const wanted = await menu(place);
		const page = await openFixture('AutocompleteFixture', { width: 390, height: 760, touch: true, props: { top } });
		try {
			await page.raw.tap(field);
			const arrives = await moves(page);
			await shown(page);
			const [box, panel] = [await page.rect(field), await page.rect('.t-menu')];
			const size = [`${panel.width} ${Math.round(panel.height * 100) / 100}`];
			await page.raw.keyboard.press('Escape');
			const leaves = await moves(page);
			expect(Object.keys(arrives.how).sort()).toEqual(['opacity', 'translate']);
			expect({ arrives: arrives.how, leaves: leaves.how, gap: Math.round(Math.max(panel.top - box.bottom, box.top - panel.bottom)) }).toEqual(wanted);
			expect(Number(leaves.how.translate[0])).toBeLessThan(Number(arrives.how.translate[0]));
			for (const { sizes, cuts } of [arrives, leaves]) expect({ sizes, cuts }).toEqual({ sizes: size, cuts: [] });
		} finally {
			await page.close();
		}
	});

	it('without a distance for who asked for less motion', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 390, height: 760, touch: true, reducedMotion: true });
		try {
			await page.raw.tap(field);
			expect(Object.keys((await moves(page)).how)).toEqual(['opacity']);
		} finally {
			await page.close();
		}
	});
});

type Seen = Awaited<ReturnType<typeof record>>;
/** Its line, of 1, goes all around it in every frame, and its corners are those it has at rest. */
function drawn({ seen, corner }: Seen) {
	expect(corner).toBeGreaterThan(1);
	const round = seen.flatMap((one) => (one.round ? [one.round] : []));
	expect(round.length).toBeGreaterThan(3);
	for (const one of round) expect(one).toEqual([corner, corner - 1]);
	for (const { line } of seen) for (const one of line) expect(one).toBeCloseTo(1, 1);
}

/**
 * Types one more text and reads, step by step, how much of the list is seen, where its two edges are and what is animated. The test moves
 * the clock, a sixtieth of a second each step: a slow machine draws too few frames to read them as they come. What has not ended stays where it is.
 */
const record = (page: FixturePage, text: string, frames = 30) =>
	page.raw.evaluate(
		async ({ text, frames }) => {
			const input = document.querySelector<HTMLInputElement>('#city')!;
			const wrap = document.querySelector('.t-menu-wrap')!;
			const [shadow, panel] = [wrap.querySelector<HTMLElement>('.t-menu-shadow')!, wrap.querySelector<HTMLElement>('.t-menu')!];
			input.value = text;
			input.dispatchEvent(new InputEvent('input', { bubbles: true }));
			const seen: { top: number; bottom: number; shadow: [number, number]; rows: number; apart: boolean; line: [number, number]; round?: [number, number] }[] = [];
			const fill = panel.querySelector<HTMLElement>('.t-menu-fill')!;
			const inset = (one: Element) => {
				const cut = getComputedStyle(one).clipPath.match(/inset\(([\d.e-]+)px(?: [\d.e-]+(?:px)?(?: ([\d.e-]+)px)?)?.*?(?:round ([\d.]+)px)?\)/);
				const { top, bottom } = one.getBoundingClientRect();
				return { top: top + Number(cut?.[1] ?? 0), bottom: bottom - Number(cut?.[2] ?? cut?.[1] ?? 0), round: cut ? Number(cut[3] ?? 0) : undefined };
			};
			const all = await Promise.resolve().then(() => panel.getAnimations({ subtree: true }).concat(shadow.getAnimations()));
			for (const one of all) one.pause();
			const moving = all.map((one) => ({ duration: one.effect!.getTiming().duration, easing: one.effect!.getTiming().easing, properties: Object.keys((one.effect as KeyframeEffect).getKeyframes()[0]).filter((name) => !['offset', 'computedOffset', 'easing', 'composite'].includes(name)) }));
			for (let at = 0; at < frames; at++) {
				for (const one of all) {
					if (one.playState !== 'paused') continue;
					if ((at * 1000) / 60 >= Number(one.effect!.getComputedTiming().endTime)) one.finish();
					else one.currentTime = (at * 1000) / 60;
				}
				const [edge, inner] = [inset(panel), inset(fill)];
				const { top, bottom } = shadow.getBoundingClientRect();
				const going = [...panel.getAnimations({ subtree: true }), ...shadow.getAnimations()].map((one) => one.effect!.getComputedTiming().progress);
				seen.push({ apart: new Set(going).size > 1, top: edge.top, bottom: edge.bottom, line: [inner.top - edge.top, edge.bottom - inner.bottom], round: edge.round === undefined ? undefined : [edge.round, inner.round!], shadow: [top, bottom], rows: wrap.querySelectorAll('[role="option"]').length });
				await new Promise(requestAnimationFrame);
			}
			return { moving, corner: parseFloat(getComputedStyle(panel).borderRadius), seen, height: panel.style.height, left: panel.getAnimations().length };
		},
		{ text, frames }
	);

describe('the list of an Autocomplete when its options change', () => {
	const open = async (props: Record<string, string> = {}, reducedMotion = false) => {
		const page = await openFixture('AutocompleteFixture', { width: 390, height: 760, touch: true, reducedMotion, props });
		await page.raw.tap(field);
		await shown(page);
		return page;
	};

	it.each([
		['shorter', '', 'com', 238, 62],
		['taller', 'com', 'san', 62, 194]
	])('moves its lower edge with its corners, its line and its shadow, %s, and its options change at once', async (_, first, then, from, to) => {
		const page = await open();
		try {
			if (first) await record(page, first);
			const read = await record(page, then);
			const { moving, seen, height, left } = read;
			drawn(read);
			expect(moving).toHaveLength(3);
			for (const one of moving) expect(one).toMatchObject({ duration: 200, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
			expect(new Set(moving.flatMap((one) => one.properties))).toEqual(new Set(['clipPath', 'transform']));
			const tall = seen.map((one) => one.bottom - one.top);
			expect(new Set(seen.map((one) => one.top)).size).toBe(1);
			expect(tall[0]).toBeGreaterThanOrEqual(Math.min(from, to) - 0.5);
			expect(tall.at(-1)).toBeCloseTo(to, 0);
			expect(tall.some((one) => Math.abs(one - from) > 2 && Math.abs(one - to) > 2)).toBe(true);
			for (let at = 1; at < tall.length; at++) expect(Math.sign(to - from) * (tall[at] - tall[at - 1])).toBeGreaterThanOrEqual(-0.5);
			// The three go at once. WebKit measures the shadow a moment after the clip, when it has moved a little more
			expect(seen.some((one) => one.apart)).toBe(false);
			for (const one of seen) expect(Math.abs(one.shadow[1] - one.bottom)).toBeLessThan(8);
			expect(Math.abs(seen.at(-1)!.shadow[1] - seen.at(-1)!.bottom)).toBeLessThan(1.5);
			expect(new Set(seen.map((one) => one.rows)).size).toBe(1);
			expect([height, left]).toEqual(['', 0]);
		} finally {
			await page.close();
		}
	});

	it('moves its upper edge when it is over its field, which it never leaves', async () => {
		const page = await open({ top: '560' });
		try {
			const read = await record(page, 'com');
			const { seen } = read;
			drawn(read);
			const box = await page.rect(field);
			for (const one of seen) expect(Math.abs(box.top - 8 - one.bottom)).toBeLessThan(0.6);
			expect(seen.some((one) => one.apart)).toBe(false);
			for (const one of seen) expect(Math.abs(one.shadow[0] - one.top)).toBeLessThan(8);
			expect(Math.abs(seen.at(-1)!.shadow[0] - seen.at(-1)!.top)).toBeLessThan(1.5);
			const tall = seen.map((one) => one.bottom - one.top);
			expect(tall.some((one) => one > 64 && one < 236)).toBe(true);
			expect(tall.at(-1)).toBeCloseTo(62, 0);
		} finally {
			await page.close();
		}
	});

	it.each(['200ms', '350ms'])('takes the time of --motion-base, also when it is %s', async (time) => {
		const page = await open();
		try {
			await page.raw.evaluate((time) => document.querySelector<HTMLElement>('.telar')!.style.setProperty('--motion-base', time), time);
			const { moving } = await record(page, 'com', 1);
			expect(moving.map((one) => one.duration)).toEqual(Array(3).fill(parseFloat(time)));
		} finally {
			await page.close();
		}
	});

	it('goes on from where it is when the options change again on the way', async () => {
		const page = await open();
		try {
			// Slow, so what a browser takes between one step and the next is a small part of the way
			await page.raw.evaluate(() => document.querySelector<HTMLElement>('.telar')!.style.setProperty('--motion-base', '1500ms'));
			const tall = (one: Seen['seen'][number]) => one.bottom - one.top;
			const way = tall((await record(page, 'com', 12)).seen.at(-1)!);
			// It is far from both ends: 238 and 62
			expect(way).toBeLessThan(195);
			expect(way).toBeGreaterThan(105);
			const back = (await record(page, '', 12)).seen.map(tall);
			expect(back[0]).toBeLessThan(230);
			expect(Math.abs(back[0] - way)).toBeLessThan(40);
			for (let at = 1; at < back.length; at++) expect(back[at]).toBeGreaterThanOrEqual(back[at - 1] - 0.5);
			expect(back.at(-1)! - back[0]).toBeGreaterThan(5);
		} finally {
			await page.close();
		}
	});

	it('moves nothing when it is as tall as before, nor for who asked for less motion', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 390, height: 760, touch: true });
		try {
			await page.raw.tap(field);
			await shown(page);
			expect((await record(page, 'a', 2)).moving).toEqual([]);
		} finally {
			await page.close();
		}
		const still = await open({}, true);
		try {
			const { moving, seen } = await record(still, 'com', 2);
			expect([moving, seen[0].bottom - seen[0].top]).toEqual([[], 62]);
		} finally {
			await still.close();
		}
	});
});
