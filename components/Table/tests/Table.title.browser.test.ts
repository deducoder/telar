import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';
import { PHONE, boxes, using } from '../../../tests/browser/table';

afterAll(closeHarness);

const LONG = { ...PHONE, props: { lines: '20', opens: '1', choose: '', below: '1200' } };
const up = (page: FixturePage) => page.raw.getByRole('button', { name: 'Ir al inicio de Productos' });
/** The way back is out of the keyboard and of a screen reader. */
const asleep = (page: FixturePage) => page.raw.evaluate(() => document.querySelector<HTMLElement>('.t-table-up')!.inert);
/** The table hears the scroll in the frame after it, and changes in the next one. */
const frames = (page: FixturePage) => page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
/** Scrolls to where the line of the title is `past` px over the place where it stays. */
async function past(page: FixturePage, past: number, box = false): Promise<void> {
	await page.raw.evaluate(
		([past, box]) => {
			const place = document.querySelector<HTMLElement>('#place')!;
			const from = box ? place : document.scrollingElement!;
			const stays = parseFloat(getComputedStyle(document.querySelector('.t-table-head')!).top) + (box ? place.getBoundingClientRect().top + parseFloat(getComputedStyle(place).paddingTop) : 0);
			from.scrollTo(0, from.scrollTop + document.querySelector('.t-table')!.getBoundingClientRect().top - stays + (past as number));
		},
		[past, box] as const
	);
	await frames(page);
	await page.settled();
}
/** How much is drawn of the title and of each pill, and where they are. */
const drawn = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const of = (selector: string) => {
			const one = document.querySelector(selector)!;
			const { left, right, top } = one.getBoundingClientRect();
			return { seen: Number(getComputedStyle(one).opacity), left, right, top };
		};
		return { title: of('.t-table-id'), up: of('.t-table-up'), start: of('.t-table-pill--start'), end: of('.t-table-pill--end'), sort: of('.t-table-acts button') };
	});

