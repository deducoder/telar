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
/** What leaves and what comes, in `side`: 1 goes on and -1 goes back. */
const both = (side: number, from: [string, number], to: [string, number]) => {
	const out = { from: '1 none', to: `0 translateX(${-16 * side}px)`, duration: 150, title: from[0], cells: from[1] };
	const come = { from: `0 translateX(${16 * side}px)`, to: '1 none', duration: 200, title: to[0], cells: to[1] };
	return [out, out, come, come].map((one, at) => ({ part: at % 2 ? 't-cal-name' : 't-cal-body', ...one }));
};

describe('a Calendar that changes between days, years and months', () => {
	it('takes its title and its content out to one side together, and brings the new ones from the other', async () => {
		const page = await openFixture('CalendarFixture', { width: 1280, height: 800 });
		try {
			await listen(page);
			await page.raw.click('.t-cal-title');
			const opened = await moves(page, 4);
			expect(opened).toMatchObject(both(1, ['Diciembre 2026', 42], ['2020 – 2039', 20]));
			const [easeIn, easeOut] = [await page.variable('.telar', '--ease-in'), await page.variable('.telar', '--ease-out')];
			expect(opened.map((one) => one.easing)).toEqual([easeIn, easeIn, easeOut, easeOut]);
			await press(page, '2028');
			expect(await moves(page, 4)).toMatchObject(both(1, ['2020 – 2039', 20], ['2028', 12]));
			await press(page, 'Marzo');
			expect(await moves(page, 4)).toMatchObject(both(-1, ['2028', 12], ['Marzo 2028', 42]));
			await page.raw.click('.t-cal-title');
			await moves(page, 4);
			await page.raw.click('.t-cal-title');
			expect(await moves(page, 4)).toMatchObject(both(-1, ['2020 – 2039', 20], ['Marzo 2028', 42]));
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
