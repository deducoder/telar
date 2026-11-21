import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

/** What a .telar gives to the variables that change with the mode and the accent. */
const looks = `(id) => {
	const style = getComputedStyle(document.getElementById(id));
	return ['surface', 'text', 'accent', 'line', 'veil'].map((name) => style.getPropertyValue('--' + name).trim()).join('|');
}`;

async function themed(system: 'light' | 'dark') {
	const page = await openFixture('ThemeInheritFixture', { theme: system });
	const look = (id: string) => page.raw.evaluate(`(${looks})('${id}')`) as Promise<string>;
	return { page, look };
}

describe('the mode of a .telar with no data-theme of its own', () => {
	for (const system of ['light', 'dark'] as const) {
		it(`takes the mode of the nearest ancestor that has one, whatever the system says (${system})`, async () => {
			const { page, look } = await themed(system);
			try {
				const [light, dark] = [await look('ref-light'), await look('ref-dark')];
				expect(light).not.toBe(dark);
				expect(await look('in-dark')).toBe(dark);
				expect(await look('in-light')).toBe(light);
				expect(await look('nested-in-dark')).toBe(dark);
				expect(await look('nested-in-light')).toBe(light);
				expect(await look('light-between')).toBe(light);
			} finally {
				await page.close();
			}
		});

		it(`follows the system when no ancestor has a mode (${system})`, async () => {
			const { page, look } = await themed(system);
			try {
				expect(await look('alone')).toBe(await look(system === 'dark' ? 'ref-dark' : 'ref-light'));
			} finally {
				await page.close();
			}
		});

		it(`keeps its own mode when it has one, whatever the ancestor or the system says (${system})`, async () => {
			const { page, look } = await themed(system);
			try {
				expect(await look('own-light')).toBe(await look('ref-light'));
				expect(await look('own-dark')).toBe(await look('ref-dark'));
			} finally {
				await page.close();
			}
		});

		it(`gives an accent its value of the mode it inherits (${system})`, async () => {
			const { page, look } = await themed(system);
			try {
				expect(await look('accent-in-dark')).toBe(await look('ref-dark-jade'));
				expect(await look('accent-light-between')).toBe(await look('ref-light-jade'));
				expect(await look('accent-alone')).toBe(await look(system === 'dark' ? 'ref-dark-jade' : 'ref-light-jade'));
			} finally {
				await page.close();
			}
		});
	}
});
