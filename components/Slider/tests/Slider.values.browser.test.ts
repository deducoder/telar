import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';
import { drag, open, places, said, spot } from '../../../tests/browser/slider';

afterAll(closeHarness);

const slider = (page: FixturePage) => page.raw.getByRole('slider');
const text = (page: FixturePage) => page.raw.locator('.t-slider-value').innerText();
const minutes = [5, 15, 30, 60, 1440];
const sizes = [{ value: 's', label: 'Chico' }, { value: 'm', label: 'Normal' }, { value: 'l', label: 'Grande' }];

describe('Slider with a list of values', () => {
	it('goes only through them, as far from one another, and gives the product the value and not its place', async () => {
		const page = await open({ values: minutes, value: 5 }, { props: { unit: 'min' } });
		try {
			const seen: unknown[] = [];
			for (let at = 1; at < minutes.length; at++) {
				await slider(page).press('ArrowRight');
				await page.settled();
				seen.push([await places(page), (await said(page)).value, await text(page)]);
			}
			expect(seen).toEqual([[[0.25], 15, '15 min'], [[0.5], 30, '30 min'], [[0.75], 60, '60 min'], [[1], 1440, '1440 min']]);
			await slider(page).press('ArrowRight');
			expect(await said(page)).toEqual({ value: 1440, heard: [15, 30, 60, 1440] });
		} finally {
			await page.close();
		}
	});

	it('stops in each one while it slides', async () => {
		const page = await open({ values: minutes, value: 5 });
		try {
			const at = await spot(page, 0);
			const seen = new Set<string>();
			await page.raw.mouse.move(at.x, at.y);
			await page.raw.mouse.down();
			for (let part = 0; part <= 1; part += 0.05) {
				await page.raw.mouse.move((await spot(page, part)).x, at.y);
				seen.add(await text(page));
			}
			await page.raw.mouse.up();
			expect([...seen]).toEqual(['5', '15', '30', '60', '1,440']);
		} finally {
			await page.close();
		}
	});

	it('says the name of a value, seen and heard', async () => {
		const page = await open({ values: sizes, value: 'm', label: 'Tamaño del texto' });
		try {
			expect([await text(page), await slider(page).getAttribute('aria-valuetext'), await places(page)]).toEqual(['Normal', 'Normal', [0.5]]);
			await drag(page, 0.5, 0.95);
			expect(await said(page)).toEqual({ value: 'l', heard: ['l'] });
			expect(await text(page)).toBe('Grande');
		} finally {
			await page.close();
		}
	});

	it('is at the first one with a value that is not in it, and draws nothing wrong with none', async () => {
		for (const [given, wanted] of [[{ values: minutes, value: 7 }, '5'], [{ values: [], value: 7 }, '']] as const) {
			const page = await open(given);
			try {
				expect([await text(page), await places(page)]).toEqual([wanted, [0]]);
			} finally {
				await page.close();
			}
		}
	});
});
