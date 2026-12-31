import { PNG } from 'pngjs';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';
import { PHONE, boxes, frames, past, pills, using } from '../../../tests/browser/table';

afterAll(closeHarness);

const WITH_BAR = { ...PHONE, props: { bar: '1', lines: '20', opens: '1', choose: '', above: '300', below: '1200' } };
/** What is seen and heard of the `AppBar`, and whether the pills of the table are there. */
const line = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const seen = (one: Element) => one.checkVisibility({ opacityProperty: true, visibilityProperty: true });
		const row = document.querySelector<HTMLElement>('.t-appbar-row')!;
		return { back: seen(row.querySelector('a')!), actions: seen(row.querySelector('.t-headpill')!), name: seen(row.querySelector('.t-appbar-name')!), heard: !row.inert, pills: Number(getComputedStyle(document.querySelector('.t-table-pill--end')!).opacity) };
	});
/** How many colors are drawn where a part of the table is: only one when something covers it. */
async function painted(page: FixturePage, selector: string): Promise<number> {
	const [{ left, top, width, height }] = await boxes(page, selector);
	const { data } = PNG.sync.read(await page.raw.screenshot({ clip: { x: left, y: top, width, height } }));
	return new Set(Array.from({ length: data.length / 4 }, (_, at) => data.subarray(at * 4, at * 4 + 3).join())).size;
}
const HERE = { back: true, actions: true, heard: true };
const GONE = { back: false, actions: false, name: false, heard: false };

