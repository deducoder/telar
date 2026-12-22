import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, openPiece } from '../browser/harness';

afterAll(closeHarness);

const ORDER = ['primary', 'tonal', 'secondary', 'tertiary'];

/** Each row of hierarchies inside a container: its name, what it says and the buttons it shows, by form, size and whether it is off. */
const rows = (inside: string) => `[...document.querySelectorAll('${inside} [data-hierarchy]')].map((row) => ({
	name: row.dataset.hierarchy,
	says: row.querySelector('.t-help')?.textContent?.trim() ?? '',
	shows: [...row.querySelectorAll('button')].map((b) => [
		b.classList.contains('t-iconbtn') ? 'icon' : 'text',
		b.classList.contains('t-btn--small') ? 44 : b.classList.contains('t-iconbtn--large') ? 56 : b.classList.contains('t-iconbtn') ? 44 : 56,
		b.disabled ? 'off' : 'on'
	].join(' ')).sort()
}))`;

type Row = { name: string; says: string; shows: string[] };

describe('the four hierarchies of a button', () => {
	it('are in the manual in order, as text and as an icon in both sizes, on and off, each one saying when to use it', async () => {
		const page = await openManual('components/buttons', { width: 1280, height: 844 });
		try {
			const found = await page.evaluate<Row[]>(rows('[data-demo="hierarchies"]'));
			expect(found.map((row) => row.name)).toEqual(ORDER);
			for (const row of found) {
				expect(row.says.length, row.name).toBeGreaterThan(10);
				expect(row.shows, row.name).toEqual(['icon 44 off', 'icon 44 on', 'icon 56 on', 'text 44 on', 'text 56 off', 'text 56 on']);
			}
			expect(await page.raw.locator('main .t-iconbtn--solid').count(), 'the deprecated solid one is not an example').toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	for (const [piece, form, sizes] of [['Button', 'text', [56, 44]], ['IconButton', 'icon', [44, 56]]] as const) {
		it(`are in the gallery of ${piece} in order, in both sizes, on and off`, async () => {
			const page = await openPiece(piece);
			try {
				const found = await page.evaluate<Row[]>(rows('[data-state="Hierarchies"]'));
				expect(found.map((row) => row.name)).toEqual(ORDER);
				for (const row of found) expect(row.shows, row.name).toEqual([`${form} ${sizes[0]} off`, `${form} ${sizes[0]} on`, `${form} ${sizes[1]} on`].sort());
			} finally {
				await page.close();
			}
		});
	}
});
