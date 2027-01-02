<script lang="ts">
	import { untrack } from 'svelte';
	import '../shared/hold.js';
	import { DAY, between, clockHour, currentTime, hourOf, limitsOf, nearest, readTime, shownHour, shownMinute, timeOf, type HourCycle, type Time } from '../shared/times';

	interface Props {
		/** The time that is chosen, as `HH:MM`. Without one the columns are at the time it is, and nothing is chosen. */
		value?: string | null;
		/** The first and the last time that can be chosen, as `HH:MM`. With the last one before the first one, they cross midnight. */
		min?: string;
		max?: string;
		/** Every how many minutes there is a time to choose, from the start of each hour. */
		step: number;
		/** Whether an hour goes from 00 to 23, or has its am or its pm. */
		hourCycle: HourCycle;
		/** The names of the columns. */
		hourLabel: string;
		minuteLabel: string;
		/** What is in the band changed: it is the time that is chosen now, also while a column slides. */
		onpick?: (time: string) => void;
	}

	let { value, min, max, step, hourCycle, hourLabel, minuteLabel, onpick }: Props = $props();

	/** The height of a row, the one of `t-times-rows`. */
	const ROW = 44;
	const [HOUR, MINUTE] = [0, 1] as const;
	type Which = typeof HOUR | typeof MINUTE;

	const { first, last } = $derived(limitsOf(min, max, step));
	/** What each column offers, in its order. The hours after midnight go on from 24, so none is another one of the same schedule. */
	const offered = $derived([Array.from({ length: hourOf(last) - hourOf(first) + 1 }, (_, i) => hourOf(first) + i), Array.from({ length: 60 / step }, (_, i) => i * step)]);

	/** How many times a column repeats what it offers, so it goes on past its end: always an odd number, to start in the one of the middle. Fewer hours than the rows that are seen have a start and an end, or one would be seen twice. */
	const turns = $derived([offered[HOUR].length < 5 ? 1 : 2 * Math.ceil(24 / offered[HOUR].length) + 3, offered[MINUTE].length === 60 ? 5 : 2 * Math.ceil(60 / offered[MINUTE].length) + 1]);

	const lists = $state<(HTMLElement | undefined)[]>([]);

	/** The time the columns are at. */
	const chosen = $derived(readTime(value));
	const near = (time: Time) => nearest(Math.floor(time / step) * step, first, last);
	let at = $state<Time>(0);
	/** The time the two columns say between them: past a limit while a column slides over it, and then `at` stays in the limit. */
	let said = $state<Time>(0);
	const whole = $derived(last - first + step === DAY);

	/** The rest of a division, also of a number under 0. */
	const modulo = (number: number, by: number) => ((number % by) + by) % by;
	const partsOf = (time: Time) => [hourOf(time), time % 60];

	const rowsIn = (which: Which) => offered[which].length * turns[which];
	/** The first row of the repetition of the middle. */
	const homeOf = (which: Which) => (offered[which].length * (turns[which] - 1)) / 2;
	/** The row a column has in the band. */
	const placeOf = (which: Which) => between(Math.round((lists[which]?.scrollTop ?? 0) / ROW), 0, rowsIn(which) - 1);
	const numberAt = (which: Which, row: number) => offered[which][row % offered[which].length];
	/** Which repetition a row is in. */
	const turnOf = (which: Which, row: number) => Math.floor(row / offered[which].length);

	/** The repetition of the minutes that is the hour of `said`: in the next one it is an hour more. */
	let turn = $state(0);

	/** Whether a minute is out of the limits, in the hour of its repetition. */
	function isOff(which: Which, row: number): boolean {
		if (which === HOUR || whole) return false;
		const time = (hourOf(said) + turnOf(which, row) - turn) * 60 + numberAt(which, row);
		return time < first || time > last;
	}
	/** The row that was asked for, or the last one before it that can be chosen. */
	function reached(which: Which, row: number, from: number): number {
		while (row !== from && isOff(which, row)) row += Math.sign(from - row);
		return row;
	}

	/** The row each column is going to by itself, and whether it only follows the other one: then what passes by the band is not chosen. */
	const goals: ({ row: number; follows: boolean } | undefined)[] = [];

	/** The row each column had in the band the last time that its scroll was told, or that it was put in one. */
	const told: number[] = [];

	/** Takes a row of a column to the band: it slides with the scroll of the device, unless the person asked for less motion. */
	function go(which: Which, row: number, follows = false) {
		const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
		// Already there, it moves nothing that would tell that it arrived
		goals[which] = Math.abs((lists[which]?.scrollTop ?? 0) - row * ROW) < 1 ? undefined : { row, follows };
		lists[which]?.scrollTo({ top: row * ROW, behavior: calm ? 'instant' : 'smooth' });
	}

	/** Takes a number to the band by the shortest way, after the other column. */
	function follow(which: Which, number: number) {
		const { length } = offered[which];
		const row = offered[which].indexOf(number);
		const next = Math.round((placeOf(which) - row) / length) * length + row;
		go(which, next < 0 || next >= rowsIn(which) ? homeOf(which) + row : next, true);
	}

	/** Moves a column to the same number of another repetition, which nobody sees. */
	function shift(which: Which, rows: number) {
		const list = lists[which];
		if (!list || !rows) return;
		list.scrollTop += rows * ROW;
		told[which] += rows;
		if (which === MINUTE) turn += rows / offered[which].length;
	}

	/** A finger is on a column. */
	let held = false;
	let timer: ReturnType<typeof setTimeout> | undefined;
	let waited = 0;
	const wait = () => {
		clearTimeout(timer);
		timer = setTimeout(settle, 160);
	};
	$effect(() => () => clearTimeout(timer));

	/** Once nothing moves, each column goes back to its repetition of the middle, to have where to go on, and to what is chosen. */
	function settle() {
		if (held) return;
		const moving = [HOUR, MINUTE].some((which) => {
			const top = lists[which]?.scrollTop ?? 0;
			// One that is going to a row goes on until its scroll is told, a moment after it arrives: what is in the band is not chosen before
			return Math.abs(top - Math.round(top / ROW) * ROW) > 1 || goals[which];
		});
		// A page with much to do draws nothing for a while in the middle of a slide
		if (moving && waited++ < 10) return wait();
		// Such a page also tells a scroll late: what a column slid to is chosen before it is taken back. One that is not drawn is in no row
		const late = lists[HOUR]?.clientHeight === height ? [HOUR, MINUTE].filter((which) => placeOf(which) !== told[which]) : [];
		if (late.length) return late.forEach(slid);
		waited = 0;
		goals.length = 0;
		said = at;
		for (const which of [HOUR, MINUTE] as const) {
			const place = placeOf(which);
			shift(which, homeOf(which) + (place % offered[which].length) - place);
			if (numberAt(which, place) !== partsOf(at)[which]) follow(which, partsOf(at)[which]);
		}
	}

	/** Puts the row of a number in the band at once. */
	function put(which: Which, number: number) {
		const list = lists[which];
		if (list) list.scrollTop = (homeOf(which) + offered[which].indexOf(number)) * ROW;
		told[which] = placeOf(which);
	}

	/** The last time that was given or gone to: with another one, put by the product, the columns go to it. */
	let known: string | null | undefined;
	/** How tall the columns were when they went to their place: at another height, as while they are not drawn, it is not their place. */
	let height: number | undefined;
	/** Goes at once to the chosen time, or to the one it is. */
	export function start() {
		clearTimeout(timer);
		goals.length = 0;
		turn = (turns[MINUTE] - 1) / 2;
		known = value;
		height = lists[HOUR]?.clientHeight;
		said = at = chosen === undefined ? currentTime(first, last, step) : near(chosen);
		for (const which of [HOUR, MINUTE]) put(which, partsOf(at)[which]);
	}
	/** Gives the focus to the hour. */
	export const focus = () => lists[HOUR]?.focus({ preventScroll: true });
	let drawn: number[][] | undefined;
	$effect(() => {
		if (value === known && drawn === offered) return;
		drawn = offered;
		untrack(start);
	});

	// A column has nowhere to go until it is drawn, as with styles that come later than the page: it goes then to what is chosen
	$effect(() => {
		if (!window.ResizeObserver) return;
		const sizes = new ResizeObserver(() => {
			if (lists[HOUR]?.clientHeight !== height) start();
		});
		for (const list of lists) if (list) sizes.observe(list);
		return () => sizes.disconnect();
	});

	function take(time: Time) {
		at = time;
		if (time % DAY === chosen) return;
		known = timeOf(time);
		onpick?.(known);
	}

	/** What a column has in the band is what is chosen, at every moment. The minutes that go past the end of their hour take the hour with them. */
	function slid(which: Which) {
		waited = 0;
		wait();
		const place = placeOf(which);
		told[which] = place;
		const goal = goals[which];
		if (goal?.row === place) goals[which] = undefined;
		const hours = which === MINUTE ? turnOf(which, place) - turn : 0;
		if (which === MINUTE) turn += hours;
		if (goal?.follows) return;
		const number = numberAt(which, place);
		const next = which === HOUR ? number * 60 + modulo(said, 60) : (hourOf(said) + hours) * 60 + number;
		said = whole ? first + modulo(next - first, DAY) : next;
		const time = between(said, first, last);
		if (time !== at) take(time);
		if (hours) follow(HOUR, hourOf(time));
	}

	function hold(which: Which) {
		held = true;
		goals[which] = undefined;
	}
	function release() {
		held = false;
		wait();
	}

	/** A number that is touched goes to the band. The one that is there is chosen too when nothing was. */
	function touched(which: Which, event: MouseEvent) {
		const row = (event.target as Element).closest('.t-times-rows > *');
		if (!row) return;
		const place = [...row.parentElement!.children].indexOf(row);
		if (isOff(which, place)) return;
		if (place === placeOf(which)) take(at);
		else go(which, place);
	}

	/** Moves some rows from where a column is going, so what is asked fast adds up, up to what a person can follow. */
	function move(which: Which, rows: number) {
		const place = placeOf(which);
		const from = goals[which]?.row ?? place;
		if (Math.abs(from - place) >= 8) return;
		const { length } = offered[which];
		const edge = Math.max(length, 16);
		const next = from + rows;
		// Near the end of its repetitions it goes on from the one of the middle
		const over = turns[which] > 1 && (next < edge || next >= rowsIn(which) - edge) ? homeOf(which) + modulo(next, length) - next : 0;
		shift(which, over);
		const row = reached(which, between(next + over, 0, rowsIn(which) - 1), from + over);
		if (row !== from + over) go(which, row);
	}

	const KEYS: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, PageDown: 5, PageUp: -5 };
	function pressed(which: Which, event: KeyboardEvent) {
		if (event.ctrlKey || event.metaKey || event.altKey) return;
		if (event.key in KEYS) move(which, KEYS[event.key]);
		else if (event.key === 'Home' || event.key === 'End') {
			const { length } = offered[which];
			const place = placeOf(which);
			go(which, reached(which, turnOf(which, place) * length + (event.key === 'Home' ? 0 : length - 1), place));
		} else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') lists[event.key === 'ArrowLeft' ? HOUR : MINUTE]?.focus({ preventScroll: true });
		else return;
		event.preventDefault();
	}

	/** One notch of a wheel moves one row, however far the system says it goes; the small steps of a trackpad add up to one. */
	const wheeled = (which: Which) => (list: HTMLElement) => {
		let sum = 0;
		let before = 0;
		const wheel = (event: WheelEvent) => {
			// With it the person makes the page bigger
			if (event.ctrlKey) return;
			event.preventDefault();
			const away = event.deltaY * (event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 33 : 1);
			const pause = event.timeStamp - before;
			before = event.timeStamp;
			if (pause > 200) sum = 0;
			if (Math.abs(away) >= 50 && pause > 60) sum = Math.sign(away) * ROW;
			else sum += between(away, -20, 20);
			if (Math.abs(sum) < ROW) return;
			move(which, Math.sign(sum));
			sum = 0;
		};
		list.addEventListener('wheel', wheel, { passive: false });
		return () => list.removeEventListener('wheel', wheel);
	};

	const texts = $derived([(hour: number) => shownHour(hour, hourCycle), shownMinute]);
</script>

{#each [hourLabel, minuteLabel] as label, which (which)}
	<div class="t-times-col">
		<span aria-hidden="true">{label}</span>
		<div bind:this={lists[which]} class="t-times-list" role="spinbutton" tabindex="0" aria-label={label} aria-valuenow={which === HOUR ? clockHour(partsOf(at)[which]) : partsOf(at)[which]} aria-valuetext={texts[which](partsOf(at)[which])} onscroll={() => slid(which as Which)} ontouchstart={() => hold(which as Which)} ontouchend={release} ontouchcancel={release} onclick={(event) => touched(which as Which, event)} onkeydown={(event) => pressed(which as Which, event)} {@attach wheeled(which as Which)}>
			<div class="t-times-rows" aria-hidden="true">
				{#each { length: rowsIn(which as Which) } as _, row (row)}<div class={[isOff(which as Which, row) && 'is-off']}>{texts[which](numberAt(which as Which, row))}</div>{/each}
			</div>
		</div>
	</div>
{/each}
