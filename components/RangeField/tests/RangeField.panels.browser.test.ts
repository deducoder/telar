import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type Box, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const edges = ({ top, right, bottom, left }: Box) => [top, right, bottom, left].map(Math.round);
const shown = (page: FixturePage) => page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap:not(.is-closed)')?.getAnimations().length === 0);
/** What a person touches in a box, from 1. */
const boxed = (at: number) => `.t-range > div:nth-of-type(${at}) .t-affix`;

/** Opens the panel of a box, and says where the box and the panel are. What follows does not move, and nothing covers the panel. */
async function open(page: FixturePage, at: number, touch: boolean, panel: string) {
	const before = edges(await page.rect('#after'));
	if (touch) await page.raw.tap(boxed(at));
	else await page.raw.click(boxed(at));
	await page.raw.waitForSelector(`.t-range > div:nth-of-type(${at}) .t-menu-wrap:not(.is-closed)`);
	await shown(page);
	expect(edges(await page.rect('#after'))).toEqual(before);
	expect(await page.raw.locator('.t-menu-wrap:not(.is-closed)').count()).toBe(1);
	const over = await page.raw.locator('.t-menu-wrap:not(.is-closed)').evaluate((wrap) => {
		const { left, top, width, height } = wrap.getBoundingClientRect();
		return wrap.contains(document.elementFromPoint(left + width / 2, top + height / 2));
	});
	expect(over).toBe(true);
	return [await page.rect(boxed(at)), await page.rect(`.t-menu-wrap:not(.is-closed) > ${panel}`)];
}

describe('a range of dates on a tablet and a computer', () => {
	it.each([
		[1280, 800, false],
		[834, 1194, true]
	])('opens the calendar of Telar over the content at %i by %i, under each box: the first from its left edge and the second to its right one', async (width, height, touch) => {
		const page = await openFixture('RangeTypesFixture', { width, height, touch, props: { type: 'date', start: '2026-12-14', end: '2026-12-18', left: '100' } });
		try {
			await page.raw.waitForSelector('.t-date');
			const [first, one] = await open(page, 1, touch, '.t-cal');
			expect([one.top - first.bottom, one.left - first.left]).toEqual([8, 0]);
			const [second, other] = await open(page, 2, touch, '.t-cal');
			expect([other.top - second.bottom, Math.round(other.right - second.right)]).toEqual([8, 0]);
			await page.raw.locator('.t-menu-wrap:not(.is-closed)').getByText('22', { exact: true }).click();
			expect(await page.raw.textContent('#value')).toBe('2026-12-14 2026-12-22');
		} finally {
			await page.close();
		}
	});
});

describe('a range of dates on a phone', () => {
	it.each([390, 320])('leaves each touch to the calendar of the device at %i, with the whole day in its box', async (width) => {
		const page = await openFixture('RangeTypesFixture', { width, height: 700, touch: true, props: { type: 'date', start: '2026-12-14', end: '2026-12-18', optional: 'opcional' } });
		try {
			const under = await page.raw.locator('.t-range .t-affix').evaluateAll((all) =>
				all.map((one) => {
					const { x, y, width, height } = one.getBoundingClientRect();
					const at = document.elementFromPoint(x + width / 2, y + height / 2) as HTMLInputElement;
					return `${at.localName} ${at.type}`;
				})
			);
			expect(under).toEqual(['input date', 'input date']);
			await page.raw.getByLabel('Fin').fill('2026-12-20');
			expect(await page.raw.textContent('#value')).toBe('2026-12-14 2026-12-20');
			expect(await page.raw.locator('[role="dialog"], .t-fieldbtn').count()).toBe(0);
			// Only a phone of 320 has no room for the icon
			expect(await page.raw.locator('.t-range .t-ico').first().isVisible()).toBe(width > 320);
			const room = await page.raw.locator('.t-range input').evaluateAll((all) =>
				all.map((one) => {
					const { font, paddingLeft, paddingRight } = getComputedStyle(one);
					const pen = document.createElement('canvas').getContext('2d')!;
					pen.font = font;
					return one.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight) - pen.measureText('14 dic 2026').width;
				})
			);
			for (const free of room) expect(free).toBeGreaterThanOrEqual(0);
		} finally {
			await page.close();
		}
	});
});

describe('a range of times on a tablet and a computer', () => {
	it.each([
		[1280, 800, false],
		[834, 1194, true]
	])('opens the panel of Telar over the content at %i by %i, under each box and as wide as it', async (width, height, touch) => {
		const page = await openFixture('RangeTypesFixture', { width, height, touch, props: { type: 'time', start: '09:00', end: '13:00', left: '100' } });
		try {
			await page.raw.waitForSelector('[role="combobox"]');
			for (const at of [1, 2]) {
				const [box, panel] = await open(page, at, touch, '.t-times');
				expect([panel.top - box.bottom, Math.round(panel.left - box.left), Math.round(panel.width - box.width)]).toEqual([8, 0, 0]);
				// Half of 440, which is more than what a time alone takes
				expect(box.width).toBeGreaterThan(200);
			}
			// The keyboard of the screen would cover the panel of a tablet
			expect(await page.attribute('[role="combobox"]', 'inputmode')).toBe(touch ? 'none' : null);
		} finally {
			await page.close();
		}
	});
});

describe('a range of times on a phone', () => {
	it.each([390, 320])('leaves each touch to the clock of the device at %i, with its icon', async (width) => {
		const page = await openFixture('RangeTypesFixture', { width, height: 700, touch: true, props: { type: 'time', start: '09:00', end: '13:00' } });
		try {
			await page.raw.getByLabel('Hasta').fill('14:30');
			expect(await page.raw.textContent('#value')).toBe('09:00 14:30');
			expect(await page.raw.locator('[role="dialog"], [role="combobox"]').count()).toBe(0);
			expect(await page.raw.locator('.t-range .t-ico').evaluateAll((all) => all.filter((one) => one.getClientRects().length).length)).toBe(2);
			if (page.engine === 'chromium') {
				const cut = await page.raw.locator('.t-range input').evaluateAll((all) => all.map((one) => one.scrollWidth - one.clientWidth));
				expect(cut).toEqual([0, 0]);
			}
		} finally {
			await page.close();
		}
	});
});