describe('an AppBar over a Table on a phone', () => {
	it('gives its place whole to the title of the table that reaches it, and has it again when it goes back', () =>
		using(WITH_BAR, async (page) => {
			expect(await line(page)).toMatchObject({ ...HERE, name: false, pills: 0 });
			await past(page, -90);
			expect(await line(page)).toMatchObject({ ...HERE, name: true, pills: 0 });
			// It is pushed as far as the finger goes, and the title is never over it
			const at = async () => ({ bar: (await boxes(page, '.t-appbar-back'))[0], title: (await boxes(page, '.t-table-title'))[0], seen: Number((await page.style('.t-appbar-back', ['opacity'])).opacity) });
			const rest = (await at()).bar.top;
			for (const [by, seen] of [[-43, 0.75], [-32, 0.5], [-21, 0.25]]) {
				await past(page, by);
				const now = await at();
				expect(now.bar.top - rest, `${by}`).toBeCloseTo(-54 - by, 0);
				expect(now.seen, `${by}`).toBeCloseTo(seen, 1);
				expect(now.title.top, `${by}`).toBeGreaterThan(now.bar.bottom);
				expect((await line(page)).heard, `${by}`).toBe(true);
			}
			await past(page, -8);
			expect(await line(page)).toEqual({ ...GONE, pills: 0 });
			await past(page, 200);
			expect(await line(page)).toEqual({ ...GONE, pills: 1 });
			// Out of the keyboard too
			expect(await page.raw.evaluate(() => [...document.querySelectorAll<HTMLElement>('.t-appbar-row :is(a,button)')].some((one) => (one.focus(), document.activeElement === one)))).toBe(false);
			await past(page, -90);
			expect(await line(page)).toMatchObject({ ...HERE, name: true, pills: 0 });
		}));

	it('goes with the finger too when there is another table in the page', () =>
		using({ ...WITH_BAR, props: { ...WITH_BAR.props, twice: '1' } }, async (page) => {
			await past(page, -90);
			const [rest] = await boxes(page, '.t-appbar-back');
			await past(page, -32);
			expect((await boxes(page, '.t-appbar-back'))[0].top - rest.top).toBeCloseTo(-22, 0);
		}));

	it('leaves at once with less motion when choosing starts', () =>
		using({ ...WITH_BAR, reducedMotion: true, props: { ...WITH_BAR.props, above: '0' } }, async (page) => {
			await page.raw.getByRole('button', { name: 'Elegir varias' }).click();
			await expect.poll(async () => (await line(page)).heard).toBe(false);
			for (const part of ['.t-appbar-back', '.t-appbar-acts', '.t-appbar-name']) expect((await page.style(part, ['transition-duration']))['transition-duration'], part).toBe('0s');
		}));

	it('stays on a computer, also over a table as narrow as a phone, whose title goes with its list', () =>
		using({ width: 1280, height: 700, props: { ...WITH_BAR.props, box: '500', wide: '1' } }, async (page) => {
			await page.raw.locator('.t-table-head').getByRole('button', { name: 'Elegir varias' }).click();
			await frames(page);
			expect((await line(page)).heard).toBe(true);
			await page.scrollTo(700);
			await page.settled();
			expect((await line(page)).heard).toBe(true);
			expect((await boxes(page, '.t-table-head'))[0].bottom).toBeLessThan(0);
		}));

	it('does not move with less motion, and only fades', () =>
		using({ ...WITH_BAR, reducedMotion: true }, async (page) => {
			await past(page, -90);
			const [rest] = await boxes(page, '.t-appbar-back');
			await past(page, -32);
			expect((await boxes(page, '.t-appbar-back'))[0].top).toBe(rest.top);
			expect(Number((await page.style('.t-appbar-back', ['opacity'])).opacity)).toBeCloseTo(0.5, 1);
		}));

	it('is under what takes its place: the title as it arrives, and then the pills', () =>
		using(WITH_BAR, async (page) => {
			await past(page, 0);
			for (const part of ['.t-table-title', '.t-table-acts']) expect(await painted(page, part), part).toBeGreaterThan(8);
			await past(page, 200);
			for (const part of ['.t-table-up', '.t-table-acts']) expect(await painted(page, part), part).toBeGreaterThan(8);
			await page.raw.getByRole('button', { name: 'Elegir varias' }).click();
			await page.settled();
			for (const part of ['.t-table-all', '.t-table-done']) expect(await painted(page, part), part).toBeGreaterThan(8);
		}));

	it('has the pills of the table where its own buttons were', () =>
		using(WITH_BAR, async (page) => {
			await past(page, -90);
			const [bar] = await boxes(page, '.t-appbar-row');
			await past(page, 200);
			const { end: pill } = await pills(page);
			expect([pill.top, pill.bottom, pill.right]).toEqual([bar.top, bar.bottom, bar.right]);
		}));

	it('comes back when the table ends', () =>
		using(WITH_BAR, async (page) => {
			const [table] = await boxes(page, '.t-table');
			await past(page, table.height - 20);
			expect(await line(page)).toMatchObject({ ...HERE, pills: 0 });
		}));

	it('leaves while rows are chosen, also with the page at the top, and comes back with «Listo»', () =>
		using({ ...WITH_BAR, props: { ...WITH_BAR.props, above: '0' } }, async (page) => {
			await page.raw.getByRole('button', { name: 'Elegir varias' }).click();
			await frames(page);
			await page.settled();
			expect(await line(page)).toMatchObject(GONE);
			// Its title is still the one of the page
			expect(await page.raw.getByRole('heading', { name: 'Inventario' }).isVisible()).toBe(true);
			await page.raw.getByRole('button', { name: 'Listo' }).click();
			await frames(page);
			await page.settled();
			expect(await line(page)).toMatchObject(HERE);
		}));

	it('does the same in a box that scrolls', () =>
		using({ ...WITH_BAR, props: { ...WITH_BAR.props, scrolls: '1', below: '0' } }, async (page) => {
			await past(page, -90, true);
			expect(await line(page)).toMatchObject(HERE);
			await past(page, 200, true);
			expect(await line(page)).toEqual({ ...GONE, pills: 1 });
			await page.raw.evaluate(() => document.querySelector('#place')!.scrollTo(0, 0));
			await frames(page);
			await page.settled();
			expect(await line(page)).toMatchObject({ ...HERE, pills: 0 });
		}));

	it('stays when the table has room for its headers, whose title does not follow', () =>
		using({ width: 1024, height: 700, props: { ...WITH_BAR.props, choose: 'p1' } }, async (page) => {
			await page.scrollTo(700);
			await page.settled();
			expect((await line(page)).heard).toBe(true);
		}));
});
