import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';

afterAll(closeHarness);

const WIDTHS = [390, 1280];
/** The examples that draw a screen, by the page of components that shows them. */
const SCREENS: Record<string, string[]> = {
	buttons: ['floating-action', 'with-a-tab-bar-at-the-top', 'with-a-tab-bar-scrolled'],
	navigation: ['tab-bar'],
	sheets: ['1-medium', '2-expanded', '3-section', '4-options-live-in-the-row']
};
/** What a screen draws over its content. */
const LAYERS = '.t-veil, .t-sheet, .t-actsheet, .t-dialog, .t-tabbar, .t-fab';

/** Each screen of a page: what frames it of its own, how it sits in the box of its example, its layers and the bar under it. */
const read = (page: Awaited<ReturnType<typeof openManual>>, ids: string[]) =>
	page.raw.evaluate(
		async ({ ids, layers }) => {
			const found = [];
			for (const id of ids) {
				const demo = document.querySelector<HTMLElement>(`[data-demo="${id}"]`)!;
				const stage = demo.querySelector<HTMLElement>('[data-stage]')!;
				// The screen is the box of the manual itself, or what the example draws as its own
				const screen = stage.classList.contains('screen') ? stage : (stage.firstElementChild as HTMLElement);
				const bar = demo.querySelector<HTMLElement>('[data-bar]')!;
				bar.scrollIntoView({ block: 'center' });
				await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
				const style = getComputedStyle(screen);
				const [outer, at, under, around] = [demo, screen, bar, stage].map((el) => el.getBoundingClientRect());
				found.push({
					id,
					frame: [style.borderTopWidth, style.borderLeftWidth, style.boxShadow, style.borderTopLeftRadius],
					// Inside the line of the box of the example, on its three sides
					gaps: [at.left - outer.left - 1, outer.right - at.right - 1, at.top - outer.top - 1].map((gap) => Math.round(gap)),
					cuts: getComputedStyle(demo).overflow,
					outside: [...stage.querySelectorAll(layers)].flatMap((layer) => {
						const box = layer.getBoundingClientRect();
						const out = box.left < around.left - 1 || box.right > around.right + 1 || box.top < around.top - 1 || box.bottom > around.bottom + 1;
						return box.width && out ? [layer.getAttribute('class')] : [];
					}),
					apart: under.top >= at.bottom - 0.5,
					line: getComputedStyle(bar).borderTopWidth,
					covered: [...bar.querySelectorAll('a, button')].filter((control) => {
						const box = control.getBoundingClientRect();
						return !control.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
					}).length
				});
			}
			return found;
		},
		{ ids, layers: LAYERS }
	);

describe('an example of the manual that draws a screen', () => {
	for (const width of WIDTHS) {
		it(`fills its box with no second frame at ${width}, with its layers inside and its bar apart under it`, async () => {
			for (const [name, ids] of Object.entries(SCREENS)) {
				const page = await openManual(`components/${name}`, { width, height: 844, touch: width < 720 });
				try {
					await page.raw.waitForSelector('[data-stage]');
					await page.raw.waitForTimeout(500);
					expect(await read(page, ids), name).toEqual(
						ids.map((id) => ({ id, frame: ['0px', '0px', 'none', '0px'], gaps: [0, 0, 0], cuts: 'hidden', outside: [], apart: true, line: '1px', covered: 0 }))
					);
				} finally {
					await page.close();
				}
			}
		}, 120000);
	}
});
