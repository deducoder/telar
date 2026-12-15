import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

// The grid of QR (`t-qrgrid`): small tiles two per row on a phone, each with its name under it
const phone = { width: 390, height: 844, touch: true } as const;
type Opened = Awaited<ReturnType<typeof openFixture>>;
const boxes = (page: Opened, selector: string) =>
	page.raw.evaluate((s) => [...document.querySelectorAll(s)].map((node) => node.getBoundingClientRect().toJSON() as DOMRect), selector);

describe('a grid of small QR tiles', () => {
	it('puts the first two in a row 16 apart, the pair centered in the container', async () => {
		const page = await openFixture('QrGridFixture', phone);
		try {
			const box = await page.rect('#box');
			const tiles = await boxes(page, '#grid .t-qrtile');
			expect(tiles.length).toBe(3);
			for (const tile of tiles) {
				expect(tile.width).toBeCloseTo(160, 1);
				expect(tile.height).toBeCloseTo(160, 1);
			}
			expect(tiles[1].top).toBeCloseTo(tiles[0].top, 1);
			expect(tiles[1].left - tiles[0].right).toBeCloseTo(16, 1);
			expect(Math.abs(tiles[0].left - box.left - (box.right - tiles[1].right))).toBeLessThanOrEqual(1);
		} finally {
			await page.close();
		}
	});

	it('puts the name of each tile 8 under it, centered on it, at 15', async () => {
		const page = await openFixture('QrGridFixture', phone);
		try {
			const tiles = await boxes(page, '#grid .t-qrtile');
			const names = await boxes(page, '#grid figcaption');
			expect(names.length).toBe(3);
			for (const [i, name] of names.entries()) {
				expect(name.top - tiles[i].bottom, String(i)).toBeCloseTo(8, 1);
				expect(Math.abs(name.left + name.width / 2 - (tiles[i].left + tiles[i].width / 2)), String(i)).toBeLessThanOrEqual(1);
			}
			const type = await page.style('#grid figcaption', ['fontSize', 'lineHeight', 'textAlign']);
			expect(type).toEqual({ fontSize: '15px', lineHeight: '22px', textAlign: 'center' });
		} finally {
			await page.close();
		}
	});

	it('centers in the container the third tile, alone in the last row, 16 under the names of the first row', async () => {
		const page = await openFixture('QrGridFixture', phone);
		try {
			const box = await page.rect('#box');
			const tiles = await boxes(page, '#grid .t-qrtile');
			const names = await boxes(page, '#grid figcaption');
			expect(tiles[2].top - names[0].bottom).toBeCloseTo(16, 1);
			expect(Math.abs(tiles[2].left - box.left - (box.right - tiles[2].right))).toBeLessThanOrEqual(1);
		} finally {
			await page.close();
		}
	});
});
