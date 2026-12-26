/** A time as the minutes from the start of its day: from 0, 00:00, to 1439, 23:59. In a schedule that crosses midnight, the ones after it go on: 1440 is 00:00 again. */
export type Time = number;
export type HourCycle = 12 | 24;
export declare const DAY = 1440;
/** The time of a text `HH:MM`, as the field of the browser gives it. The seconds of one that has them, as in a database, say nothing here. */
export declare function readTime(value: string | null | undefined): Time | undefined;
export declare const hourOf: (time: Time) => number;
/** The hour that is read, from 0 to 23. */
export declare const clockHour: (hour: number) => number;
export declare const timeOf: (time: Time) => string;
/** An hour alone, as `09` or `9 am`. */
export declare const shownHour: (hour: number, cycle: HourCycle) => string;
export declare const shownMinute: (number: number) => string;
export declare const shownTime: (time: Time, cycle: HourCycle) => string;
/** The time somebody typed, with or without its colon, its am or its pm. In 12 hours, one that says neither keeps the one of the time `before`. */
export declare function typedTime(text: string, cycle: HourCycle, before: Time): Time | undefined;
/** The first and the last time that can be chosen between two, going by `step` minutes from the start of each hour. With the last one before the first one they cross midnight, and the last one is of the next day. Two that leave nothing to choose limit nothing. */
export declare function limitsOf(min: string | undefined, max: string | undefined, step: number): {
    first: Time;
    last: Time;
};
/** The time it is, or the next one that is offered. */
export declare function currentTime(first: Time, last: Time, step: number): Time;
export declare const between: (time: Time, first: Time, last: Time) => Time;
/** The time between two that is nearest to another one, which is itself when it is one of them. */
export declare function nearest(time: Time, first: Time, last: Time): Time;
