import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** Each piece that opens next to what opens it: its props in the fixture, what opens it and what appears. */
const pieces = [
	{ piece: 'Menu', props: {}, opener: 'button[aria-label="More"]', panel: '.t-menu-wrap:not(.is-closed)' },
	{ piece: 'DatePicker', props: { field: 'date' }, opener: 'button#field', panel: '.t-menu-wrap:not(.is-closed)' },
	{ piece: 'TimePicker', props: { field: 'time' }, opener: 'input#field', panel: '.t-menu-wrap:not(.is-closed)' },
	{ piece: 'Autocomplete', props: { field: 'city' }, opener: 'input#field', panel: '.t-menu-wrap:not(.is-closed)' },
	{ piece: 'Tooltip', props: {}, opener: 'button[aria-label="Descargar el recibo"]', panel: '.t-tip[style*="opacity: 1"]' }
] as const;
type Piece = (typeof pieces)[number];

const frames = (page: FixturePage) => page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

async function opened(one: Piece, props: Record<string, string>) {
	const page = await openFixture('MenuBoxFixture', { width: 1024, height: 900, props: { ...props, ...one.props } });
	await page.raw.waitForSelector(one.opener);
	// The keyboard shows a tooltip and its focus keeps it: a pointer that its button leaves would hide it
	if (one.piece === 'Tooltip') {
		await page.raw.keyboard.press('Shift');
		await page.raw.focus(one.opener);
	} else await page.raw.click(one.opener);
	return page;
}

/** Open and still there once it had time to look at its boxes, with its middle in sight, and how far it is from what opens it. */
const seen = async (page: FixturePage, one: Piece) => {
	await page.raw.waitForTimeout(400);
	return page.raw.evaluate(
		([opener, panel]) => {
			const wrap = document.querySelector(panel);
			if (!wrap) return { open: false, whole: false, gap: NaN, scale: 1 };
			const [field, box] = [document.querySelector(opener)!.getBoundingClientRect(), wrap.getBoundingClientRect()];
			const inside = (x: number, y: number) => wrap.contains(document.elementFromPoint(x, y));
			const [middle, y] = [(box.left + box.right) / 2, (box.top + box.bottom) / 2];
			const whole = inside(box.left + 6, y) && inside(box.right - 6, y) && inside(middle, box.top + 6) && inside(middle, box.bottom - 6);
			return { open: true, whole, gap: Math.max(box.top - field.bottom, field.top - box.bottom), scale: box.width / (wrap as HTMLElement).offsetWidth };
		},
		[one.opener, one.panel] as const
	);
};

const closed = (page: FixturePage, one: Piece) => page.raw.waitForFunction((panel) => !document.querySelector(panel), one.panel, { timeout: 2000 });
const zone = (page: FixturePage, act: string) => page.raw.evaluate((act) => void new Function('zone', act)(document.querySelector('#zone')), act);

describe.each(pieces)('$piece in a box that only seems to cut it', (one) => {
	it.each([
		{ name: 'an inline one', css: 'display:inline;overflow:hidden' },
		{ name: 'one without a box of its own', css: 'display:contents;overflow:hidden' }
	])('stays open and whole: $name', async ({ css }) => {
		const page = await opened(one, { css, center: '1' });
		try {
			expect(await seen(page, one)).toMatchObject({ open: true, whole: true });
		} finally {
			await page.close();
		}
	});

	it('stays open and whole where it goes out of the box, placed from another one over it', async () => {
		const page = await opened(one, { css: 'height:20px;overflow:hidden', loose: 'position:absolute;top:500px;left:400px' });
		try {
			expect(await seen(page, one)).toMatchObject({ open: true, whole: true });
		} finally {
			await page.close();
		}
	});
});

describe.each(pieces)('$piece in a box that does cut it', (one) => {
	it.each([
		{ name: 'a static one that is moved, for what is placed from it', css: 'height:120px;overflow:hidden;transform:translateX(1px)', loose: 'position:absolute;top:20px;left:300px' },
		{ name: 'one that contains its paint', css: 'height:120px;overflow:visible;contain:paint', loose: '' }
	])('is whole: $name', async ({ css, loose }) => {
		const page = await opened(one, { css, loose, center: '1' });
		try {
			expect(await seen(page, one)).toMatchObject({ open: true, whole: true });
		} finally {
			await page.close();
		}
	});

	it('goes with what opens it when the box scrolls to the side, and closes when it leaves by there', async () => {
		const page = await opened(one, { loose: 'margin-inline:400px 1600px;width:200px' });
		try {
			const gap = (await seen(page, one)).gap;
			const from = await page.raw.evaluate((opener) => document.querySelector(opener)!.getBoundingClientRect().left, one.opener);
			await zone(page, 'zone.scrollLeft = 100');
			await frames(page);
			expect(await page.raw.evaluate((opener) => document.querySelector(opener)!.getBoundingClientRect().left, one.opener)).toBeCloseTo(from - 100, 0);
			const after = await seen(page, one);
			expect(after).toMatchObject({ open: true, whole: true });
			expect(after.gap).toBeCloseTo(gap, 0);
			await zone(page, 'zone.scrollLeft = 900');
			await closed(page, one);
		} finally {
			await page.close();
		}
	});

	it('closes when what opens it goes behind a box that clips it, with another that scrolls inside', async () => {
		const page = await opened(one, { center: '1', css: 'height:200px;overflow:hidden', after: '900' });
		try {
			expect((await seen(page, one)).open).toBe(true);
			// A product that slides what it holds, without a scroll of a person
			await zone(page, 'zone.scrollTop = 300');
			await closed(page, one);
		} finally {
			await page.close();
		}
	});
});
