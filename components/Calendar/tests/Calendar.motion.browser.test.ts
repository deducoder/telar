import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** Each movement the page starts: what moves, from where to where, how long, and what the calendar said and showed at that moment. */
interface Move {
	part: string;
	from: string;
	to: string;
	duration: number;
	easing: string;
	title: string;
	cells: number;
}

/** Notes every movement from now on, before it is drawn. */
const listen = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const moves: unknown[] = ((window as unknown as { __moves: unknown[] }).__moves = []);
		const animate = Element.prototype.animate;
		Element.prototype.animate = function (frames, options) {
			const [from, to] = (frames as Keyframe[]).map((one) => `${one.opacity} ${one.transform ?? 'still'}`);
			const { duration, easing } = options as KeyframeAnimationOptions;
			moves.push({ part: this.classList[0], from, to, duration, easing, title: document.querySelector('.t-cal-title')!.textContent!.trim(), cells: document.querySelectorAll('[role="gridcell"]').length });
			return animate.call(this, frames, options);
		};
	});
const moves = async (page: FixturePage, count: number) => {
	await page.raw.waitForFunction((count) => (window as unknown as { __moves: unknown[] }).__moves.length >= count, count);
	await page.raw.waitForFunction(() => document.querySelector('.t-cal')!.getAnimations({ subtree: true }).every((one) => one instanceof CSSTransition));
	return page.raw.evaluate(() => (window as unknown as { __moves: Move[] }).__moves.splice(0));
};
const press = (page: FixturePage, text: string) => page.raw.locator('.t-cal-body button', { hasText: text }).click();
/** How far and for how long a section of a sheet moves, read from the tokens of the page. */
const tokens = async (page: FixturePage) => {
	const [reach, fast, base] = await Promise.all(['--move-reveal', '--motion-fast', '--motion-base'].map((name) => page.variable('.telar', name)));
	const time = (value: string) => parseFloat(value) * (value.trim().endsWith('ms') ? 1 : 1000);
	return { reach: parseFloat(reach), fast: time(fast), base: time(base) };
};
type Tokens = Awaited<ReturnType<typeof tokens>>;
/** What leaves and what comes, in `side`: 1 goes on and -1 goes back. */
const both = ({ reach, fast, base }: Tokens, side: number, from: [string, number], to: [string, number]) => {
	const out = { from: '1 none', to: `0 translateX(${-reach * side}px)`, duration: fast, title: from[0], cells: from[1] };
	const come = { from: `0 translateX(${reach * side}px)`, to: '1 none', duration: base, title: to[0], cells: to[1] };
	return [out, out, come, come].map((one, at) => ({ part: at % 2 ? 't-cal-name' : 't-cal-body', ...one }));
};

describe('a Calendar that changes between days, years and months', () => {
	it('takes its title and its content out to one side together, and brings the new ones from the other', async () => {
		const page = await openFixture('CalendarFixture', { width: 1280, height: 800 });
		try {
			const set = await tokens(page);
			expect(Object.values(set).every((one) => one > 0)).toBe(true);
			await listen(page);
			await page.raw.click('.t-cal-title');
			const opened = await moves(page, 4);
			expect(opened).toMatchObject(both(set, 1, ['Diciembre 2026', 42], ['2020 – 2039', 20]));
			const [easeIn, easeOut] = [await page.variable('.telar', '--ease-in'), await page.variable('.telar', '--ease-out')];
			expect(opened.map((one) => one.easing)).toEqual([easeIn, easeIn, easeOut, easeOut]);
			await press(page, '2028');
			expect(await moves(page, 4)).toMatchObject(both(set, 1, ['2020 – 2039', 20], ['2028', 12]));
			await press(page, 'Marzo');
			expect(await moves(page, 4)).toMatchObject(both(set, -1, ['2028', 12], ['Marzo 2028', 42]));
			await page.raw.click('.t-cal-title');
			await moves(page, 4);
			await page.raw.click('.t-cal-title');
			expect(await moves(page, 4)).toMatchObject(both(set, -1, ['2020 – 2039', 20], ['Marzo 2028', 42]));
			// Closed from the months it goes back too, to the month it was at
			await page.raw.click('.t-cal-title');
			await moves(page, 4);
			await press(page, '2031');
			await moves(page, 4);
			await page.raw.click('.t-cal-title');
			expect(await moves(page, 4)).toMatchObject(both(set, -1, ['2031', 12], ['Marzo 2028', 42]));
		} finally {
			await page.close();
		}
	});

	it('turns the arrow of its title only when the new title is there', async () => {
		const page = await openFixture('CalendarFixture', { width: 1280, height: 800 });
		const turned = () => page.raw.evaluate(() => getComputedStyle(document.querySelector('.t-cal-name > .t-ico')!).rotate);
		try {
			await page.raw.evaluate(() => {
				const animate = Element.prototype.animate;
				// What leaves waits for the test
				Element.prototype.animate = function (frames, options) {
					const one = animate.call(this, frames, options);
					if ((options as KeyframeAnimationOptions).fill === 'forwards') one.pause();
					return one;
				};
			});
			await page.raw.click('.t-cal-title');
			expect(await page.attribute('.t-cal-title', 'aria-expanded')).toBe('true');
			expect(await turned()).toBe('none');
			await page.raw.evaluate(() => document.querySelector('.t-cal')!.getAnimations({ subtree: true }).forEach((one) => one.finish()));
			await page.raw.waitForFunction(() => document.querySelectorAll('[role="gridcell"]').length === 20);
			expect(await turned()).toBe('180deg');
		} finally {
			await page.close();
		}
	});

	it('goes at once to the last thing that was asked when it is touched again on the way', async () => {
		const page = await openFixture('CalendarFixture', { width: 1280, height: 800 });
		try {
			await page.raw.evaluate(() => {
				const title = document.querySelector<HTMLElement>('.t-cal-title')!;
				title.click();
				title.click();
			});
			expect((await page.raw.textContent('.t-cal-title'))!.trim()).toBe('Diciembre 2026');
			await page.raw.waitForTimeout(500);
			expect(await page.raw.evaluate(() => [document.querySelectorAll('[role="gridcell"]').length, getComputedStyle(document.querySelector('.t-cal-body')!).opacity])).toEqual([42, '1']);
		} finally {
			await page.close();
		}
	});

	it('only fades with less motion', async () => {
		const page = await openFixture('CalendarFixture', { width: 1280, height: 800, reducedMotion: true });
		try {
			await listen(page);
			await page.raw.click('.t-cal-title');
			expect((await moves(page, 4)).map((one) => [one.from, one.to, one.duration])).toEqual([
				['1 still', '0 still', 120],
				['1 still', '0 still', 120],
				['0 still', '1 still', 120],
				['0 still', '1 still', 120]
			]);
		} finally {
			await page.close();
		}
	});
});

