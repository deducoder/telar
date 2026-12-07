import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

/** The color scheme of a .telar and the color its mark takes from `light-dark()`: black in light, white in dark. */
const scheme = `(id) => {
	const root = document.getElementById(id);
	return getComputedStyle(root).colorScheme + '|' + getComputedStyle(root.querySelector('span')).color;
}`;

const LIGHT = 'light|rgb(0, 0, 0)';
const DARK = 'dark|rgb(255, 255, 255)';

async function opened(system: 'light' | 'dark') {
	const page = await openFixture('ColorSchemeFixture', { theme: system });
	const of = (id: string) => page.raw.evaluate(`(${scheme})('${id}')`) as Promise<string>;
	return { page, of };
}

describe('the color scheme of a .telar', () => {
	for (const system of ['light', 'dark'] as const) {
		it(`takes the mode of the nearest ancestor that has one, whatever the system says (${system})`, async () => {
			const { page, of } = await opened(system);
			try {
				expect(await of('in-dark')).toBe(DARK);
				expect(await of('in-light')).toBe(LIGHT);
				expect(await of('light-between')).toBe(LIGHT);
				expect(await of('nested-in-dark')).toBe(DARK);
				expect(await of('nested-in-light')).toBe(LIGHT);
			} finally {
				await page.close();
			}
		});

		it(`follows the system when no ancestor has a mode (${system})`, async () => {
			const { page, of } = await opened(system);
			try {
				expect(await of('alone')).toBe(system === 'dark' ? DARK : LIGHT);
			} finally {
				await page.close();
			}
		});

		it(`keeps its own mode when it has one, whatever the ancestor or the system says (${system})`, async () => {
			const { page, of } = await opened(system);
			try {
				expect(await of('own-light')).toBe(LIGHT);
				expect(await of('own-dark')).toBe(DARK);
				expect(await of('own-light-alone')).toBe(LIGHT);
				expect(await of('own-dark-alone')).toBe(DARK);
			} finally {
				await page.close();
			}
		});
	}
});
