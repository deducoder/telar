import { nativeTouch, type FixturePage } from './harness';

export const hour = '.t-times-col:nth-child(1) .t-times-list';
export const minute = '.t-times-col:nth-child(2) .t-times-list';

/** The rows a person sees in a column, from the first to the last: an empty place is an empty text. */
export const rows = (page: FixturePage, column: string): Promise<string[]> =>
	page.raw.locator(column).evaluate((list) => {
		const { x, y, width } = list.getBoundingClientRect();
		return [0, 1, 2, 3, 4].map((row) => {
			const at = document.elementFromPoint(x + width / 2, y + 44 * row + 22)!;
			return at.matches('.t-times-rows > *') ? at.textContent!.trim() : '';
		});
	});

/** What the band has in the two columns, once they are still and in a whole row. */
export async function chosen(page: FixturePage): Promise<string> {
	await page.raw.evaluate(async () => {
		const tops = () => [...document.querySelectorAll('.t-times-list')].map((one) => one.scrollTop);
		const whole = (top: number) => Math.abs(top - Math.round(top / 44) * 44) < 1;
		for (let before = ''; ; ) {
			// More than the wait after which the columns go back to their middle
			await new Promise((done) => setTimeout(done, 250));
			const now = tops();
			if (now.join() === before && now.every(whole)) return;
			before = now.join();
		}
	});
	return `${(await rows(page, hour))[2]}:${(await rows(page, minute))[2]}`;
}

/** The middle of a row of a column, from -2 over the band to 2 under it. */
export async function middle(page: FixturePage, column: string, row = 0) {
	const { left, width, top } = await page.rect(column);
	return { x: left + width / 2, y: top + 110 + row * 44 };
}

/** Slides the content of a column `by` px up, or down when it is under 0: with a finger where the engine scrolls with one, and else with the scroll it would give. */
export async function slide(page: FixturePage, column: string, by: number): Promise<void> {
	const from = await middle(page, column, by > 0 ? 1 : -1);
	if (nativeTouch()) return page.swipe(from, { x: from.x, y: from.y - by });
	await page.raw.locator(column).evaluate(async (list, by) => {
		// Under a finger a list stops in no row until it is let go, and a script that scrolls would be stopped in one at each step
		(list as HTMLElement).style.scrollSnapType = 'none';
		for (let step = 0; step < 10; step++) {
			list.scrollTop += by / 10;
			await new Promise(requestAnimationFrame);
		}
		(list as HTMLElement).style.scrollSnapType = '';
	}, by);
}
