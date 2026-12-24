<script lang="ts">
	import { untrack } from 'svelte';
	import '../shared/hold.js';
	import { between, hourOf, limitsOf, readTime, shownHour, shownMinute, timeOf, type HourCycle, type Time } from '../shared/times';

	interface Props {
		/** The time that is chosen, as `HH:MM`. Without one the columns are at the time it is, and nothing is chosen. */
		value?: string | null;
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

	let { value, step, hourCycle, hourLabel, minuteLabel, onpick }: Props = $props();

	/** The height of a row, the one of `t-times-rows`. */
	const ROW = 44;
	const [HOUR, MINUTE] = [0, 1] as const;
	type Which = typeof HOUR | typeof MINUTE;

	const { first, last } = $derived(limitsOf(undefined, undefined, step));
	/** What each column offers, in its order. */
	const offered = $derived([Array.from({ length: hourOf(last) - hourOf(first) + 1 }, (_, i) => hourOf(first) + i), Array.from({ length: 60 / step }, (_, i) => i * step)]);

	const lists = $state<(HTMLElement | undefined)[]>([]);

	/** The time it is, or the next one that is offered. */
	function now(): Time {
		const date = new Date();
		return Math.ceil((date.getHours() * 60 + date.getMinutes()) / step) * step;
	}
	/** The time the columns are at. */
	const chosen = $derived(readTime(value));
	const near = (time: Time) => between(Math.floor(time / step) * step, first, last);
	let at = $state<Time>(0);

	const partsOf = (time: Time) => [hourOf(time), time % 60];

	/** The row each column is going to by itself. */
	const goals: (number | undefined)[] = [];

	/** Takes a row of a column to the band: it slides with the scroll of the device, unless the person asked for less motion. */
	function go(which: Which, row: number) {
		const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
		goals[which] = row;
		lists[which]?.scrollTo({ top: row * ROW, behavior: calm ? 'instant' : 'smooth' });
	}

	/** Puts the row of a number in the band at once. */
	function put(which: Which, number: number) {
		const list = lists[which];
		if (list) list.scrollTop = offered[which].indexOf(number) * ROW;
	}

	/** The place of the row a column has in the band. */
	const placeOf = (which: Which) => between(Math.round((lists[which]?.scrollTop ?? 0) / ROW), 0, offered[which].length - 1);

	/** The last time that was given or gone to: with another one, put by the product, the columns go to it. */
	let known: string | null | undefined;
	/** How tall the columns were when they went to their place: at another height, as while they are not drawn, it is not their place. */
	let height: number | undefined;
	/** Goes at once to the chosen time, or to the one it is. */
	export function start() {
		goals.length = 0;
		known = value;
		height = lists[HOUR]?.clientHeight;
		at = near(chosen ?? now());
		for (const which of [HOUR, MINUTE]) put(which, partsOf(at)[which]);
	}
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
		if (time === chosen) return;
		known = timeOf(time);
		onpick?.(known);
	}

	/** What a column has in the band is what is chosen, at every moment. */
	function slid(which: Which) {
		const place = placeOf(which);
		if (place === goals[which]) goals[which] = undefined;
		const number = offered[which][place];
		const [hour, minute] = partsOf(at);
		const time = which === HOUR ? number * 60 + minute : hour * 60 + number;
		if (time !== at) take(time);
	}

	/** A number that is touched goes to the band. The one that is there is chosen too when nothing was. */
	function touched(which: Which, event: MouseEvent) {
		const row = (event.target as Element).closest('.t-times-rows > *');
		if (!row) return;
		const place = [...row.parentElement!.children].indexOf(row);
		if (place === placeOf(which)) take(at);
		else go(which, place);
	}

	/** Moves some rows from where a column is going, so what is asked fast adds up, up to what a person can follow. */
	function move(which: Which, rows: number) {
		const place = placeOf(which);
		const from = goals[which] ?? place;
		if (Math.abs(from - place) >= 8) return;
		const row = between(from + rows, 0, offered[which].length - 1);
		if (row !== from) go(which, row);
	}

	const KEYS: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, PageDown: 5, PageUp: -5 };
	function pressed(which: Which, event: KeyboardEvent) {
		if (event.ctrlKey || event.metaKey || event.altKey) return;
		if (event.key in KEYS) move(which, KEYS[event.key]);
		else if (event.key === 'Home' || event.key === 'End') go(which, event.key === 'Home' ? 0 : offered[which].length - 1);
		else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') lists[event.key === 'ArrowLeft' ? HOUR : MINUTE]?.focus({ preventScroll: true });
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
		<div bind:this={lists[which]} class="t-times-list" role="spinbutton" tabindex="0" aria-label={label} aria-valuenow={partsOf(at)[which]} aria-valuetext={texts[which](partsOf(at)[which])} onscroll={() => slid(which as Which)} onclick={(event) => touched(which as Which, event)} onkeydown={(event) => pressed(which as Which, event)} {@attach wheeled(which as Which)}>
			<div class="t-times-rows" aria-hidden="true">
				{#each offered[which] as number (number)}<div>{texts[which](number)}</div>{/each}
			</div>
		</div>
	</div>
{/each}
