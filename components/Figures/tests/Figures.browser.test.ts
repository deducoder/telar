import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const FOUR = ['short', 'long', 'one', 'names', 'changes', 'digits', 'currency', 'letters', 'level-amounts'];

const open = (props: Record<string, string> = {}) => openFixture('FiguresFixture', { width: 1100, height: 1600, theme: behaviorThemes[0], props });

/** Gives the place each width in turn, without a new page, and says how many figures go in each line of a list, and whether each value is whole in its column. */
const layouts = (page: FixturePage, ids: string[], widths: number[]) =>
	page.raw.evaluate(
		({ ids, widths }) =>
			widths.flatMap((width) => {
				document.getElementById('place')!.style.width = `${width}px`;
				return ids.map((id) => {
					const lines = new Map<number, number>();
					let whole = true;
					for (const figure of document.querySelectorAll(`#${id} .t-figs > div`)) {
						const box = figure.getBoundingClientRect();
						lines.set(Math.round(box.top), (lines.get(Math.round(box.top)) ?? 0) + 1);
						const text = document.createRange();
						text.selectNodeContents(figure.querySelector('dd')!);
						if (text.getBoundingClientRect().right > box.right + 0.5 || text.getClientRects().length !== 1) whole = false;
					}
					return { id, width, lines: [...lines.values()].join('+'), whole };
				});
			}),
		{ ids, widths }
	);

/** The width that the four figures of a list ask for in one line: each at its narrowest, and the three gaps. */
const asked = (page: FixturePage, id: string) =>
	page.raw.evaluate((id) => {
		const copy = document.querySelector(`#${id} .t-figs`)!.cloneNode(true) as HTMLElement;
		copy.style.cssText = 'display:flex;flex-wrap:nowrap;width:max-content;position:absolute';
		for (const one of copy.children) (one as HTMLElement).style.cssText = 'flex:none;width:min-content';
		document.querySelector(`#${id}`)!.append(copy);
		const { width } = copy.getBoundingClientRect();
		copy.remove();
		return width;
	}, id);

const range = (from: number, to: number, step: number) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

