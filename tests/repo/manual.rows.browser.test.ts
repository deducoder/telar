import { afterAll, describe, expect, it } from 'vitest';
import { boards, offCanvas } from './playground/manual/components';
import { closeHarness, openManual } from './browser/harness';

afterAll(closeHarness);

interface Room {
	page: string;
	text: string;
	top: number;
	bottom: number;
	left: number;
	right: number;
}

/** For every group of link rows an example draws: the room its first and last rows leave to its edges. */
const ROOMS = `[...document.querySelectorAll('[data-stage] .t-group')].filter((group) => group.querySelector(':scope > .t-dl > a.t-dl-row') && group.getBoundingClientRect().width).map((group) => {
	const rows = group.querySelectorAll(':scope > .t-dl > a.t-dl-row');
	const o = group.getBoundingClientRect(), first = rows[0].getBoundingClientRect(), last = rows[rows.length - 1].getBoundingClientRect();
	return { text: rows[0].textContent.trim(), top: Math.round(first.top - o.top), bottom: Math.round(o.bottom - last.bottom), left: Math.round(first.left - o.left), right: Math.round(o.right - first.right) };
})`;

describe('link rows in the examples of the manual', () => {
	it('leave the same room on every side of their shape', async () => {
		const found: Room[] = [];
		for (const { path } of [...boards, ...offCanvas]) {
			const page = await openManual(path, { width: 390, height: 844, touch: true });
			try {
				await page.raw.waitForSelector('[data-stage]');
				await page.raw.waitForTimeout(500);
				found.push(...(await page.raw.evaluate<Room[]>(ROOMS)).map((room) => ({ ...room, page: path })));
			} finally {
				await page.close();
			}
		}
		// Lists and Sheets draw them
		expect(new Set(found.map((room) => room.page))).toEqual(new Set(['components/lists', 'components/sheets']));
		expect(found.filter((room) => new Set([room.top, room.bottom, room.left, room.right]).size > 1)).toEqual([]);
	});
});
