import { openFixture, type FixturePage, type OpenOptions } from './harness';

/** Opens a page with a `Table`, as wide as a computer unless it says so, gives it to the test and closes it. */
export async function using(options: OpenOptions, test: (page: FixturePage) => Promise<void>): Promise<void> {
	const page = await openFixture('TableFixture', { width: 1024, height: 800, ...options });
	try {
		await test(page);
	} finally {
		await page.close();
	}
}

export const PHONE = { width: 390, height: 844, touch: true } as const;

/** The texts of each row of the body that are drawn, by its cells. */
export const cells = (page: FixturePage) =>
	page.raw.evaluate(() => [...document.querySelectorAll('.t-table tbody tr')].map((row) => [...row.querySelectorAll<HTMLElement>('td')].map((cell) => cell.innerText.trim())));

/** The boxes of what a selector finds, in the order of the page. */
export const boxes = (page: FixturePage, selector: string) =>
	page.raw.evaluate((selector) => [...document.querySelectorAll(selector)].map((one) => { const { left, right, top, bottom, width, height } = one.getBoundingClientRect(); return { left, right, top, bottom, width, height }; }), selector);

/** The table hears the scroll in the frame after it, and changes in the next one. */
export const frames = (page: FixturePage) => page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
/** Scrolls to where the line of the title is `past` px over the place where it stays. */
export async function past(page: FixturePage, past: number, box = false): Promise<void> {
	await page.raw.evaluate(
		([past, box]) => {
			const place = document.querySelector<HTMLElement>('#place')!;
			const from = box ? place : document.scrollingElement!;
			const stays = parseFloat(getComputedStyle(document.querySelector('.t-table-head')!).top) + (box ? place.getBoundingClientRect().top + parseFloat(getComputedStyle(place).paddingTop) : 0);
			from.scrollTo(0, from.scrollTop + document.querySelector('.t-table')!.getBoundingClientRect().top - stays + (past as number));
		},
		[past, box] as const
	);
	await frames(page);
	await page.settled();
}

/** Where the surface of each pill of the title is seen: its box is as wide as the head, and is cut to what the pill holds. */
export const pills = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const of = (side: string) => {
			const { left, right, top, bottom } = document.querySelector(`.t-table-pill--${side}`)!.getBoundingClientRect();
			// inset(<top> <right> <bottom> <left> round …), and the side that is cut is calc(100% - <width>)
			const wide = parseFloat(/calc\(100% - ([\d.]+)px\)/.exec(getComputedStyle(document.querySelector(`.t-table-pill--${side}`)!, '::before').clipPath)![1]);
			return side === 'start' ? { left: left + 1, right: left + 1 + wide, top: top + 1, bottom: bottom - 1, width: wide } : { left: right - 1 - wide, right: right - 1, top: top + 1, bottom: bottom - 1, width: wide };
		};
		return { start: of('start'), end: of('end') };
	});
