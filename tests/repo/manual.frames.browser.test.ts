import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';

afterAll(closeHarness);

const WIDTHS = [390, 1280];
const pages = readdirSync(fileURLToPath(new URL('./playground/manual/docs/', import.meta.url)))
	.filter((name) => name.endsWith('.ts') && name !== 'types.ts')
	.map((name) => name.replace(/\.ts$/, ''));
/** The examples that draw a screen, by the page of components that shows them. */
const SCREENS: Record<string, string[]> = {
	buttons: ['floating-action', 'with-a-tab-bar-at-the-top', 'with-a-tab-bar-scrolled'],
	navigation: ['tab-bar'],
	sheets: ['1-medium', '2-expanded', '3-section', '4-options-live-in-the-row', 'delete-confirm'],
	'detail-sheet': ['1-medium', '2-long', '3-busy', '4-confirm-reject', '5-decided', '6-one-action', '7-options-from-the-card'],
	scanner: ['buscando', 'encontrado', 'no-se-puede-completar', 'no-encontrado', 'a-mano', 'sin-permiso'],
	'on-this-page': ['bar', 'pills']
};
/** The large boxes with a line around them that are part of what an example shows: cards of a piece, side by side. */
const CARDS = ['feedback code-display', 'feedback steps'];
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
						let cut = false;
						for (let up = layer.parentElement; up && up !== stage.parentElement; up = up.parentElement) cut ||= getComputedStyle(up).overflow === 'hidden' && up !== demo;
						return box.width && out && !cut ? [layer.getAttribute('class')] : [];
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

describe('the boxes of the examples of the manual', () => {
	for (const width of WIDTHS) {
		it(`has no second frame on any page of components at ${width}: only the cards a piece draws keep theirs`, async () => {
			const framed: string[] = [];
			for (const name of pages) {
				const page = await openManual(`components/${name}`, { width, height: 844, touch: width < 720 });
				try {
					await page.raw.waitForSelector('[data-stage]');
					await page.raw.waitForTimeout(500);
					const found = await page.raw.evaluate(() =>
						[...document.querySelectorAll<HTMLElement>('[data-demo]')].flatMap((demo) => {
							const outer = demo.getBoundingClientRect().width;
							const stage = demo.querySelector('[data-stage]')!;
							// A box that fills most of its example, with a line or a ring of 1 around it
							const second = [stage, ...stage.querySelectorAll('*')].some((el) => {
								const style = getComputedStyle(el);
								const box = el.getBoundingClientRect();
								const lined = (parseFloat(style.borderTopWidth) > 0 && parseFloat(style.borderLeftWidth) > 0 && style.borderTopStyle !== 'none') || /0px 0px 0px 1px/.test(style.boxShadow);
								return lined && box.width >= outer * 0.75 && box.height >= 120;
							});
							return second ? [demo.dataset.demo!] : [];
						})
					);
					framed.push(...found.map((id) => `${name} ${id}`));
				} finally {
					await page.close();
				}
			}
			// On a wide screen the cards of a piece may be narrow in their box, and then none of them counts
			if (width < 720) expect(framed.sort()).toEqual(CARDS);
			else expect(framed.filter((one) => !CARDS.includes(one))).toEqual([]);
		}, 180000);
	}

	it('keeps the frame of an example on its screen of its own, as it was', async () => {
		const page = await openManual('components/detail-sheet', { width: 1280, height: 844 });
		try {
			const address = new URL(page.raw.url());
			address.search = '?screen=components/detail-sheet/1-medium';
			await page.raw.goto(address.href);
			const box = page.raw.locator('[data-screen="1-medium"] .box');
			await box.waitFor();
			// There it fills the screen but for the padding of 16 at each side, with its own frame
			expect(await box.evaluate((el) => [Math.round(el.getBoundingClientRect().width), getComputedStyle(el).boxShadow.includes('0px 0px 0px 1px')])).toEqual([1280 - 32, true]);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the note under the On this page example of the manual', () => {
	for (const width of WIDTHS) {
		it(`spans its box at ${width}, with its line from side to side and its text away from the edges`, async () => {
			const page = await openManual('components/on-this-page', { width, height: 844, touch: width < 720 });
			try {
				const note = page.raw.locator('[data-demo="bar"] [data-caption]');
				await note.waitFor();
				const read = await note.evaluate((el) => {
					const [box, around] = [el, el.closest('[data-stage]')!].map((one) => one.getBoundingClientRect());
					const style = getComputedStyle(el);
					return { gaps: [box.left - around.left, around.right - box.right].map((gap) => Math.round(gap)), line: style.borderTopWidth, padding: [style.paddingTop, style.paddingLeft] };
				});
				expect(read).toEqual({ gaps: [0, 0], line: '1px', padding: ['12px', '16px'] });
			} finally {
				await page.close();
			}
		}, 60000);
	}
});
