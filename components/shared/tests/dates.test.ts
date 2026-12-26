import { describe, expect, it } from 'vitest';
import { addDays, addMonths, readDay, weekday, weeksOf, writer } from '../dates';

describe('the days of a calendar', () => {
	it('are texts, and only the ones that exist are read', () => {
		expect(readDay('2028-02-29')).toBe('2028-02-29');
		for (const wrong of ['2027-02-29', '2026-13-01', '2026-1-1', '22/12/2026', '', null, undefined]) expect(readDay(wrong)).toBeUndefined();
	});

	it('are counted across months and years, also in the first centuries', () => {
		expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
		expect(addDays('0050-01-01', -1)).toBe('0049-12-31');
	});

	it('stay in the month they go to: the 31st goes to the last day of a shorter one', () => {
		expect(addMonths('2027-01-31', 1)).toBe('2027-02-28');
		expect(addMonths('2028-02-29', -12)).toBe('2027-02-28');
		expect(addMonths('2026-12-15', 1)).toBe('2027-01-15');
	});

	it('fill six weeks from Monday, also for a month that would fit in four', () => {
		const weeks = weeksOf('2027-02-10');
		expect(weeks.map((week) => week.length)).toEqual([7, 7, 7, 7, 7, 7]);
		expect([weeks[0][0], weeks[5][6]]).toEqual(['2027-02-01', '2027-03-14']);
		expect(weekday(weeks[0][0])).toBe(0);
	});

	it('end with the year 9999: the places after its last day are of no day', () => {
		const weeks = weeksOf('9999-12-15');
		expect(weeks.map((week) => week.length)).toEqual([7, 7, 7, 7, 7, 7]);
		expect(weeks.flat().filter(Boolean).at(-1)).toBe('9999-12-31');
		expect(weeks.flat().filter((one) => !one)).toHaveLength(9);
	});

	it('are written as they are, whatever the time zone', () => {
		const zone = process.env.TZ;
		try {
			for (const one of ['Pacific/Kiritimati', 'Pacific/Pago_Pago']) {
				process.env.TZ = one;
				expect(writer('es-MX', { dateStyle: 'long' })('2026-12-22')).toBe('22 de diciembre de 2026');
			}
		} finally {
			if (zone === undefined) delete process.env.TZ;
			else process.env.TZ = zone;
		}
	});
});
