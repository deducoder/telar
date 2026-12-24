/** A day as text, `YYYY-MM-DD`: two of them compare as text, and neither has an hour that a time zone could move to another day. */
export type Day = string;
/** The first and the last day a calendar knows. */
export declare const FIRST: Day;
export declare const LAST: Day;
export declare const yearOf: (day: Day) => number;
/** From 0, as January. */
export declare const monthOf: (day: Day) => number;
/** The same text when it is a day that exists. */
export declare function readDay(value: string | null | undefined): Day | undefined;
/** The day it is where the person is. */
export declare function today(): Day;
export declare const addDays: (day: Day, days: number) => Day;
/** The same day of another month, or its last one when that month is shorter. */
export declare function addMonths(day: Day, months: number): Day;
/** The nearest day between two. */
export declare const within: (day: Day, first: Day, last: Day) => Day;
/** Whether a day is between two; the ones after the last year a calendar knows, which take one more digit, are not. */
export declare const isWithin: (day: Day, first: Day, last: Day) => boolean;
/** How many days it is from its Monday. */
export declare const weekday: (day: Day) => number;
export declare const firstOfMonth: (day: Day) => Day;
/** The six weeks, from Monday, where the month of a day fits: the days that are left over are of the months next to it. */
export declare function weeksOf(day: Day): Day[][];
/** Writes a day in a language, always of the calendar the weeks are drawn from. */
export declare function writer(locale: string, options: Intl.DateTimeFormatOptions): (day: Day) => string;
