<script lang="ts">
	import '../shared/hold.js';
	import { between, hourOf, limitsOf, readTime, shownHour, shownMinute, type HourCycle, type Time } from '../shared/times';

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
	}

	let { value, step, hourCycle, hourLabel, minuteLabel }: Props = $props();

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

	/** Takes the row of a number to the band. */
	function put(which: Which, number: number) {
		const list = lists[which];
		if (list) list.scrollTop = offered[which].indexOf(number) * ROW;
	}

	/** How tall the columns were when they went to their place: at another height, as while they are not drawn, it is not their place. */
	let height: number | undefined;
	/** Goes to the chosen time, or to the one it is. */
	export function start() {
		height = lists[HOUR]?.clientHeight;
		at = near(chosen ?? now());
		for (const which of [HOUR, MINUTE]) put(which, partsOf(at)[which]);
	}
	$effect(start);

	// A column has nowhere to go until it is drawn, as with styles that come later than the page: it goes then to what is chosen
	$effect(() => {
		if (!window.ResizeObserver) return;
		const sizes = new ResizeObserver(() => {
			if (lists[HOUR]?.clientHeight !== height) start();
		});
		for (const list of lists) if (list) sizes.observe(list);
		return () => sizes.disconnect();
	});

	const texts = $derived([(hour: number) => shownHour(hour, hourCycle), shownMinute]);
</script>

{#each [hourLabel, minuteLabel] as label, which (which)}
	<div class="t-times-col">
		<span aria-hidden="true">{label}</span>
		<div bind:this={lists[which]} class="t-times-list" role="spinbutton" tabindex="0" aria-label={label} aria-valuenow={partsOf(at)[which]} aria-valuetext={texts[which](partsOf(at)[which])}>
			<div class="t-times-rows" aria-hidden="true">
				{#each offered[which] as number (number)}<div>{texts[which](number)}</div>{/each}
			</div>
		</div>
	</div>
{/each}
