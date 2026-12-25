import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844, touch: true };
const { version } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as { version: string };
const importOf = (name: string) => `import ${name} from 'telar/components/${name}.svelte';`;

/** The import lines of a page, in order: the section each one is in, what it says, and where it goes on GitHub. */
const lines = (page: FixturePage) =>
	page.raw.locator('[data-import]').evaluateAll((all) => all.map((one) => ({ section: one.closest<HTMLElement>('[data-section]')?.dataset.section, says: one.querySelector('code')!.textContent, github: one.querySelector('a')!.getAttribute('href') })));

describe('how the manual says the way to import a component', () => {
	it('puts under the title of each component its import and the link to its folder on GitHub, once, and none in the header of the page', async () => {
		const page = await openManual('components/selection', DESKTOP);
		try {
			expect(await lines(page)).toEqual(
				[['pill-and-segmented', 'OptionGroup'], ['several-in-a-group', 'MultiChoice'], ['one-in-a-group', 'OneChoice'], ['days-of-the-week', 'Days']].map(([section, name]) => ({
					section,
					says: importOf(name),
					github: `https://github.com/deducoder/telar/tree/v${version}/components/${name}`
				}))
			);
			// Right under the title, before what the section says
			expect(await page.raw.locator('[data-import]').evaluateAll((all) => all.map((one) => one.parentElement!.previousElementSibling?.tagName))).toEqual(['H2', 'H2', 'H2', 'H2']);
		} finally {
			await page.close();
		}
	}, 60000);

	it('says once the one of a component with several examples, and one line for each of two that share a section', async () => {
		const page = await openManual('components/range-field', DESKTOP);
		try {
			expect(await page.raw.locator('[data-demo]').count()).toBeGreaterThan(3);
			expect((await lines(page)).map(({ section, says }) => [section, says])).toEqual([['range-field', importOf('RangeField')]]);
		} finally {
			await page.close();
		}
		const desktop = await openManual('components/desktop', DESKTOP);
		try {
			expect((await lines(desktop)).filter(({ section }) => section === 'toolbar-and-wide-rows').map(({ says }) => says)).toEqual([importOf('Toolbar'), importOf('WideRows')]);
		} finally {
			await desktop.close();
		}
	}, 60000);

	it('says none in a page of pieces that are only classes', async () => {
		const page = await openManual('components/footer', DESKTOP);
		try {
			expect(await page.raw.locator('[data-demo]').count()).toBeGreaterThan(0);
			expect(await lines(page)).toEqual([]);
		} finally {
			await page.close();
		}
	}, 60000);

	it('copies the import of its own component, on a phone, where every line stays inside the screen', async () => {
		const page = await openManual('components/inputs', PHONE);
		try {
			await page.raw.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (text: string) => void Reflect.set(window, '__copied', text) } }));
			const line = page.raw.locator('[data-section="upload-form"] [data-import]');
			await line.getByRole('button', { name: 'Copiar' }).tap();
			await expect.poll(() => page.raw.evaluate(() => Reflect.get(window, '__copied'))).toBe(importOf('Upload'));
			// Only the line that was pressed answers
			expect(await page.raw.locator('[data-import] button[aria-label="Copiado"]').count()).toBe(1);
			expect(await page.raw.locator('[data-import]').evaluateAll((all) => all.every((one) => one.getBoundingClientRect().right <= innerWidth))).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);
});
