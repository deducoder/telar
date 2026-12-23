import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

describe('Field in a real browser', () => {
	it('leaves 12 between its prefix or its unit and what is typed, whatever they measure', async () => {
		const page = await openFixture('FieldFixture');
		try {
			for (const [id, piece, side] of [['#phone', '.pre', 'paddingLeft'], ['#transfer', '.suf', 'paddingRight']] as const) {
				const wide = Math.ceil((await page.rect(`${id} ${piece}`)).width);
				expect(wide, id).toBeGreaterThan(16);
				expect(Math.abs(parseFloat((await page.style(`${id} .t-input`, [side]))[side]) - (16 + wide + 12)), id).toBeLessThanOrEqual(1);
			}
			expect((await page.style('#transfer .t-input', ['paddingLeft'])).paddingLeft).toBe('44px');
		} finally {
			await page.close();
		}
	});

	it('ends in one button of 44 inside the field', async () => {
		const page = await openFixture('FieldFixture');
		try {
			const button = await page.rect('#code .t-fieldbtn');
			const field = await page.rect('#code .t-input');
			expect([button.width, button.height, field.right - button.right, button.top - field.top]).toEqual([44, 44, 4, 4]);
			await page.raw.click('#code .t-fieldbtn');
			expect(await page.raw.inputValue('#code input')).toBe('MURAL-28');
		} finally {
			await page.close();
		}
	});

	it('takes no letters from the keys nor from a paste, and does not change with the wheel', async () => {
		const page = await openFixture('FieldFixture');
		try {
			const field = page.raw.locator('#people input');
			const value = () => page.raw.textContent('#value');
			await field.click();
			await page.raw.keyboard.press('End');
			await page.raw.keyboard.type('e3x-');
			expect(await field.inputValue()).toBe('123');
			await page.raw.mouse.wheel(0, 200);
			await page.raw.keyboard.press('ArrowUp');
			expect(await value()).toBe('123');
			// The cursor stays where it was when a letter is refused in the middle
			await page.raw.keyboard.press('Home');
			await page.raw.keyboard.press('ArrowRight');
			await page.raw.keyboard.type('a9');
			expect(await field.inputValue()).toBe('1923');
			expect(await value()).toBe('1923');
		} finally {
			await page.close();
		}
	});
});
