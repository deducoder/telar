import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, still, type FixturePage } from '../../../tests/browser/harness';
import { PANEL, SHEET, open, put, scrolled } from '../../../tests/browser/scrolls';

afterAll(closeHarness);

const SIZES = [
	{ width: 390, height: 664, keys: 260 },
	{ width: 320, height: 568, keys: 260 },
	{ width: 844, height: 340, keys: 170 }
];
const MODES = ['no keyboard', 'keyboard', 'keyboard with the page panned', 'keyboard with a view that says it is where it is not'] as const;
/** The pieces that open a panel, and how many times each one opens at least: a place where it cannot be seen is left out. */
const PIECES = { menu: 6, date: 12, time: 22, city: 22 };
interface Sweep {
	holder: string | null;
	keys: number;
	modes: readonly string[];
	pieces: string[];
	/** The mode in which what the browser says of the view is not so. */
	untrue: string;
}

/** Opens each piece at each place, closes it with a scroll and opens it again. It runs in the page and returns what is wrong. */
async function sweep({ holder, keys, modes, pieces, untrue }: Sweep): Promise<{ wrong: string[]; opened: number }> {
	const wrong: string[] = [];
	let opened = 0;
	const frame = () => new Promise((done) => requestAnimationFrame(done));
	const until = async (what: () => unknown) => {
		for (let left = 60; left && !what(); left--) await frame();
		return !!what();
	};
	/** Something is in the same place for some frames. */
	const rests = async (place: () => number) => {
		let [before, same] = [NaN, 0];
		await until(() => (same = before === (before = place()) ? same + 1 : 0) > 3);
	};
	const scroller = holder ? document.querySelector(holder)! : document.scrollingElement!;
	const panel = () => document.querySelector('.t-menu-wrap:not(.is-closed)');
	const view = window.visualViewport!;
	const says = { height: innerHeight, offsetTop: 0 };
	for (const name of ['height', 'offsetTop'] as const) Object.defineProperty(view, name, { configurable: true, get: () => says[name] });

	for (const mode of modes)
		for (const id of pieces) {
			// What a menu takes the focus from has no keyboard any more
			if (id === 'menu' && mode !== 'no keyboard') continue;
			const inside = document.querySelector<HTMLElement>(`#${id}`)!;
			const trigger = inside.closest<HTMLElement>('button') ?? inside;
			const field = trigger.matches('input');
			const real = mode === 'no keyboard' ? innerHeight : innerHeight - keys;
			const pan = mode === 'keyboard with the page panned' ? keys : 0;
			for (const place of ['top', 'middle', 'bottom']) {
				const where = `${id}, ${mode}, near the ${place}`;
				(document.activeElement as HTMLElement).blur();
				Object.assign(says, { height: real, offsetTop: mode === untrue ? keys : pan });
				view.dispatchEvent(new Event('resize'));
				// The keyboard is there because the field has the focus: a sheet makes room for it
				if (field) trigger.focus({ preventScroll: true });
				await rests(() => trigger.getBoundingClientRect().top);
				const [first, last] = [Math.max(8, holder ? scroller.getBoundingClientRect().top + 4 - pan : 0), real - trigger.offsetHeight - 8];
				// A sheet with no field in use can leave its content under the keyboard
				if (first > last) continue;
				const at = place === 'top' ? first : place === 'middle' ? (first + last) / 2 : last;
				// No number tells that view from a true one when the trigger is where both say it is seen
				if (mode === untrue && at + trigger.offsetHeight / 2 >= keys) continue;
				const put = async () => {
					for (const _ of [1, 2]) {
						scroller.scrollTo({ top: scroller.scrollTop + trigger.getBoundingClientRect().top - at - pan, behavior: 'instant' });
						await frame();
					}
					await frame();
				};
				await put();
				const open = async (time: string) => {
					// As a finger does it, which says where it presses
					const { left, top, width, height } = trigger.getBoundingClientRect();
					trigger.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: left + width / 2, clientY: top + height / 2 }));
					if (!(await until(panel))) return void wrong.push(`${where}, ${time}: does not open`);
					opened++;
					// A menu on a page can take it up to be whole
					await rests(() => scrollY + (panel()?.getBoundingClientRect().top ?? 0));
					if (!panel()) return void wrong.push(`${where}, ${time}: closes on its own`);
					const [button, box] = [trigger, panel()!.querySelector('.t-menu') ?? panel()!.lastElementChild!].map((one) => one.getBoundingClientRect());
					const tell = (what: string) => wrong.push(`${where}, ${time}: ${what} (trigger ${Math.round(button.top)} to ${Math.round(button.bottom)}, panel ${Math.round(box.top)} to ${Math.round(box.bottom)}, seen ${pan} to ${pan + real})`);
					if (box.top - button.bottom > 9 || button.top - box.bottom > 9) tell('is away from its trigger');
					// One taller than what a keyboard leaves in sight cannot be whole there
					if (box.height <= real - 16 && (box.top < pan - 1 || box.bottom > pan + real + 1)) tell('is not whole in what is seen');
					if (box.left < 0 || box.right > document.documentElement.clientWidth) tell('is out of the width');
				};
				await open('opened');
				if (!panel()) continue;
				scroller.dispatchEvent(new WheelEvent('wheel', { deltaY: 20, bubbles: true }));
				scroller.scrollTop += 20;
				if (!(await until(() => !panel()))) wrong.push(`${where}: does not close with the scroll`);
				if (field && document.activeElement !== trigger) wrong.push(`${where}: its field loses the focus`);
				await put();
				await open('opened again');
				// With no panel open, Escape is of the sheet
				if (!panel()) continue;
				document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
				await until(() => !panel());
			}
		}
	return { wrong, opened };
}
const run = (page: FixturePage, given: Sweep) => page.raw.evaluate(new Function('given', `return (${sweep.toString()})(given)`) as (given: Sweep) => Promise<{ wrong: string[]; opened: number }>, given);