describe('the title of a Table while its list scrolls on a phone', () => {
	it('rests where it is, also when the table is nearer to the top than its pills', () =>
		using(LONG, async (page) => {
			expect((await boxes(page, '.t-table-head'))[0].top).toBe((await boxes(page, '.t-table'))[0].top);
			expect((await drawn(page)).title.seen).toBe(1);
		}));

	it('goes with the list and fades with the finger, and only once it is gone both pills come, together', () =>
		using(LONG, async (page) => {
			const rest = await drawn(page);
			expect([rest.title.seen, rest.up.seen, rest.start.seen, rest.end.seen]).toEqual([1, 0, 0, 0]);
			expect(await asleep(page)).toBe(true);
			await past(page, 6);
			const half = await drawn(page);
			expect(half.title.seen).toBeCloseTo(0.5, 1);
			expect([half.up.seen, half.start.seen, half.end.seen]).toEqual([0, 0, 0]);
			await past(page, 14);
			const gone = await drawn(page);
			expect([gone.title.seen, gone.up.seen, gone.start.seen, gone.end.seen]).toEqual([0, 0, 0, 0]);
			await past(page, 300);
			const over = await drawn(page);
			expect([over.title.seen, over.up.seen, over.start.seen, over.end.seen]).toEqual([0, 1, 1, 1]);
			expect(await up(page).innerText()).toBe('Productos');
			// Both where they were, and nothing moved sideways
			for (const one of ['up', 'start', 'end', 'sort'] as const) expect(over[one].top, one).toBe(rest[one].top);
			expect(over.sort.left).toBe(rest.sort.left);
			expect(over.up.left).toBe(rest.title.left);
			// Each pill is as wide as what it holds
			const [acts] = await boxes(page, '.t-table-acts');
			expect([over.end.left, over.end.right]).toEqual([acts.left, acts.right]);
			expect(over.start.right).toBeCloseTo(over.up.right, 0);
		}));

	it('comes back when the list does, after the pills, which leave faster', () =>
		using(LONG, async (page) => {
			const lasts = async () => (await page.style('.t-table-pill--end', ['transition-duration']))['transition-duration'].split(',')[0];
			await past(page, 300);
			const coming = await lasts();
			await page.scrollTo(0);
			await page.settled();
			expect((await drawn(page)).title.seen).toBe(1);
			expect((await drawn(page)).end.seen).toBe(0);
			const leaving = await lasts();
			expect([coming, leaving]).toEqual(['0.15s', '0.08s']);
		}));

	it('goes back to the start of the table with «↑ Productos», with the focus on what sorts', () =>
		using({ ...LONG, props: { ...LONG.props, above: '500' } }, async (page) => {
			await past(page, 600);
			expect((await drawn(page)).end.top).toBe(24);
			await up(page).click();
			await expect.poll(async () => Math.round((await boxes(page, '.t-table'))[0].top)).toBe(82);
			await page.settled();
			expect((await drawn(page)).title.seen).toBe(1);
			expect(await page.raw.evaluate(() => document.activeElement?.getAttribute('aria-label'))).toBe('Ordenar');
		}));

	it('changes its pills for the ones of choosing, over the same list', () =>
		using(LONG, async (page) => {
			await past(page, 300);
			const at = await page.raw.evaluate(() => scrollY);
			await page.raw.getByRole('button', { name: 'Elegir varias' }).click();
			await page.settled();
			const [all, done] = [(await boxes(page, '.t-table-all'))[0], (await boxes(page, '.t-table-done'))[0]];
			const over = await drawn(page);
			expect([over.start.seen, over.end.seen]).toEqual([1, 1]);
			expect([over.start.left, over.start.right]).toEqual([all.left, all.right].map((one) => expect.closeTo(one, 0)));
			expect([over.end.left, over.end.right]).toEqual([done.left, done.right].map((one) => expect.closeTo(one, 0)));
			expect(await page.raw.evaluate(() => scrollY)).toBe(at);
		}));

	it('leaves with the last row of the table, not before', () =>
		using(LONG, async (page) => {
			const [table] = await boxes(page, '.t-table');
			await past(page, table.height - 200);
			expect((await drawn(page)).end.seen).toBe(1);
			await past(page, table.height - 20);
			const over = await drawn(page);
			expect(over.end.seen).toBe(0);
			expect(await asleep(page)).toBe(true);
		}));

	it('does the same in a box that scrolls', () =>
		using({ ...LONG, props: { ...LONG.props, below: '0', scrolls: '1' } }, async (page) => {
			await past(page, 200, true);
			const over = await drawn(page);
			expect([over.title.seen, over.start.seen, over.end.seen]).toEqual([0, 1, 1]);
			expect(over.end.top).toBe((await boxes(page, '#place'))[0].top + 18);
		}));

	it('keeps what takes the focus out from under its pills', () =>
		using(LONG, async (page) => {
			await past(page, 700);
			await page.raw.evaluate(() => {
				const rows = [...document.querySelectorAll<HTMLElement>('tbody a')];
				rows.findLast((one) => one.getBoundingClientRect().bottom < 60)!.focus();
			});
			expect((await boxes(page, 'tbody a:focus'))[0].top).toBeGreaterThanOrEqual(76);
		}));

	it('has no movement with less motion', () =>
		using({ ...LONG, reducedMotion: true }, async (page) => {
			await past(page, 300);
			expect((await drawn(page)).end.seen).toBe(1);
			const { transform } = await page.style('.t-table-id', ['transform']);
			expect(transform).toBe('none');
			expect((await page.style('.t-table-pill--end', ['transition-duration']))['transition-duration']).toBe('0s');
		}));

	it('stays in its place when there is room for the headers', () =>
		using({ width: 1024, height: 600, props: LONG.props }, async (page) => {
			await page.scrollTo(600);
			expect((await boxes(page, '.t-table-head'))[0].top).toBeLessThan(0);
			expect(await page.raw.locator('.t-table-pill--end').isVisible()).toBe(false);
		}));
});
