import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, still, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const open = (options = {}, props: Record<string, string> = {}) => openFixture('TooltipArrowFixture', { width: 320, height: 700, props, ...options });
const control = (id: string) => `#${id} button`;

/** Shows the text of `#id` with the keyboard and waits until it has all of its ink. */
async function show(page: FixturePage, id: string) {
	await page.raw.keyboard.press('Shift');
	await page.raw.focus(control(id));
	await page.raw.waitForFunction((id) => {
		const tip = document.querySelector<HTMLElement>(`#${id} .t-tip`)!;
		return tip.style.visibility === 'visible' && getComputedStyle(tip).opacity === '1';
	}, id);
}

/** The arrow of `#id` beside its box and its control: its middle, how far it goes into the gap and what it measures, in px of its style. */
const drawn = (page: FixturePage, id: string) =>
	page.raw.evaluate((id) => {
		const tip = document.querySelector<HTMLElement>(`#${id} .t-tip`)!;
		const arrow = tip.querySelector<HTMLElement>(':scope > .t-arrow')!;
		const [box, point, at] = [tip, arrow, document.querySelector(`#${id} button`)!].map((one) => one.getBoundingClientRect());
		const [x, y] = [(point.left + point.right) / 2, (point.top + point.bottom) / 2];
		const under = y > (box.top + box.bottom) / 2;
		return {
			size: parseFloat(getComputedStyle(arrow).width),
			x,
			middle: (at.left + at.right) / 2,
			fromLeft: x - box.left,
			fromRight: box.right - x,
			/** The side of the box where the arrow is. */
			side: under ? 'bottom' : 'top',
			/** The box is on the other side of the control. */
			box: box.bottom <= at.top ? 'over' : box.top >= at.bottom ? 'under' : 'across',
			onEdge: Math.abs(y - (under ? box.bottom : box.top)),
			/** Between the point of the arrow and the control. */
			room: under ? at.top - point.bottom : point.top - at.bottom,
			whole: box.left >= 0 && box.right <= document.documentElement.clientWidth && box.top >= 0 && box.bottom <= innerHeight
		};
	}, id);

/** The arrow goes to the middle of `#id`, from the edge of its box that is next to it. */
async function points(page: FixturePage, id: string, side: 'top' | 'bottom' = 'bottom') {
	const wanted = [side, side === 'bottom' ? 'over' : 'under', true, true];
	const state = async () => {
		const seen = await drawn(page, id);
		return [seen.side, seen.box, seen.whole, Math.abs(seen.x - seen.middle) <= 1];
	};
	await expect.poll(state, { message: id }).toEqual(wanted);
	const seen = await drawn(page, id);
	expect(seen.onEdge, id).toBeLessThanOrEqual(1);
}

describe('the arrow of the text of a control', () => {
	it.each([
		['a Tooltip', 'middle', 'Lo ven todos al instante'],
		['the name of an IconButton', 'name', 'Guardar']
	])('is one of 9 to the middle of its control, and adds nothing to the text or its box: %s', async (_, id, text) => {
		const page = await open();
		try {
			await show(page, id);
			await points(page, id);
			const seen = await drawn(page, id);
			expect(seen.size).toBe(9);
			expect(seen.room).toBeGreaterThan(0);
			const tip = page.raw.locator(`#${id} .t-tip`);
			expect(await tip.textContent()).toBe(text);
			expect(await tip.evaluate((one) => (one as HTMLElement).offsetHeight)).toBe(30);
			// The gap to the control is as without it: the pointer finds nothing of the arrow there
			expect(await tip.evaluate((one) => {
				const { left, right, bottom } = one.querySelector('.t-arrow')!.getBoundingClientRect();
				return one.contains(document.elementFromPoint((left + right) / 2, bottom - 2));
			})).toBe(false);
		} finally {
			await page.close();
		}
	});

	it.each(['start', 'end', 'name-start', 'name-end'])('goes to its control at a side of the window, with its box whole: %s', async (id) => {
		const page = await open();
		try {
			await show(page, id);
			await points(page, id);
		} finally {
			await page.close();
		}
	});

	it('stays in the straight part of the box by a control narrower than its corner', async () => {
		const page = await open();
		try {
			await show(page, 'narrow');
			const seen = await drawn(page, 'narrow');
			// 8 of corner and half of what the arrow covers of the edge
			expect(seen.fromLeft).toBeCloseTo(14, 0);
			expect(seen.whole).toBe(true);
		} finally {
			await page.close();
		}
	});

	it.each(['middle', 'name', 'name-end'])('goes to its control in an app drawn bigger: %s', async (id) => {
		const page = await open({ width: 640 }, { zoom: '1.5' });
		try {
			await show(page, id);
			await points(page, id);
		} finally {
			await page.close();
		}
	});

	it.each(['middle', 'name', 'end', 'name-end'])('changes side with a text that has no room over its control: %s', async (id) => {
		const page = await open();
		try {
			await up(page, id);
			await show(page, id);
			await points(page, id, 'top');
		} finally {
			await page.close();
		}
	});

	it.each(['middle', 'name'])('follows its box to the other side and back while the page scrolls: %s', async (id) => {
		const page = await open();
		const put = (top: number) => page.raw.locator(control(id)).evaluate((one, top) => window.scrollBy(0, one.getBoundingClientRect().top - top), top);
		try {
			await put(200);
			await show(page, id);
			await points(page, id);
			await put(10);
			await points(page, id, 'top');
			await put(200);
			await points(page, id);
		} finally {
			await page.close();
		}
	});
});

