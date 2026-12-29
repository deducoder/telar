import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';

afterAll(closeHarness);

const start = (props: Record<string, string> = {}, options: OpenOptions = {}) => openFixture('ListRowsFixture', { width: 390, props, ...options });
/** What a value of the stylesheet is in this page. */
const paint = (page: FixturePage, color: string) =>
	page.raw.evaluate((color) => {
		const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
		probe.style.color = color;
		const now = getComputedStyle(probe).color;
		probe.remove();
		return now;
	}, color);
const NONE = 'rgba(0, 0, 0, 0)';

describe.each(['light', 'dark'] as const)('List in %s', (theme) => {
	it('has its title over it, in sans of 18, where its box starts', async () => {
		const page = await start({ title: 'Mi espacio' }, { theme });
		try {
			const [title, box] = [await page.rect('h3'), await page.rect('ul')];
			expect([title.left, title.right, box.top - title.bottom]).toEqual([box.left, box.right, 16]);
			// The letters start there too, not only the box of the title
			expect(await page.raw.locator('h3').evaluate((one) => { const range = document.createRange(); range.selectNodeContents(one); return range.getBoundingClientRect().left; })).toBe(box.left);
			expect(await page.style('h3', ['fontSize', 'lineHeight', 'fontWeight', 'fontFamily'])).toEqual({ fontSize: '18px', lineHeight: '26px', fontWeight: '500', fontFamily: (await page.style('.t-dl-row', ['fontFamily'])).fontFamily });
			expect(await page.style('ul', ['backgroundColor', 'borderTopLeftRadius'])).toEqual({ backgroundColor: await paint(page, 'var(--surface-alt)'), borderTopLeftRadius: '16px' });
		} finally {
			await page.close();
		}
	});

	it('has no background of its own with plain, and its rows are as tall', async () => {
		const [box, plain] = [await start({}, { theme }), await start({ plain: '1' }, { theme })];
		try {
			expect(await plain.style('ul', ['backgroundColor', 'boxShadow', 'paddingTop'])).toEqual({ backgroundColor: NONE, boxShadow: 'none', paddingTop: '0px' });
			const heights = (page: FixturePage) => page.raw.locator('.t-dl-row').evaluateAll((all) => all.map((one) => one.getBoundingClientRect().height));
			expect(await heights(plain)).toEqual(await heights(box));
		} finally {
			await box.close();
			await plain.close();
		}
	});
});

describe('List', () => {
	it.each([320, 390])('with plain, writes its rows where its title is written, and only their shape goes past it, at %i', async (width) => {
		const page = await start({ title: 'Mi espacio', plain: '1' }, { width });
		try {
			const [title, row] = [await page.rect('h3'), await page.rect('.t-dl-row')];
			expect([row.left, row.right]).toEqual([title.left - 8, title.right + 8]);
			const written = await page.raw.locator('.t-dl-row').evaluateAll((all) => all.map((one) => [one.firstElementChild!.getBoundingClientRect().left, one.lastElementChild!.getBoundingClientRect().right]));
			for (const ends of written) expect(ends).toEqual([title.left, title.right]);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
		} finally {
			await page.close();
		}
	});

	it.each([[{ title: 'Mi espacio' }, 'Mi espacio'], [{}, 'Cuenta']])('is a list with its name for a screen reader, with %o', async (props, name) => {
		const page = await start(props as Record<string, string>);
		try {
			const list = page.raw.getByRole('list', { name, exact: true });
			expect(await list.count()).toBe(1);
			expect(await list.getByRole('listitem').count()).toBe(3);
			expect(await page.raw.getByRole('heading').count()).toBe(props.title ? 1 : 0);
		} finally {
			await page.close();
		}
	});
});
