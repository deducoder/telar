import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, still, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** Each piece that opens next to what opens it: its props in the fixture, what opens it and what appears. */
const pieces = [
	{ piece: 'Menu', props: {}, opener: 'button[aria-label="More"]', panel: '.t-menu-wrap:not(.is-closed)' },
	{ piece: 'DatePicker', props: { field: 'date' }, opener: 'button#field', panel: '.t-menu-wrap:not(.is-closed)' },
	{ piece: 'TimePicker', props: { field: 'time' }, opener: 'input#field', panel: '.t-menu-wrap:not(.is-closed)' },
	{ piece: 'Autocomplete', props: { field: 'city' }, opener: 'input#field', panel: '.t-menu-wrap:not(.is-closed)' },
	{ piece: 'IconButton', props: {}, opener: 'button[aria-label="Descargar el recibo"]', panel: '.t-tip[style*="opacity: 1"]' }
] as const;
type Piece = (typeof pieces)[number];

const frames = (page: FixturePage) => page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

async function opened(one: Piece, props: Record<string, string>, { width = 1024, height = 900, layer = '' } = {}) {
	const page = await openFixture('MenuBoxFixture', { width, height, props: { ...props, ...one.props } });
	await page.raw.waitForSelector(one.opener);
	if (layer) await still(page.raw, layer);
	// The keyboard shows a tooltip and its focus keeps it: a pointer that its button leaves would hide it
	if (one.piece === 'IconButton') {
		await page.raw.keyboard.press('Shift');
		await page.raw.focus(one.opener);
	} else await page.raw.click(one.opener);
	return page;
}

/** Open and still there once it had time to look at its boxes, with its middle in sight, and how far it is from what opens it. */
const seen = async (page: FixturePage, one: Piece) => {
	await page.raw.waitForTimeout(400);
	// A slow machine is still moving it by then
	await page.raw.waitForFunction((panel) => !document.querySelector(panel)?.getAnimations({ subtree: true }).length, one.panel, { timeout: 5000 });
	if (await page.raw.locator(one.panel).count()) await still(page.raw, one.panel, 100);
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

	it('closes when what opens it goes behind a box that clips it', async () => {
		const page = await opened(one, { center: '1', css: 'height:200px;overflow:hidden', after: '900' });
		try {
			expect((await seen(page, one)).open).toBe(true);
			// A product that slides what it holds, without a scroll of a person
			await zone(page, 'zone.scrollTop = 120');
			await closed(page, one);
		} finally {
			await page.close();
		}
	});
});

describe.each(pieces)('$piece in a page or a box that is bigger or smaller', (one) => {
	// The zoom of its app is a zoom of the piece too: its 8 are 8 of its own, as those of its button
	it.each([
		{ name: 'a zoom of the app, in a box that scrolls', props: { zoom: '1.25', after: '600' }, by: 1.25 },
		{ name: 'a zoom of the app, in a box that does not', props: { zoom: '1.25', center: '1', before: '60' }, by: 1.25 },
		{ name: 'a smaller zoom of the app', props: { zoom: '0.8', after: '600' }, by: 0.8 },
		{ name: 'a zoom of the box', props: { css: 'zoom:1.5;height:120px' }, by: 1.5 },
		{ name: 'a box that is scaled', props: { css: 'height:100px;width:300px;transform:scale(1.4);transform-origin:0 0' }, by: 1 }
	])('is whole, 8 from what opens it: $name', async ({ props, by }) => {
		// Room for a calendar half as big again
		const page = await opened(one, props as Record<string, string>, { height: 1200 });
		try {
			const { open, whole, gap, scale } = await seen(page, one);
			expect([open, whole]).toEqual([true, true]);
			expect(scale).toBeCloseTo(by, 1);
			expect(gap).toBeCloseTo(8 * by, 0);
		} finally {
			await page.close();
		}
	});
});

describe.each(pieces)('$piece on a computer', (one) => {
	it.each([
		{ box: 'panel', layer: '.t-sidepanel-body' },
		{ box: 'sheet', layer: '.t-sheet' }
	])('is whole in the content of a $box, 8 from what opens it', async ({ box, layer }) => {
		const page = await opened(one, { box }, { width: 1440, layer });
		try {
			const { open, whole, gap } = await seen(page, one);
			expect([open, whole]).toEqual([true, true]);
			expect(gap).toBeCloseTo(8, 0);
		} finally {
			await page.close();
		}
	});
});

describe('the side of a menu in an app with a zoom', () => {
	it.each([
		{ name: 'at the right edge of its button', side: 'right', left: undefined },
		{ name: 'at the left margin of the screen', side: 'left', left: 16 }
	])('is $name, over a box and in it', async ({ side, left }) => {
		for (const props of [{ after: '600' }, { after: '0' }]) {
			const page = await opened(pieces[0], { side, zoom: '1.25', ...props });
			try {
				await page.raw.waitForTimeout(400);
				const [button, menu] = [await page.rect(pieces[0].opener), await page.rect(pieces[0].panel)];
				if (left === undefined) expect(menu.right).toBeCloseTo(button.right, 0);
				else expect(menu.left).toBeCloseTo(left, 0);
			} finally {
				await page.close();
			}
		}
	});
});
