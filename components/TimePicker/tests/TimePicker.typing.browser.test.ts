import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';
import { chosen, hour } from '../../../tests/browser/columns';

afterAll(closeHarness);

const field = 'input[role="combobox"]';
const shown = (page: FixturePage) => page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap:not(.is-closed)')?.getAnimations().length === 0);
const value = (page: FixturePage) => page.raw.textContent('#value');
const text = (page: FixturePage) => page.raw.inputValue(field);
/** Writes over what the field has, letter by letter. */
async function write(page: FixturePage, typed: string) {
	await page.raw.locator(field).selectText();
	await page.raw.keyboard.type(typed);
}

describe('a time that is typed', () => {
	it.each([
		['24', '10:15', '10:15', '10:15'],
		['24', '1015', '10:15', '10:15'],
		['24', '9', '09:00', '09:00'],
		['24', '5:20 pm', '17:20', '17:20'],
		['12', '520p', '17:20', '5:20 pm'],
		['12', '17:20', '17:20', '5:20 pm'],
		// Without its half of the day it keeps the one of the time before, 10:30
		['12', '8:05', '08:05', '8:05 am']
	])('in %s hours, as "%s", is %s once the field is left', async (cycle, typed, time, seen) => {
		const page = await openFixture('TimePickerFixture', { width: 1280, height: 800, props: { cycle } });
		try {
			await page.raw.waitForSelector(field);
			await write(page, typed);
			// What is written stays as it is written until the field is left
			expect(await text(page)).toBe(typed);
			await page.raw.keyboard.press('Tab');
			await page.raw.waitForFunction((time) => document.querySelector('#value')!.textContent === time, time);
			expect(await text(page)).toBe(seen);
		} finally {
			await page.close();
		}
	});

	it('keeps the half of the day of the time before, as many times as it is typed', async () => {
		const page = await openFixture('TimePickerFixture', { width: 1280, height: 800, props: { cycle: '12', value: '16:30' } });
		try {
			await page.raw.waitForSelector(field);
			await write(page, '5:10');
			await page.raw.keyboard.press('Enter');
			expect([await value(page), await text(page)]).toEqual(['17:10', '5:10 pm']);
			await write(page, '12:10');
			await page.raw.keyboard.press('Enter');
			expect([await value(page), await text(page)]).toEqual(['12:10', '12:10 pm']);
		} finally {
			await page.close();
		}
	});

	it('is shown by the open panel as it is typed, and the arrow goes on from there', async () => {
		const page = await openFixture('TimePickerFixture', { width: 1280, height: 800 });
		try {
			// A click leaves the time selected, so what is typed takes its place
			await page.raw.click(field);
			await shown(page);
			await page.raw.keyboard.type('14:45');
			expect(await chosen(page)).toBe('14:45');
			expect([await text(page), await page.attribute(field, 'aria-expanded')]).toEqual(['14:45', 'true']);
			await page.raw.keyboard.press('ArrowDown');
			await page.raw.keyboard.press('ArrowDown');
			expect(await chosen(page)).toBe('15:45');
			expect([await text(page), await value(page)]).toEqual(['15:45', '15:45']);
			expect(await page.raw.locator(hour).evaluate((list) => list === document.activeElement)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('empties the value when everything is erased', async () => {
		const page = await openFixture('TimePickerFixture', { width: 1280, height: 800 });
		try {
			await page.raw.waitForSelector(field);
			await page.raw.locator(field).selectText();
			await page.raw.keyboard.press('Delete');
			await page.raw.keyboard.press('Tab');
			await page.raw.waitForFunction(() => document.querySelector('#value')!.textContent === '');
			expect(await text(page)).toBe('');
		} finally {
			await page.close();
		}
	});

	it('is typed with the keys of a keyboard on a touch tablet, whose own one does not come up', async () => {
		const page = await openFixture('TimePickerFixture', { width: 768, height: 1024, touch: true });
		try {
			await page.raw.waitForSelector(field);
			expect(await page.attribute(field, 'inputmode')).toBe('none');
			await page.raw.tap(field);
			await shown(page);
			await page.raw.keyboard.type('11:20');
			expect(await chosen(page)).toBe('11:20');
		} finally {
			await page.close();
		}
		const desktop = await openFixture('TimePickerFixture', { width: 1280, height: 800 });
		try {
			await desktop.raw.waitForSelector(field);
			expect(await desktop.attribute(field, 'inputmode')).toBeNull();
		} finally {
			await desktop.close();
		}
	});
});