describe('a Calendar whose arrows are touched', () => {
	it('slides only its content to the side of the arrow, and its title changes in its place', async () => {
		const page = await openFixture('CalendarFixture', { width: 1280, height: 800 });
		// Whole pixels: Safari leaves up to 1/64 of one from sharing the room of the head
		const places = () => page.raw.evaluate(() => [...document.querySelectorAll('.t-cal-head > .t-iconbtn')].map((one) => Math.round(one.getBoundingClientRect().x)));
		try {
			await listen(page);
			const before = await places();
			const { reach, fast, base } = await tokens(page);
			const slides = (side: number, from: string, to: string) =>
				[
					{ part: 't-cal-body', from: '1 none', to: `0 translateX(${-reach * side}px)`, duration: fast, title: from },
					{ part: 't-cal-name', from: '1 still', to: '0 still', duration: fast, title: from },
					{ part: 't-cal-body', from: `0 translateX(${reach * side}px)`, to: '1 none', duration: base, title: to },
					{ part: 't-cal-name', from: '0 still', to: '1 still', duration: base, title: to }
				];
			await page.raw.click('[aria-label="Después"]');
			expect(await moves(page, 4)).toMatchObject(slides(1, 'Diciembre 2026', 'Enero 2027'));
			expect(await places()).toEqual(before);
			await page.raw.click('[aria-label="Antes"]');
			expect(await moves(page, 4)).toMatchObject(slides(-1, 'Enero 2027', 'Diciembre 2026'));
			await page.raw.click('.t-cal-title');
			await moves(page, 4);
			await page.raw.click('[aria-label="Antes"]');
			expect(await moves(page, 4)).toMatchObject(slides(-1, '2020 – 2039', '2000 – 2019'));
			expect(await places()).toEqual(before);
		} finally {
			await page.close();
		}
	});

	it('slides too when the keys go to another month, and keeps the focus on the day', async () => {
		const page = await openFixture('CalendarFixture', { width: 1280, height: 800 });
		const focused = () => page.raw.evaluate(() => (document.activeElement as HTMLElement).dataset.day);
		try {
			await page.raw.locator('[data-day="2026-12-05"]').focus();
			await listen(page);
			await page.raw.keyboard.press('ArrowRight');
			expect(await focused()).toBe('2026-12-06');
			expect(await page.raw.evaluate(() => (window as unknown as { __moves: Move[] }).__moves.length)).toBe(0);
			// Pressed again before the month arrives: it goes on from the day it was going to
			await page.raw.keyboard.press('PageDown');
			await page.raw.keyboard.press('PageDown');
			await page.raw.waitForTimeout(500);
			expect(await focused()).toBe('2027-02-06');
			expect((await moves(page, 4))[0]).toMatchObject({ part: 't-cal-body', to: `0 translateX(${-(await tokens(page)).reach}px)` });
		} finally {
			await page.close();
		}
	});
});
