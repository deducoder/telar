import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const desktop = { width: 1440, height: 900 } as const;
const PIECES = ['.t-qrtile', '.t-dialog', '.t-sheet', '.t-flow-bottom > .t-btn--primary'];

/** The shadow of each piece that changes in dark apart from its tokens, in the .telar of a place. */
const shadows = `(id) => ${JSON.stringify(PIECES)}.map((piece) => getComputedStyle(document.getElementById(id).querySelector(piece)).boxShadow)`;

describe('what dark draws apart from its tokens', () => {
	for (const system of ['light', 'dark'] as const) {
		it(`reaches every .telar in dark, however it takes the mode, and no .telar in light (system ${system})`, async () => {
			const page = await openFixture('DarkOnlyFixture', { ...desktop, theme: system });
			try {
				const of = (id: string) => page.raw.evaluate(`(${shadows})('${id}')`) as Promise<string[]>;
				const dark = await of('own-dark');
				const light = await of('own-light');
				// The two modes differ in each piece, so each comparison below says which one a place got
				dark.forEach((shadow, at) => expect(shadow, PIECES[at]).not.toBe(light[at]));
				expect(await of('in-dark'), 'inside a dark ancestor').toEqual(dark);
				expect(await of('nested-in-dark'), 'inside a dark .telar').toEqual(dark);
				expect(await of('in-light'), 'inside a light ancestor').toEqual(light);
				expect(await of('light-between'), 'light inside dark').toEqual(light);
				expect(await of('own-light-in-dark'), 'its own light inside dark').toEqual(light);
				expect(await of('alone'), 'with no mode around').toEqual(system === 'dark' ? dark : light);
			} finally {
				await page.close();
			}
		});
	}
});
