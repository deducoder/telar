import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844, touch: true };
const { version } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as { version: string };
const importOf = (name: string) => `import ${name} from '@deducoder/telar/components/${name}.svelte';`;

/** The import lines of a page, in order: the section each one is in, what it says, and where it goes on GitHub. */
const lines = (page: FixturePage) =>
	page.raw.locator('[data-import]').evaluateAll((all) => all.map((one) => ({ section: one.closest<HTMLElement>('[data-section]')?.dataset.section, says: one.querySelector('code')!.textContent, github: one.querySelector('a')!.getAttribute('href') })));

describe('how the manual says the way to import a component', () => {
	it('puts under the title of each component its import and the link to its folder on GitHub, once, and none in the header of the page', async () => {
		const page = await openManual('components/selection', DESKTOP);
		try {
			expect(await lines(page)).toEqual(
				[['try-it', 'OptionGroup'], ['days-of-the-week', 'Days']].map(([section, name]) => ({
					section,
					says: importOf(name),
					github: `https://github.com/deducoder/telar/tree/v${version}/components/${name}`
				}))
			);
			// Right under the title, before what the section says
			expect(await page.raw.locator('[data-import]').evaluateAll((all) => all.map((one) => one.parentElement!.previousElementSibling?.tagName))).toEqual(['H2', 'H2']);
		} finally {
			await page.close();
		}
	}, 60000);

	it('says once the one of a component with several examples, and one line for each of two that share a section', async () => {
		const page = await openManual('components/steps', DESKTOP);
		try {
			expect(await page.raw.locator('[data-demo]').count()).toBeGreaterThan(3);
			expect((await lines(page)).map(({ section, says }) => [section, says])).toEqual([['try-it', importOf('Steps')]]);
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
			const line = page.raw.locator('[data-section="stepper"] [data-import]');
			await line.getByRole('button', { name: 'Copiar' }).tap();
			await expect.poll(() => page.raw.evaluate(() => Reflect.get(window, '__copied'))).toBe(importOf('Stepper'));
			// Only the line that was pressed answers
			expect(await page.raw.locator('[data-import] button[aria-label="Copiado"]').count()).toBe(1);
			expect(await page.raw.locator('[data-import]').evaluateAll((all) => all.every((one) => one.getBoundingClientRect().right <= innerWidth))).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);
});

/** What the README of a component writes under a heading: the cells of its table, as they are read. */
const written = (name: string, heading: string) =>
	readFileSync(new URL(`../../components/${name}/README.md`, import.meta.url), 'utf8')
		.split(`\n## ${heading}\n`)[1]
		.split('\n## ')[0]
		.split('\n')
		.filter((line) => line.startsWith('|') && !line.startsWith('|---'))
		.map((line) => line.split(/(?<!\\)\|/).slice(1, -1).map((cell) => cell.trim().replace(/`/g, '').replaceAll('\\|', '|')));

/** The tables a component has in its page, by the title over each one. */
const tablesOf = (page: FixturePage, name: string) =>
	page.raw.locator(`[data-api="${name}"]`).evaluate((api) =>
		Object.fromEntries([...api.querySelectorAll('table')].map((table) => {
			const title = table.closest('.scroll')!.previousElementSibling!.cloneNode(true) as HTMLElement;
			title.querySelector('a')?.remove();
			return [title.textContent!.trim(), [...table.rows].map((row) => [...row.cells].map((cell) => cell.textContent!.trim()))];
		}))
	);

describe('the props of a component in the manual', () => {
	it('are at the end of a page with an example to try, all in sight, and say what its README says', async () => {
		const page = await openManual('components/steps', DESKTOP);
		try {
			// The title of its section is the one of the table, which has none of its own
			const rows = await page.raw.locator('[data-api="Steps"] tr').evaluateAll((all) => all.map((row) => [...(row as HTMLTableRowElement).cells].map((cell) => cell.textContent!.trim())));
			expect(rows).toEqual(written('Steps', 'Props'));
			const api = page.raw.locator('[data-api]');
			expect(await api.count()).toBe(1);
			expect(await api.evaluate((one) => [one.closest('section')!.previousElementSibling, one.closest('section')!.nextElementSibling].map((next) => (next as HTMLElement).dataset.section))).toEqual(['when-it-stops', 'which-one']);
			expect(await api.locator('button, details, [hidden]').count()).toBe(0);
			expect(await api.locator('tr').evaluateAll((rows) => rows.every((row) => row.checkVisibility() && row.getBoundingClientRect().height > 0))).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it('go after every other section of its page, and each table says its component where a section presents two', async () => {
		const page = await openManual('components/badges', DESKTOP);
		try {
			expect(await page.raw.locator('[data-api="Badge"]').evaluate((one) => (one.closest('[data-section="props"]')!.previousElementSibling as HTMLElement).dataset.section)).toBe('badge-statuses');
		} finally {
			await page.close();
		}
		const desktop = await openManual('components/desktop', DESKTOP);
		try {
			expect(Object.keys(await tablesOf(desktop, 'Toolbar'))).toEqual(['Toolbar props', 'Toolbar snippets', 'Toolbar events']);
			expect(await tablesOf(desktop, 'WideRows')).toMatchObject({ 'WideRows props': written('WideRows', 'Props') });
		} finally {
			await desktop.close();
		}
	}, 60000);

	it('are none in a page of pieces that are only classes', async () => {
		const page = await openManual('components/footer', DESKTOP);
		try {
			expect(await page.raw.locator('[data-api]').count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('look like the other tables of the manual, and their titles are not sections of the page', async () => {
		const page = await openManual('components/buttons', DESKTOP);
		try {
			const look = (selector: string) =>
				page.raw.locator(selector).first().evaluate((table) => {
					const of = (one: Element) => { const { fontFamily, fontSize, fontWeight, lineHeight, color, padding, borderBottom, verticalAlign } = getComputedStyle(one); return { fontFamily, fontSize, fontWeight, lineHeight, color, padding, borderBottom, verticalAlign }; };
					return [of(table.querySelector('th')!), of(table.querySelector('td')!)];
				});
			expect(await look('[data-api] table')).toEqual(await look('[data-which] table'));
			expect(await page.raw.locator('.t-toc a, nav a').evaluateAll((all) => all.filter((one) => /^(\w+ (props|snippets|events)|Snippets|Events)$/.test(one.textContent!.trim())).length)).toBe(0);
			const title = page.raw.locator('#button-props');
			expect(await title.getAttribute('aria-level')).toBe('3');
			// Its address stops under the bars of the manual, as the one of a section
			await title.locator('a').click();
			await expect.poll(() => title.evaluate((one) => location.hash === '#button-props' && one.getBoundingClientRect().top)).toBeGreaterThan(100);
			await page.raw.reload();
			await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached' });
			expect(await title.evaluate((one) => one.getBoundingClientRect().top)).toBeGreaterThan(140);
		} finally {
			await page.close();
		}
	}, 60000);

	it('slide sideways inside their own box on a phone of 390, and the page never does', async () => {
		for (const path of ['components/steps', 'components/desktop', 'components/line-items']) {
			const page = await openManual(path, PHONE);
			try {
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path).toBe(true);
				const boxes = await page.raw.locator('[data-api] .scroll').evaluateAll((all) => all.map((one) => ({ right: one.getBoundingClientRect().right, slides: getComputedStyle(one).overflowX, wide: one.scrollWidth > one.clientWidth })));
				expect(boxes.every(({ right, slides }) => right <= 390 && slides === 'auto'), path).toBe(true);
				if (path !== 'components/steps') continue;
				expect(boxes[0].wide).toBe(true);
				expect(await page.raw.locator('[data-api] td:nth-child(4)').first().evaluate((cell) => cell.getBoundingClientRect().width)).toBeGreaterThanOrEqual(240);
			} finally {
				await page.close();
			}
		}
	}, 90000);
});
