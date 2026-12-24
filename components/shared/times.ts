/** A time as the minutes from the start of its day: from 0, 00:00, to 1439, 23:59. In a schedule that crosses midnight, the ones after it go on: 1440 is 00:00 again. */
export type Time = number;
export type HourCycle = 12 | 24;

export const DAY = 1440;

const two = (number: number) => String(number).padStart(2, '0');

/** The time of a text `HH:MM`, as the field of the browser gives it. The seconds of one that has them, as in a database, say nothing here. */
export function readTime(value: string | null | undefined): Time | undefined {
	const read = value?.match(/^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/);
	return read ? Number(read[1]) * 60 + Number(read[2]) : undefined;
}

export const hourOf = (time: Time) => Math.floor(time / 60);
/** The hour that is read, from 0 to 23. */
export const clockHour = (hour: number) => hour % 24;
export const timeOf = (time: Time) => `${two(clockHour(hourOf(time)))}:${two(time % 60)}`;

const half = (hour: number) => (clockHour(hour) < 12 ? 'am' : 'pm');
/** An hour alone, as `09` or `9 am`. */
export const shownHour = (hour: number, cycle: HourCycle) => (cycle === 12 ? `${hour % 12 || 12} ${half(hour)}` : two(clockHour(hour)));
export const shownMinute = two;
export const shownTime = (time: Time, cycle: HourCycle) => (cycle === 12 ? `${hourOf(time) % 12 || 12}:${two(time % 60)} ${half(hourOf(time))}` : timeOf(time));

/** The time somebody typed, with or without its colon, its am or its pm. In 12 hours, one that says neither keeps the one of the time `before`. */
export function typedTime(text: string, cycle: HourCycle, before: Time): Time | undefined {
	const read = text.trim().toLowerCase().match(/^(\d{1,2})(?:[:. ]?(\d{2}))?\s*(?:([ap])\.?\s*m?\.?)?$/);
	if (!read) return undefined;
	const [hour, minute, said] = [Number(read[1]), Number(read[2] ?? 0), read[3]];
	if (minute > 59 || hour > 23 || (said && (hour > 12 || hour === 0))) return undefined;
	const late = said ? said === 'p' : cycle === 12 && hour > 0 && hour < 13 ? before % DAY >= DAY / 2 : undefined;
	return (late === undefined ? hour : (hour % 12) + (late ? 12 : 0)) * 60 + minute;
}

/** The first and the last time that can be chosen between two, going by `step` minutes from the start of each hour. With the last one before the first one they cross midnight, and the last one is of the next day. Two that leave nothing to choose limit nothing. */
export function limitsOf(min: string | undefined, max: string | undefined, step: number): { first: Time; last: Time } {
	const [from, to] = [readTime(min) ?? 0, readTime(max) ?? DAY - 1];
	const first = Math.ceil(from / step) * step;
	const last = Math.floor((from > to ? to + DAY : to) / step) * step;
	if (from > to && first >= DAY) return { first: first - DAY, last: last - DAY };
	return first <= last ? { first, last } : { first: 0, last: DAY - step };
}

/** The time it is, or the next one that is offered. */
export function currentTime(first: Time, last: Time, step: number): Time {
	const now = new Date();
	return nearest(Math.ceil((now.getHours() * 60 + now.getMinutes()) / step) * step, first, last);
}

export const between = (time: Time, first: Time, last: Time): Time => Math.max(first, Math.min(last, time));

/** The time between two that is nearest to another one, which is itself when it is one of them. */
export function nearest(time: Time, first: Time, last: Time): Time {
	if (last < DAY || time >= first) return between(time, first, last);
	const next = time + DAY;
	return next <= last || next - last <= first - time ? Math.min(next, last) : first;
}
