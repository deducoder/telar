import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

describe('Days in a real browser', () => {
	for (const theme of behaviorThemes) {
		it(`reaches 44 of touch area on every day and shows the chosen ones in the accent tint (${theme})`, async () => {
			const page = await openFixture('DaysFixture', { theme });
			try {
				const sizes = await page.evaluate<{ width: number; height: number }[]>(`[...document.querySelectorAll('.t-days > button')].map((el) => {
					const box = el.getBoundingClientRect();
					const style = getComputedStyle(el, '::before');
					const inset = Math.abs(parseFloat(style.top));
					return { width: box.width + inset * 2, height: box.height + inset * 2 };
				})`);
				expect(sizes).toHaveLength(7);
				for (const size of sizes) expect(Math.min(size.width, size.height)).toBeGreaterThanOrEqual(44);
				const [on, off] = await page.evaluate<string[][]>(`['[aria-pressed="true"]', '[aria-pressed="false"]'].map((s) => {
					const el = document.querySelector('.t-days > button' + s);
					const style = getComputedStyle(el);
					return [style.backgroundColor, style.color];
				})`);
				const accent = await page.evaluate<string>(`(() => { const p = document.createElement('i'); p.style.color = 'var(--accent)'; document.querySelector('.telar').append(p); const c = getComputedStyle(p).color; p.remove(); return c; })()`);
				expect(on[1]).toBe(accent);
				expect(on[0]).not.toBe(off[0]);
			} finally {
				await page.close();
			}
		});
	}

	it('centers its days in a field wider than the row, with its label and its help on the left', async () => {
		const page = await openFixture('DaysFixture', { width: 420, height: 600, props: { width: '370' } });
		try {
			const row = await page.rect('.t-days');
			const days = await page.raw.evaluate(() => [...document.querySelectorAll('.t-days > button')].map((el) => el.getBoundingClientRect().toJSON() as DOMRect));
			expect(Math.round(row.width)).toBe(370);
			for (const day of days) expect(day.width).toBe(40);
			for (let i = 1; i < days.length; i++) expect(days[i].left - days[i - 1].right).toBeCloseTo(8, 1);
			expect(days[0].left - row.left).toBeCloseTo(row.right - days[6].right, 1);
			expect(days[0].left - row.left).toBeCloseTo(21, 1);
			expect((await page.rect('.t-label')).left).toBeCloseTo(row.left, 1);
			const help = await page.raw.evaluate(() => {
				const range = document.createRange();
				range.selectNodeContents(document.querySelector('.t-help')!);
				return range.getBoundingClientRect().left;
			});
			expect(help).toBeCloseTo(row.left, 1);
		} finally {
			await page.close();
		}
	});

	it('fits in one row of 328', async () => {
		const page = await openFixture('DaysFixture');
		try {
			const row = await page.rect('.t-days');
			const last = await page.rect('.t-days > button:last-child');
			expect(row.height).toBe(40);
			expect(last.right).toBeLessThanOrEqual(row.right + 0.5);
		} finally {
			await page.close();
		}
	});

	/** The row of the days inside a field that is `row` wide, as a sheet gives it to a phone of 320 (320 - 16 - 16 = 288). */
	const measure = async (row: number) => {
		const page = await openFixture('DaysFixture', { width: 320, height: 600, props: { width: String(row) } });
		try {
			return await page.evaluate<{ row: number; last: number; buttons: { width: number; height: number; touch: number }[]; gap: number }>(`(() => {
				const days = document.querySelector('.t-days');
				const box = days.getBoundingClientRect();
				const buttons = [...days.children].map((el) => {
					const b = el.getBoundingClientRect();
					const inset = Math.abs(parseFloat(getComputedStyle(el, '::before').top));
					return { width: b.width, height: b.height, touch: Math.min(b.width, b.height) + inset * 2 };
				});
				return { row: box.right, last: days.lastElementChild.getBoundingClientRect().right, buttons, gap: days.children[1].getBoundingClientRect().left - days.children[0].getBoundingClientRect().right };
			})()`);
		} finally {
			await page.close();
		}
	};

	it('fits the seven days in the 288 of a sheet on a 320 phone: round, with a gap of 4 and 44 of touch area', async () => {
		const m = await measure(288);
		expect(m.last).toBeLessThanOrEqual(m.row + 0.5);
		expect(m.gap).toBeCloseTo(4, 1);
		for (const b of m.buttons) {
			expect(Math.abs(b.width - b.height)).toBeLessThanOrEqual(0.5);
			expect(b.touch).toBeGreaterThanOrEqual(43.5);
		}
	});

	for (const row of [328, 340]) {
		it(`keeps buttons of 40 and a gap of 8 when the field is ${row} wide`, async () => {
			const m = await measure(row);
			expect(m.gap).toBeCloseTo(8, 1);
			for (const b of m.buttons) expect([b.width, b.height]).toEqual([40, 40]);
		});
	}
});
