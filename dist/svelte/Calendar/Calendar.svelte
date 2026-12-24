<script lang="ts">
	import '../shared/hold.js';
	import { FIRST, LAST, isWithin, monthOf, readDay, today, weeksOf, within, writer, yearOf, type Day } from '../shared/dates';

	interface Props {
		/** The day that is chosen, as `YYYY-MM-DD`. */
		value?: string | null;
		/** The first and the last day that can be chosen, as `YYYY-MM-DD`. */
		min?: string;
		max?: string;
		/** The language of the names of the months and the days. */
		locale: string;
		/** A day was touched, also one of the months next to the one that is seen. */
		onpick?: (day: string) => void;
	}

	let { value, min, max, locale, onpick }: Props = $props();

	const chosen = $derived(readDay(value));
	const first = $derived(readDay(min) ?? FIRST);
	const last = $derived(readDay(max) ?? LAST);
	let now = $state(today());
	/** The day the calendar is at: its month is the one that is seen. */
	let at = $state<Day>(today());

	/** Goes to the month of the chosen day, or to the one of today. */
	export function start() {
		now = today();
		at = within(chosen ?? now, first, last);
	}
	start();

	let body = $state<HTMLElement>();
	/** Takes the focus to the day it is at. */
	export function focus() {
		body?.querySelector<HTMLElement>('button[tabindex="0"]')?.focus();
	}

	const capital = (text: string) => text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
	const month = $derived(writer(locale, { month: 'long' }));
	const full = $derived(writer(locale, { dateStyle: 'full' }));
	const long = $derived(writer(locale, { weekday: 'long' }));
	const short = $derived(writer(locale, { weekday: 'short' }));

	const weeks = $derived(weeksOf(at));
	const title = $derived(`${capital(month(at))} ${yearOf(at)}`);
</script>

<div class="t-cal-head">
	<span class="t-cal-title"><span aria-live="polite">{title}</span></span>
</div>
<div class="t-cal-body" bind:this={body}>
	<div class="t-cal-days" role="grid" aria-label={title}>
		<div class="t-cal-week" role="row">
			{#each weeks[0] as day (day)}<span role="columnheader" aria-label={long(day)}>{capital([...short(day)].slice(0, 2).join(''))}</span>{/each}
		</div>
		{#each weeks as week (week[0])}
			<div role="row">
				{#each week as day (day)}
					<div role="gridcell" aria-selected={day === chosen}>
						<button
							type="button"
							class={[monthOf(day) !== monthOf(at) && 'is-out', day === chosen && 'is-on']}
							tabindex={day === at ? 0 : -1}
							data-day={day}
							aria-current={day === now ? 'date' : undefined}
							aria-disabled={isWithin(day, first, last) ? undefined : 'true'}
							aria-label={full(day)}
							onclick={() => isWithin(day, first, last) && onpick?.(day)}><span>{Number(day.slice(8))}</span></button
						>
					</div>
				{/each}
			</div>
		{/each}
	</div>
</div>
