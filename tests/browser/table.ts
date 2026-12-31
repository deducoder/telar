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
