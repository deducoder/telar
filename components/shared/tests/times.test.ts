import { describe, expect, it } from 'vitest';
import { limitsOf, readTime, shownTime, timeOf, typedTime } from '../times';

describe('a time as text', () => {
	it('is read as HH:MM, also with the seconds of a database, and written as HH:MM, and anything else is no time', () => {
		expect(['00:00', '09:05', '23:59', '09:05:00', '09:05:59'].map(readTime)).toEqual([0, 545, 1439, 545, 545]);
		expect([0, 545, 1439].map(timeOf)).toEqual(['00:00', '09:05', '23:59']);
		expect(['24:00', '9:05', '09:60', '09:05:60', '09:05:0', '', null, undefined].map(readTime)).toEqual(Array(8).fill(undefined));
	});

	it('is shown in 24 hours, or in 12 with its am or pm', () => {
		expect([0, 545, 720, 1439].map((time) => shownTime(time, 24))).toEqual(['00:00', '09:05', '12:00', '23:59']);
		expect([0, 545, 720, 1439].map((time) => shownTime(time, 12))).toEqual(['12:00 am', '9:05 am', '12:00 pm', '11:59 pm']);
	});
});

describe('a time that is typed', () => {
	it.each([
		['1010', '10:10'],
		['930', '09:30'],
		['9', '09:00'],
		['10:10', '10:10'],
		[' 10.10 ', '10:10'],
		['10:10 pm', '22:10'],
		['1010PM', '22:10'],
		['9 p.m.', '21:00'],
		['12 am', '00:00'],
		['12:30 pm', '12:30'],
		['17:00', '17:00']
	])('is read with or without its colon, its am or its pm: %s', (text, time) => {
		expect(timeOf(typedTime(text, 24, 0)!)).toBe(time);
	});

	it.each(['', 'zz', '25:00', '10:60', '10:5', '13 pm', '0 am', '10:10 xm'])('is not read when it is no time: «%s»', (text) => {
		expect(typedTime(text, 24, 0)).toBeUndefined();
	});

	it('keeps in 12 hours the am or the pm of the time before it, and one over 12 says it on its own', () => {
		const typed = (text: string, before: string) => timeOf(typedTime(text, 12, readTime(before)!)!);
		expect([typed('6:30', '17:00'), typed('6:30', '09:00'), typed('12:15', '17:00'), typed('12:15', '09:00')]).toEqual(['18:30', '06:30', '12:15', '00:15']);
		expect([typed('6:30 am', '17:00'), typed('18:30', '09:00'), typed('0:15', '17:00')]).toEqual(['06:30', '18:30', '00:15']);
	});
});

describe('the limits of a time', () => {
	const between = (min?: string, max?: string, step = 1) => {
		const { first, last } = limitsOf(min, max, step);
		return [timeOf(first), timeOf(last)];
	};

	it('are the first and the last time that can be chosen with a step', () => {
		expect(between()).toEqual(['00:00', '23:59']);
		expect(between(undefined, undefined, 15)).toEqual(['00:00', '23:45']);
		expect(between('09:10', '18:20', 15)).toEqual(['09:15', '18:15']);
		expect(between('09:00', '18:00', 30)).toEqual(['09:00', '18:00']);
	});

	it('go past midnight when the last one is before the first one', () => {
		expect(limitsOf('18:00', '02:00', 1)).toEqual({ first: 1080, last: 1560 });
		expect(between('18:10', '02:10', 15)).toEqual(['18:15', '02:00']);
		// With the first one rounded to midnight there is nothing left before it
		expect(limitsOf('23:50', '02:00', 30)).toEqual({ first: 0, last: 120 });
	});

	it('are one time alone when both are the same one', () => {
		expect(between('18:00', '18:00')).toEqual(['18:00', '18:00']);
	});

	it('are those of the whole day when they leave nothing to choose', () => {
		expect(between('10:05', '10:10', 15)).toEqual(['00:00', '23:45']);
	});
});
