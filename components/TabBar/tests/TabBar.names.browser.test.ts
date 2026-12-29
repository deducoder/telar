import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** The type of the names, how much the widest passes its place, how close two names get, and the boxes of the numbers. */
const read = () => {
	const places = [...document.querySelectorAll('.t-tabbar > a')];
	const names = places.map((one) => one.querySelector('span')!);
	const boxes = names.map((one) => one.getBoundingClientRect());
	const { fontSize, lineHeight } = getComputedStyle(names[0]);
	return {
		type: `${fontSize}/${lineHeight}`,
		lines: Math.max(...boxes.map((one) => one.height)) / parseFloat(lineHeight),
		past: Math.max(...boxes.map((one, at) => one.width - places[at].getBoundingClientRect().width)),
		apart: Math.min(...boxes.slice(1).map((one, at) => one.left - boxes[at].right)),
		page: document.documentElement.scrollWidth,
		numbers: [...document.querySelectorAll('.t-tabbar-badge')].map((one) => {
			const text = document.createRange();
			text.selectNodeContents(one);
			const [box, drawn] = [one.getBoundingClientRect(), text.getBoundingClientRect()];
			return { says: one.textContent, type: getComputedStyle(one).fontSize, height: box.height, room: box.width - drawn.width >= 9.5, circle: box.width === box.height };
		})
	};
};

describe('the names of the tab bar', () => {
	it.each([
		[320, '5', '12px/16px'],
		[359, '5', '12px/16px'],
		[360, '5', '13px/18px'],
		[390, '5', '13px/18px'],
		[320, '4', '13px/18px']
	])('at %s with %s places are set at %s in one line, and none touches the next', async (width, count, type) => {
		const page = await openFixture('TabBarNamesFixture', { width, height: 400, props: { count } });
		try {
			const found = await page.raw.evaluate(read);
			expect([found.type, found.lines, found.page]).toEqual([type, 1, width]);
			expect(found.apart).toBeGreaterThan(4);
			// «Productos» in 500 is one pixel and a half wider than one of five places at 320, where its ends are round
			expect(found.past).toBeLessThanOrEqual(width === 320 && count === '5' ? 2 : 0);
		} finally {
			await page.close();
		}
	});

	it('hold the number on an icon in 13: one digit in a circle of 18, and «9+» in a pill of the same height', async () => {
		const page = await openFixture('TabBarNamesFixture', { width: 390, height: 400 });
		try {
			expect((await page.raw.evaluate(read)).numbers).toEqual([
				{ says: '9+', type: '13px', height: 18, room: true, circle: false },
				{ says: '3', type: '13px', height: 18, room: true, circle: true }
			]);
		} finally {
			await page.close();
		}
	});
});