describe('Figures', () => {
	it('never puts four figures in three and one, whatever their values, names and changes are, and puts them in one line as soon as they fit', async () => {
		const page = await open();
		try {
			const found = await layouts(page, FOUR, range(300, 900, 1));
			expect(found.filter((one) => one.lines === '3+1').map((one) => `${one.id} ${one.width}`)).toEqual([]);
			expect(found.filter((one) => !one.whole).map((one) => `${one.id} ${one.width}`)).toEqual([]);
			for (const id of FOUR) {
				// Two per row below 480, also where the four would fit; from there, one line at most 2 px after they fit
				const from = Math.max(480, await asked(page, id));
				const first = found.find((one) => one.id === id && one.lines === '4')!.width;
				expect(first, id).toBeGreaterThanOrEqual(Math.floor(from));
				expect(first, id).toBeLessThanOrEqual(from + 2);
				expect(found.filter((one) => one.id === id && one.width >= first).every((one) => one.lines === '4'), id).toBe(true);
				// Nor in the fractions of a pixel around that width
				const around = await layouts(page, [id], range(Math.floor(from) - 1, from + 2, 1 / 64));
				expect(around.filter((one) => one.lines === '3+1').map((one) => one.width), id).toEqual([]);
			}
		} finally {
			await page.close();
		}
	}, 60000);

	it('takes a figure that does not fit next to the others whole to the next line, also when that leaves four in more than two lines', async () => {
		const page = await open();
		try {
			const at = async (id: string, width: number) => (await layouts(page, [id], [width])).map(({ lines, whole }) => ({ lines, whole }))[0];
			expect(await at('three', 280)).toEqual({ lines: '2+1', whole: true });
			// One long and three short: the long one alone, two that fit together and the last
			expect(await at('one', 320)).toEqual({ lines: '1+2+1', whole: true });
			expect(await at('long', 300)).toEqual({ lines: '1+1+1+1', whole: true });
		} finally {
			await page.close();
		}
	});

	it('measures the figures again when they change, when they are shown and when their letters change', async () => {
		const page = await open({ hidden: '1' });
		try {
			await page.raw.evaluate(() => {
				(window as unknown as { __errors: string[] }).__errors = [];
				addEventListener('error', (event) => (window as unknown as { __errors: string[] }).__errors.push(event.message));
				document.getElementById('place')!.style.display = 'flex';
			});
			const settle = () => page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
			const at = async (id: string, width: number) => (await layouts(page, [id], [width]))[0].lines;
			await settle();
			expect(await at('letters', 700), 'shown').toBe('2+2');
			expect(await at('short', 500)).toBe('4');
			await page.raw.click('#grow');
			await settle();
			expect(await at('short', 500), 'changed').toBe('2+2');
			// Wider letters than the ones it was measured with
			expect(await at('names', 560)).toBe('4');
			await page.raw.addStyleTag({ content: '.t-figs dd{letter-spacing:3px}' });
			await settle();
			expect(await at('names', 560), 'letters').toBe('2+2');
			expect(await page.raw.evaluate(() => (window as unknown as { __errors: string[] }).__errors)).toEqual([]);
		} finally {
			await page.close();
		}
	});

	/** Gives the place each width in turn, a frame each, and says how the figures of each list are laid out and what of a line does not start level: its names, its values or its changes. */
	const levels = (page: FixturePage, ids: string[], widths: number[]) =>
		page.raw.evaluate(
			async ({ ids, widths }) => {
				const painted = () => new Promise<void>((done) => requestAnimationFrame(() => setTimeout(done)));
				const found: { id: string; width: number; lines: string; uneven: string[] }[] = [];
				for (const width of widths) {
					document.getElementById('place')!.style.width = `${width}px`;
					await painted();
					for (const id of ids) {
						const lines = new Map<number, Element[]>();
						for (const figure of document.querySelectorAll<HTMLElement>(`#${id} .t-figs > div`)) lines.set(figure.offsetTop, [...(lines.get(figure.offsetTop) ?? []), figure]);
						const uneven = ['dt', 'dt + dd', '.t-figs-change'].filter((part) =>
							[...lines.values()].some((line) => {
								const tops = line.flatMap((figure) => [...figure.querySelectorAll(part)].map((one) => one.getBoundingClientRect().top));
								return Math.max(...tops) - Math.min(...tops) > 0.05;
							})
						);
						found.push({ id, width, lines: [...lines.values()].map((line) => line.length).join('+'), uneven });
					}
				}
				return found;
			},
			{ ids, widths }
		);
	const LEVEL = ['level', 'level-three', 'level-four', 'level-one', 'level-amounts'];

	it('starts the names, the values and the changes of a line level, in every layout, where a name or a change takes two lines', async () => {
		const page = await open();
		try {
			const found = await levels(page, LEVEL, range(280, 900, 10));
			expect(found.filter((one) => one.uneven.length).map((one) => `${one.id} ${one.width} ${one.lines}: ${one.uneven}`)).toEqual([]);
			expect([...new Set(found.map((one) => one.lines))].sort()).toEqual(['1+2+1', '2+1', '2+2', '3', '4']);
			// A name of two lines, with the value 4 under it, and the short one leaves its second line free
			const gaps = await page.raw.evaluate(() => {
				document.getElementById('place')!.style.width = '326px';
				return new Promise<number[]>((done) => requestAnimationFrame(() => setTimeout(() => done([...document.querySelectorAll('#level .t-figs > div')].map((one) => one.children[1].getBoundingClientRect().top - one.children[0].getBoundingClientRect().bottom)))));
			});
			expect(gaps).toEqual([22, 4, 22]);
		} finally {
			await page.close();
		}
	}, 60000);

	it('keeps them level when the figures change, when they are shown and when their letters change, with no error of the browser', async () => {
		const page = await open({ hidden: '1', width: '326' });
		try {
			const uneven = (when: string) => expect.poll(async () => (await levels(page, LEVEL, [326])).flatMap((one) => one.uneven.map((part) => `${one.id}: ${part}`)), { message: when, timeout: 5000 }).toEqual([]);
			await page.raw.evaluate(() => {
				(window as unknown as { __errors: string[] }).__errors = [];
				addEventListener('error', (event) => (window as unknown as { __errors: string[] }).__errors.push(event.message));
				document.getElementById('place')!.style.display = 'flex';
			});
			await uneven('shown');
			await page.raw.click('#rename');
			expect(await page.raw.locator('#level dt').first().textContent()).toBe('Ventas de la semana pasada');
			await uneven('changed');
			await page.raw.addStyleTag({ content: '.t-figs dt,.t-figs dd{letter-spacing:2px}' });
			await uneven('letters');
			expect(await page.raw.evaluate(() => (window as unknown as { __errors: string[] }).__errors)).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('puts each value back in its place when one figure is left, or when none says how it changed any more', async () => {
		for (const [button, left] of [['leave-one', 1], ['forget', 3]] as const) {
			const page = await open({ width: '326' });
			try {
				const figures = () =>
					page.raw.locator('#level .t-figs > div').evaluateAll((all) =>
						all.map((one) => ({ drop: (one as HTMLElement).style.getPropertyValue('--t-figs-drop'), gap: one.children[1].getBoundingClientRect().top - one.children[0].getBoundingClientRect().bottom }))
					);
				await levels(page, ['level'], [326]);
				expect((await figures())[0], button).toEqual({ drop: '18px', gap: 22 });
				await page.raw.click(`#${button}`);
				await levels(page, ['level'], [326]);
				const after = await figures();
				expect(after.map((one) => one.drop), button).toEqual(Array(left).fill(''));
				if (left === 1) expect(after[0].gap).toBe(4);
			} finally {
				await page.close();
			}
		}
	});

	it('moves no value where no figure says how it changed', async () => {
		const page = await open();
		try {
			await levels(page, ['names'], [300]);
			const moved = (id: string) => page.raw.locator(`#${id} .t-figs > div`).evaluateAll((all) => all.filter((one) => (one as HTMLElement).style.getPropertyValue('--t-figs-drop')).length);
			expect([await moved('names'), await moved('three'), await moved('level')]).toEqual([0, 0, 3]);
		} finally {
			await page.close();
		}
	});
});
