import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

const DEMO = '[data-demo="icon-states"]';
const ROWS = `${DEMO} [data-stage] > div > div`;

describe('the states of the icon buttons in the manual', () => {
	it('are shown under the states of the text buttons, each variant in a row with its five states', async () => {
		const page = await openManual('components/buttons', { width: 1280, height: 844 });
		try {
			const demos = await page.raw.locator('[data-demo]').evaluateAll((all) => all.map((one) => one.getAttribute('data-demo')));
			expect(demos[demos.indexOf('states') + 1]).toBe('icon-states');
			const rows = await page.raw.locator(ROWS).evaluateAll((rows) =>
				rows.map((row) => ({
					title: row.previousElementSibling!.textContent,
					states: [...row.querySelectorAll('button.t-iconbtn')].map((button) => [...button.classList].find((name) => name.startsWith('is-')) ?? ''),
					named: [...row.querySelectorAll('button')].every((button) => !!button.getAttribute('aria-label'))
				}))
			);
			expect(rows.map((row) => row.title)).toEqual(['Icon primary', 'Icon tonal', 'Icon secondary', 'Icon tertiary', 'Icon tertiary danger', 'Icon float']);
			for (const row of rows) expect(row, row.title!).toMatchObject({ states: ['', 'is-hover', 'is-active', 'is-focus', 'is-disabled'], named: true });
		} finally {
			await page.close();
		}
	}, 60000);

	it('slide each row on its own on a phone as narrow as 320, inside an example that stays within the screen', async () => {
		const page = await openManual('components/buttons', { width: 320, height: 700, touch: true });
		try {
			await page.raw.locator(`${DEMO} [data-stage]`).scrollIntoViewIfNeeded();
			const found = await page.raw.locator(ROWS).evaluateAll((rows) => {
				const stage = rows[0].closest<HTMLElement>('[data-stage]')!;
				return {
					overflow: [...new Set(rows.map((row) => getComputedStyle(row).overflowX))],
					upAndDown: [...new Set(rows.map((row) => row.scrollHeight - row.clientHeight))],
					stage: stage.scrollWidth - stage.clientWidth,
					// How far the example goes past the screen: the rest of the page is not what this test is about
					past: stage.closest('[data-demo]')!.getBoundingClientRect().right - innerWidth,
					slid: rows.map((row) => ((row.scrollLeft = row.scrollWidth), row.scrollLeft > 0)),
					titles: rows.map((row) => {
						const box = row.previousElementSibling!.getBoundingClientRect();
						return box.left >= 0 && box.right <= innerWidth;
					})
				};
			});
			expect(found).toMatchObject({ overflow: ['auto'], upAndDown: [0], stage: 0 });
			expect(found.past).toBeLessThanOrEqual(0.5);
			// Five buttons of 44 or 56 do not fit what is left of 320: it is the row that holds the rest, with its title still
			expect(found.slid).toEqual(Array(6).fill(true));
			expect(found.titles).toEqual(Array(6).fill(true));
		} finally {
			await page.close();
		}
	}, 60000);
});
