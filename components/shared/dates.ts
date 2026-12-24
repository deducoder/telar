/** A day as text, `YYYY-MM-DD`: two of them compare as text, and neither has an hour that a time zone could move to another day. */
export type Day = string;

/** The first and the last day a calendar knows. */
export const FIRST: Day = '0001-01-01';
export const LAST: Day = '9999-12-31';

const DAY = 86400000;

function dated(year: number, month: number, day: number): Date {
	const date = new Date(0);
	// Date.UTC takes the years under 100 as those of 1900
	date.setUTCFullYear(year, month, day);
	return date;
}

export const yearOf = (day: Day) => Number(day.slice(0, 4));
/** From 0, as January. */
export const monthOf = (day: Day) => Number(day.slice(5, 7)) - 1;
const toDate = (day: Day) => dated(yearOf(day), monthOf(day), Number(day.slice(8, 10)));

const text = (year: number, month: number, day: number): Day => `${String(year).padStart(4, '0')}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
const toDay = (date: Date): Day => text(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

/** The same text when it is a day that exists. */
export function readDay(value: string | null | undefined): Day | undefined {
	return value && /^\d{4}-\d{2}-\d{2}$/.test(value) && toDay(toDate(value)) === value ? value : undefined;
}

/** The day it is where the person is. */
export function today(): Day {
	const now = new Date();
	return text(now.getFullYear(), now.getMonth(), now.getDate());
}

export const addDays = (day: Day, days: number): Day => toDay(new Date(toDate(day).getTime() + days * DAY));

/** The same day of another month, or its last one when that month is shorter. */
export function addMonths(day: Day, months: number): Day {
	const month = monthOf(day) + months;
	const last = dated(yearOf(day), month + 1, 0);
	return toDay(dated(yearOf(day), month, Math.min(Number(day.slice(8, 10)), last.getUTCDate())));
}

// The days after the last year a calendar knows take one more digit, and would not compare as text
const isAfter = (day: Day, last: Day) => day.length > LAST.length || day > last;

/** The nearest day between two. */
export const within = (day: Day, first: Day, last: Day): Day => (isAfter(day, last) ? last : day < first ? first : day);

export const isWithin = (day: Day, first: Day, last: Day) => !isAfter(day, last) && day >= first;

/** How many days it is from its Monday. */
export const weekday = (day: Day) => (toDate(day).getUTCDay() + 6) % 7;

export const firstOfMonth = (day: Day): Day => `${day.slice(0, 8)}01`;

/** The six weeks, from Monday, where the month of a day fits: the days that are left over are of the months next to it. After the last day there is, a place has none. */
export function weeksOf(day: Day): (Day | undefined)[][] {
	const first = firstOfMonth(day);
	const monday = addDays(first, -weekday(first));
	return Array.from({ length: 6 }, (_, week) => Array.from({ length: 7 }, (_, at) => {
		const one = addDays(monday, week * 7 + at);
		return isAfter(one, LAST) ? undefined : one;
	}));
}

/** Writes a day in a language, always of the calendar the weeks are drawn from. */
export function writer(locale: string, options: Intl.DateTimeFormatOptions): (day: Day) => string {
	const format = new Intl.DateTimeFormat(locale, { ...options, calendar: 'gregory', timeZone: 'UTC' });
	return (day) => format.format(toDate(day));
}
