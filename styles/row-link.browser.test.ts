import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

/** The most a test of a page kept busy may take: each look waits for frames that a busy page draws far apart. */
const LOADED = 120_000;

type Page = Awaited<ReturnType<typeof openFixture>>;

/** How a row and its text look: its box and fill, the line of its text, its name and its arrow. */
const look = (page: Page, id: string) =>
	page.raw.evaluate((id) => {
		const row = document.querySelector(`#${id}`)!, open = row.querySelector('.t-row-open')!, arrow = row.querySelector(':scope > .t-ico')!;
		const r = row.getBoundingClientRect(), s = getComputedStyle(open), a = arrow.getBoundingClientRect();
		return {
			box: [Math.round(r.height), Math.round(r.width)],
			fill: getComputedStyle(row).backgroundColor,
			text: [s.textDecorationLine, s.color, s.font],
			arrow: [Math.round(a.width), Math.round(r.right - a.right)]
		};
	}, id);

for (const theme of behaviorThemes) {
	describe(`a row that opens with a link (${theme})`, () => {
		// The page is also kept busy at each frame, as a loaded machine does: its transitions start late and its frames come far apart
		it.each([0, 250])('looks like the row that opens with a button, with no underline and its arrow at the end, and answers the same to the pointer and the touch (page busy %i ms)', { timeout: LOADED }, async (busy) => {
			const page = await openFixture('RowLinkFixture', { theme, width: 390, height: 844, busy });
			try {
				expect(await look(page, 'link')).toEqual(await look(page, 'button'));
				expect((await look(page, 'link')).text[0]).toBe('none');
				const rest = (await look(page, 'button')).fill;
				const answer = async (id: string) => {
					await page.raw.hover(`#${id} .t-row-open`);
					await page.settled();
					const pointed = (await look(page, id)).fill;
					await page.raw.mouse.down();
					await page.settled();
					const pressed = (await look(page, id)).fill;
					await page.raw.mouse.up();
					await page.raw.mouse.move(0, 0);
					await page.settled();
					return [pointed, pressed];
				};
				const button = await answer('button');
				expect(await answer('link')).toEqual(button);
				expect(button[0]).not.toBe(rest);
				expect(button[1]).not.toBe(button[0]);
			} finally {
				await page.close();
			}
		});

		for (const width of [390, 320]) {
			it(`cuts the description of its second line with an ellipsis and keeps the price whole, on one line, at ${width}`, async () => {
				const page = await openFixture('RowLinkFixture', { theme, width, height: 844 });
				try {
					const line = await page.raw.evaluate(() => {
						const small = document.querySelector('#long small')!, cut = small.querySelector('.t-row-cut')!, price = document.querySelector('#price')!;
						const s = small.getBoundingClientRect(), p = price.getBoundingClientRect(), row = document.querySelector('#long')!.getBoundingClientRect();
						return {
							cut: cut.scrollWidth > cut.clientWidth,
							ellipsis: getComputedStyle(cut).textOverflow,
							price: price.scrollWidth <= Math.ceil(p.width) && p.right <= s.right + 0.5,
							lines: Math.round(s.height / parseFloat(getComputedStyle(small).lineHeight)),
							inside: s.right <= row.right
						};
					});
					expect(line).toEqual({ cut: true, ellipsis: 'ellipsis', price: true, lines: 1, inside: true });
				} finally {
					await page.close();
				}
			});
		}
	});
}
