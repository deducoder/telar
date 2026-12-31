import { afterAll, describe, expect, it } from 'vitest';
import { boards, offCanvas } from './manual/components';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

interface Room {
	text: string;
	top: number;
	bottom: number;
	left: number;
	right: number;
}

/** For every group of link rows an example draws: the room its first and last rows leave to its edges. */
const ROOMS = `[...document.querySelectorAll('[data-stage] .t-group')].filter((group) => group.querySelector(':scope > li > a.t-dl-row') && group.getBoundingClientRect().width).map((group) => {
	const rows = group.querySelectorAll(':scope > li > a.t-dl-row');
	const o = group.getBoundingClientRect(), first = rows[0].getBoundingClientRect(), last = rows[rows.length - 1].getBoundingClientRect();
	return { text: rows[0].textContent.trim(), top: Math.round(first.top - o.top), bottom: Math.round(o.bottom - last.bottom), left: Math.round(first.left - o.left), right: Math.round(o.right - first.right) };
})`;

/** The pages whose examples draw link rows. */
const drawing = ['components/badges', 'components/disclosure', 'components/figures', 'components/lists', 'components/navigation', 'components/steps', 'components/tab-screen'];

describe('link rows in the examples of the manual', () => {
	// One case for each page: each one opens a page and waits for it, and all of them in one case do not fit in its time limit
	for (const { path } of [...boards, ...offCanvas]) {
		it(`leave the same room on every side of their shape in ${path}, if it draws them`, async () => {
			const page = await openManual(path, { width: 390, height: 844, touch: true });
			try {
				await page.raw.waitForSelector('[data-stage]');
				await page.raw.waitForTimeout(500);
				const found = await page.raw.evaluate<Room[]>(ROOMS);
				// These pages draw them, and no other one does: the ones of Sheets have no box of their own
				expect(found.length > 0).toBe(drawing.includes(path));
				expect(found.filter((room) => new Set([room.top, room.bottom, room.left, room.right]).size > 1)).toEqual([]);
			} finally {
				await page.close();
			}
		});
	}

	it('are looked for in the pages that draw them', () => {
		expect([...boards, ...offCanvas].map((one) => one.path)).toEqual(expect.arrayContaining(drawing));
	});
});