describe('the arrow of a text over what holds its control', () => {
	it.each(['sheet', 'dialog', 'scroll'])('goes to its control, with the box at a side or in the middle, in a %s', async (box) => {
		const page = await openFixture('TooltipAroundFixture', { width: 320, height: 700, props: { box } });
		try {
			for (const id of ['button', 'long', 'icon']) {
				await page.raw.locator(control(id)).scrollIntoViewIfNeeded();
				await still(page.raw, control(id));
				await show(page, id);
				await expect.poll(async () => {
					const seen = await drawn(page, id);
					return [seen.box !== 'across', (seen.side === 'bottom') === (seen.box === 'over'), seen.whole, Math.abs(seen.x - seen.middle) <= 1, seen.onEdge <= 1];
				}, { message: id }).toEqual([true, true, true, true, true]);
				await page.raw.evaluate(() => (document.activeElement as HTMLElement).blur());
			}
		} finally {
			await page.close();
		}
	});
});

/** From the edge of the box that has the arrow to the middle of the arrow, out of the box. */
const out = (page: FixturePage, id: string) =>
	page.raw.locator(`#${id} .t-tip`).evaluate((tip) => {
		const [box, point] = [tip, tip.querySelector('.t-arrow')!].map((one) => one.getBoundingClientRect());
		const y = (point.top + point.bottom) / 2;
		return y > (box.top + box.bottom) / 2 ? y - box.bottom : box.top - y;
	});

/** With no room over it, the control goes to the top of the window, where its text comes out under it. */
const up = (page: FixturePage, id: string) => page.raw.locator(control(id)).evaluate((one) => window.scrollBy(0, one.getBoundingClientRect().top - 10));

/** The colors of the screen down the middle of the arrow: from over its base to past the edge of the box. */
async function across(page: FixturePage, id: string) {
	const { x, edge } = await page.raw.locator(`#${id} .t-tip`).evaluate((tip) => {
		const { left, right } = tip.querySelector('.t-arrow')!.getBoundingClientRect();
		return { x: (left + right) / 2, edge: tip.getBoundingClientRect().bottom };
	});
	const picture = await page.raw.screenshot({ clip: { x: Math.floor(x), y: Math.round(edge) - 4, width: 1, height: 7 }, scale: 'css' });
	return page.raw.evaluate(async (data) => {
		const picture = await createImageBitmap(await (await fetch(data)).blob());
		const canvas = new OffscreenCanvas(picture.width, picture.height).getContext('2d')!;
		canvas.drawImage(picture, 0, 0);
		return Array.from({ length: picture.height }, (_, y) => canvas.getImageData(0, y, 1, 1).data.slice(0, 3).join());
	}, `data:image/png;base64,${picture.toString('base64')}`);
}

describe('the arrow and its box as one piece', () => {
	it.each(['light', 'dark'] as const)('have the same surface and line, with no line between them: %s', async (theme) => {
		const page = await open({ theme });
		try {
			await show(page, 'middle');
			const colors = await page.raw.locator('#middle .t-tip').evaluate((tip) => {
				const [box, arrow] = [getComputedStyle(tip), getComputedStyle(tip.querySelector('.t-arrow')!)];
				return { surface: [box.backgroundColor, arrow.backgroundColor], ring: box.boxShadow, line: arrow.borderRightColor };
			});
			expect(colors.surface[1]).toBe(colors.surface[0]);
			expect(colors.ring).toContain(colors.line);
			const seen = await across(page, 'middle');
			expect(new Set(seen).size, seen.join(' | ')).toBe(1);
			// The ring goes around the box, one px wide: the lines of the arrow start in the middle of it
			expect(await out(page, 'middle')).toBeCloseTo(0.5, 1);
			await page.raw.evaluate(() => (document.activeElement as HTMLElement).blur());
			await up(page, 'middle');
			await show(page, 'middle');
			await points(page, 'middle', 'top');
			expect(await out(page, 'middle')).toBeCloseTo(0.5, 1);
		} finally {
			await page.close();
		}
	});

	// Only Chromium draws with forced colors
	it.runIf(!process.env.TELAR_ENGINE || process.env.TELAR_ENGINE === 'chromium').each(['light', 'dark'] as const)('have the same line, with no line between them, with forced colors: %s', async (theme) => {
		const page = await open({ theme, prepare: (one: FixturePage['raw']) => one.emulateMedia({ forcedColors: 'active' }) });
		try {
			await show(page, 'middle');
			const colors = await page.raw.locator('#middle .t-tip').evaluate((tip) => [getComputedStyle(tip).outlineColor, getComputedStyle(tip.querySelector('.t-arrow')!).borderRightColor]);
			expect(colors[1]).toBe(colors[0]);
			const seen = await across(page, 'middle');
			expect(new Set(seen).size, seen.join(' | ')).toBe(1);
			// Here the line is inside the box
			expect(await out(page, 'middle')).toBeCloseTo(-0.5, 1);
			await page.raw.evaluate(() => (document.activeElement as HTMLElement).blur());
			await up(page, 'middle');
			await show(page, 'middle');
			await points(page, 'middle', 'top');
			expect(await out(page, 'middle')).toBeCloseTo(-0.5, 1);
		} finally {
			await page.close();
		}
	});
});