describe('a panel next to what opens it, wherever it is', () => {
	it.each((Object.keys(PIECES) as (keyof typeof PIECES)[]).flatMap((piece) => SIZES.flatMap((size) => ['page', 'sheet'].map((box) => ({ ...size, box, piece })))))('is next to it, whole in what is seen and inside the width: $piece in a window of $width by $height, in a $box', async ({ width, height, keys, box, piece }) => {
		const page = await openFixture('PlacesFixture', { width, height, reducedMotion: true, props: { box: box === 'sheet' ? box : '' } });
		try {
			await page.raw.waitForSelector('#city');
			if (box === 'sheet') await still(page.raw, '.t-sheet');
			const { wrong, opened } = await run(page, { holder: box === 'sheet' ? SHEET : null, keys, modes: MODES, pieces: [piece], untrue: MODES[3] });
			expect(wrong).toEqual([]);
			expect(opened).toBeGreaterThanOrEqual(PIECES[piece]);
		} finally {
			await page.close();
		}
	});

	it.each(['page', 'sheet'])('is next to it and whole, or closed when it is out of sight, once the window turns with it open, in a %s', async (box) => {
		const [tall, wide] = [{ width: 390, height: 664 }, { width: 844, height: 340 }];
		const page = await openFixture('PlacesFixture', { ...tall, reducedMotion: true, props: { box: box === 'sheet' ? box : '' } });
		const holder = box === 'sheet' ? SHEET : null;
		try {
			await page.raw.waitForSelector('#city');
			if (holder) await still(page.raw, '.t-sheet');
			let stayed = 0;
			for (const id of ['menu', 'date', 'time', 'city'])
				for (const at of [150, 300, 560]) {
					await page.raw.setViewportSize(tall);
					await expect.poll(() => page.raw.evaluate(() => innerWidth)).toBe(tall.width);
					if (holder) await still(page.raw, '.t-sheet');
					const opener = id === 'menu' ? 'button[aria-label="More"]' : `#${id}`;
					await put(page, holder, (await scrolled(page, holder)) + (await page.rect(opener)).top - at);
					await open(page, { opener, panel: PANEL, holder });
					for (const size of [wide, tall]) {
						await page.raw.setViewportSize(size);
						await expect.poll(() => page.raw.evaluate(() => innerWidth)).toBe(size.width);
						if (holder) await still(page.raw, '.t-sheet');
						const state = () =>
							page.raw.evaluate(
								([opener, panel]) => {
									const box = document.querySelector(panel)?.getBoundingClientRect();
									const button = document.querySelector(opener)!.getBoundingClientRect();
									if (!box) return 'closed';
									const away = Math.max(box.top - button.bottom, button.top - box.bottom) > 9;
									const cut = box.top < -1 || box.bottom > innerHeight + 1 || box.left < 0 || box.right > document.documentElement.clientWidth;
									return away || cut ? `trigger ${button.top} to ${button.bottom}, panel ${box.top} to ${box.bottom}` : 'right';
								},
								[opener, PANEL] as const
							);
						await expect.poll(state, { message: `${id} from ${at}, ${size.width} wide` }).toMatch(/^(right|closed)$/);
						await page.settled();
						const now = await state();
						expect(now, `${id} from ${at}, ${size.width} wide`).toMatch(/^(right|closed)$/);
						// A sheet moves its content as it takes its new size, and a panel closes as soon as its trigger goes out of it
						if (now === 'closed' && holder) break;
						// Safari can bring a field that has the focus back into sight once its list is closed
						if (now === 'closed') {
							expect(at, `${id} from ${at}, ${size.width} wide: closed with its trigger in sight`).toBeGreaterThan(size.height);
							break;
						}
						stayed++;
					}
					// With the panel closed, Escape is of the sheet
					if (await page.raw.locator(PANEL).count()) await page.raw.keyboard.press('Escape');
				}
			expect(stayed).toBeGreaterThan(5);
		} finally {
			await page.close();
		}
	});
});
