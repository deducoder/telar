import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';
import { chosen, hour, middle } from '../../../tests/browser/columns';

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

	it.each([
		['24', '1015', '08:30', '10:15'],
		['12', '520p', '08:30', '5 pm:20'],
		['12', '5:20 pm', '08:30', '5 pm:20']
	])('is shown by the open panel in %s hours, also without its colon: "%s"', async (cycle, typed, before, seen) => {
		const page = await openFixture('TimePickerFixture', { width: 1280, height: 800, props: { cycle, value: before } });
		try {
			await page.raw.click(field);
			await shown(page);
			await page.raw.keyboard.type(typed);
			expect(await chosen(page)).toBe(seen);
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

	it('leaves the columns where they are while what is written is not yet a time', async () => {
		const page = await openFixture('TimePickerFixture', { width: 1280, height: 800 });
		try {
			await page.raw.click(field);
			await shown(page);
			const seen: string[] = [];
			for (const key of '14:45') {
				await page.raw.keyboard.type(key);
				seen.push(await chosen(page));
			}
			expect(seen).toEqual(['01:00', '14:00', '14:00', '14:00', '14:45']);
			expect(await value(page)).toBe('10:30');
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

describe('a time that the field does not take', () => {
	const status = (page: FixturePage) => page.raw.textContent('[role="status"]');
	const sent = (page: FixturePage) => page.raw.textContent('#sent');

	it.each([
		['un minuto que no se ofrece', { step: '15' }, '10:20', 'Los minutos van de 15 en 15'],
		['una hora antes de min', { min: '09:00', max: '18:00' }, '8:00', 'Elige entre 09:00 y 18:00'],
		['una hora después de max', { min: '09:00', max: '18:00' }, '18:15', 'Elige entre 09:00 y 18:00'],
		['una hora antes del único límite', { min: '09:10' }, '8:00', 'Elige 09:15 o más tarde'],
		['una hora después del único límite', { max: '18:00' }, '19:00', 'Elige 18:00 o antes'],
		['una hora después de un horario que cruza la medianoche', { min: '18:00', max: '02:00', step: '1' }, '03:00', 'Elige entre 18:00 y 02:00'],
		['una hora antes de un horario que cruza la medianoche', { min: '18:00', max: '02:00', step: '1' }, '17:59', 'Elige entre 18:00 y 02:00'],
		['lo mismo en 12 horas', { min: '18:00', max: '02:00', cycle: '12' }, '3 am', 'Elige entre 6:00 pm y 2:00 am'],
		['un minuto que no se ofrece en ese horario', { min: '18:00', max: '02:00' }, '01:20', 'Los minutos van de 15 en 15'],
		['un texto que no es una hora', {}, 'mañana', 'Escribe una hora, como 10:15'],
		['un texto que no es una hora, con un ejemplo que sí se ofrece', { min: '12:00', step: '30' }, '25', 'Escribe una hora, como 12:00']
	])('dice por qué al salir: %s', async (_, props, typed, says) => {
		const page = await openFixture('TimeFormFixture', { width: 1280, height: 800, props: { value: '', ...props } });
		try {
			await page.raw.waitForSelector(field);
			await write(page, typed);
			expect(await status(page)).toBe('');
			await page.raw.keyboard.press('Tab');
			await page.raw.waitForFunction(() => document.querySelector('[role="status"]')!.textContent !== '');
			expect(await status(page)).toBe(says);
			// What was written stays there to be corrected, and it is not the time
			expect([await text(page), await value(page), await page.attribute(field, 'aria-invalid')]).toEqual([typed, '', 'true']);
			await page.raw.click('#send');
			expect(await sent(page)).toBe('');
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('time');
		} finally {
			await page.close();
		}
	});

	it('with Enter closes the panel, so what is wrong is read, and it is corrected by writing or with the columns', async () => {
		const page = await openFixture('TimeFormFixture', { width: 1280, height: 800 });
		try {
			await page.raw.click(field);
			await shown(page);
			await page.raw.keyboard.type('10:20');
			await page.raw.keyboard.press('Enter');
			await page.raw.waitForFunction(() => !document.querySelector('.t-times'));
			expect([await status(page), await text(page), await value(page), await sent(page)]).toEqual(['Los minutos van de 15 en 15', '10:20', '10:30', '']);
			// Writing again takes the error away until the field is left
			await page.raw.keyboard.press('End');
			await page.raw.keyboard.press('Backspace');
			expect([await status(page), await text(page)]).toEqual(['', '10:2']);
			await page.raw.keyboard.press('Enter');
			expect(await status(page)).not.toBe('');
			expect(await sent(page)).toBe('');
			// A column that moves is a time that can be chosen
			await page.raw.click(field);
			await shown(page);
			await chosen(page);
			const next = await middle(page, hour, 1);
			await page.raw.mouse.click(next.x, next.y);
			const after = await chosen(page);
			expect([await status(page), await text(page), await value(page)]).toEqual(['', after, after]);
			await page.raw.keyboard.press('Enter');
			await page.raw.waitForFunction(() => !document.querySelector('.t-times'));
			expect(await sent(page)).toBe('');
			await page.raw.keyboard.press('Enter');
			expect(await sent(page)).toBe(after);
		} finally {
			await page.close();
		}
	});

	it('sends with Enter what was just written', async () => {
		const page = await openFixture('TimeFormFixture', { width: 1280, height: 800 });
		try {
			await page.raw.waitForSelector(field);
			await write(page, '11:45');
			await page.raw.keyboard.press('Enter');
			expect([await sent(page), await status(page)]).toEqual(['11:45', '']);
		} finally {
			await page.close();
		}
	});
	it('sends HH:MM in 12 hours too, typed or chosen with the columns', async () => {
		const page = await openFixture('TimeFormFixture', { width: 1280, height: 800, props: { cycle: '12' } });
		try {
			await page.raw.waitForSelector(field);
			await write(page, '5:15 pm');
			await page.raw.click('#send');
			expect([await sent(page), await text(page)]).toEqual(['17:15', '5:15 pm']);
			await page.raw.click(field);
			await shown(page);
			await chosen(page);
			const next = await middle(page, hour, 1);
			await page.raw.mouse.click(next.x, next.y);
			expect(await chosen(page)).toBe('6 pm:15');
			await page.raw.keyboard.press('Escape');
			await page.raw.click('#send');
			expect([await sent(page), await text(page)]).toEqual(['17:15 18:15', '6:15 pm']);
		} finally {
			await page.close();
		}
	});

	it.each(['18:00', '23:45', '00:00', '02:00'])('sends %s of a schedule that crosses midnight', async (typed) => {
		const page = await openFixture('TimeFormFixture', { width: 1280, height: 800, props: { min: '18:00', max: '02:00', value: '' } });
		try {
			await page.raw.waitForSelector(field);
			await write(page, typed);
			await page.raw.click('#send');
			expect([await sent(page), await status(page)]).toEqual([typed, '']);
		} finally {
			await page.close();
		}
	});

	/** Sends the form as a product does by itself: no button takes the focus from the field. */
	const send = (page: FixturePage) =>
		page.raw.evaluate(() => new Promise<void>((done) => setTimeout(() => (document.querySelector('form')!.requestSubmit(), setTimeout(done)))));

	it.each([
		['10:30', '11:45'],
		['', '11:45'],
		// The one there was could not be sent
		['10:20', '11:45']
	])('sends what is written when the product sends the form and nobody left the field, from "%s"', async (before, typed) => {
		const page = await openFixture('TimeFormFixture', { width: 1280, height: 800, props: { value: before, required: 'true' } });
		try {
			await page.raw.waitForSelector(field);
			await write(page, typed);
			await send(page);
			expect([await sent(page), await value(page), await text(page), await status(page)]).toEqual([typed, typed, typed, '']);
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('time');
		} finally {
			await page.close();
		}
	});

	it('holds the form when the product sends it with something it does not take, and says why', async () => {
		const page = await openFixture('TimeFormFixture', { width: 1280, height: 800 });
		try {
			await page.raw.waitForSelector(field);
			await write(page, '10:20');
			expect(await status(page)).toBe('');
			await send(page);
			expect([await sent(page), await value(page), await text(page), await status(page)]).toEqual(['', '10:30', '10:20', 'Los minutos van de 15 en 15']);
		} finally {
			await page.close();
		}
	});

	it('forgets what was written when its form is reset', async () => {
		const page = await openFixture('TimeFormFixture', { width: 1280, height: 800 });
		try {
			await page.raw.waitForSelector(field);
			await write(page, 'x');
			await page.raw.keyboard.press('Tab');
			await page.raw.waitForFunction(() => document.querySelector('[role="status"]')!.textContent !== '');
			await page.raw.evaluate(() => document.querySelector('form')!.reset());
			await page.raw.waitForFunction(() => document.querySelector('[role="status"]')!.textContent === '');
			expect(await text(page)).toBe((await value(page)) ?? '');
		} finally {
			await page.close();
		}
	});
});
