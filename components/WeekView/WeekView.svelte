<script lang="ts">
	import '../shared/hold.js';
	import OptionGroup from '../OptionGroup/OptionGroup.svelte';

	interface WeekEvent {
		id: string;
		title: string;
		/** The time as written for the person, like "10:00 a 11:00". */
		time: string;
		/** Minutes from midnight. */
		start: number;
		end: number;
	}

	interface Day {
		key: string;
		weekday: string;
		date: string;
		/** The day of today: its head takes the accent. */
		today?: boolean;
		/** A day off, like the weekend: a fainter block. */
		off?: boolean;
		/** The current time in minutes from midnight; only the day of today has it. */
		now?: number;
		events: WeekEvent[];
	}

	interface View {
		value: string;
		label: string;
	}

	interface Props {
		/** What the week is for a screen reader. */
		label: string;
		days: Day[];
		startHour?: number;
		endHour?: number;
		hourHeight?: number;
		/** The range shown, like "23 a 29 de noviembre". Without it there is no bar. */
		title?: string;
		prevLabel?: string;
		nextLabel?: string;
		todayLabel?: string;
		viewsLabel?: string;
		views?: View[];
		view?: string;
		onprev?: () => void;
		onnext?: () => void;
		ontoday?: () => void;
		onview?: (value: string) => void;
	}

	const LEFT = 'M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z';
	const RIGHT = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';

	let {
		label,
		days,
		startHour = 9,
		endHour = 18,
		hourHeight = 64,
		title,
		prevLabel,
		nextLabel,
		todayLabel,
		viewsLabel,
		views,
		view = $bindable(),
		onprev,
		onnext,
		ontoday,
		onview
	}: Props = $props();

	const hours = $derived(Array.from({ length: Math.max(endHour - startHour, 0) }, (_, i) => startHour + i));
	const at = (minutes: number) => ((minutes - startHour * 60) / 60) * hourHeight;
</script>

{#if title}
	<div class="t-toolbar">
		<button type="button" class="t-iconbtn" aria-label={prevLabel} onclick={() => onprev?.()}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={LEFT} /></svg>
		</button>
		<button type="button" class="t-iconbtn" aria-label={nextLabel} onclick={() => onnext?.()}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={RIGHT} /></svg>
		</button>
		<span style="font:500 16px/24px var(--font-text);margin:0 8px">{title}</span>
		<button type="button" class="t-pill" onclick={() => ontoday?.()}>{todayLabel}</button>
		{#if views}
			<!-- Only what goes at the end needs what pushes it there: alone it would take from the title the gap beside it -->
			<span class="t-toolbar-end"></span>
			<div><OptionGroup options={views} bind:value={view} label={viewsLabel ?? ''} onchange={(v) => onview?.(v)} /></div>
		{/if}
	</div>
{/if}
<div class="t-week" role="group" aria-label={label}>
	<div class="t-week-head">
		<span></span>
		{#each days as d (d.key)}
			<span aria-current={d.today ? 'true' : undefined}>{d.weekday}<b>{d.date}</b></span>
		{/each}
	</div>
	<div class="t-week-grid" style="height:{hours.length * hourHeight}px">
		<div class="t-week-hours">
			{#each hours as h, i (h)}
				<span style="top:{i * hourHeight}px">{h}:00</span>
			{/each}
		</div>
		{#each days as d (d.key)}
			<div class="t-week-day" class:is-off={d.off}>
				{#each hours.slice(1) as h, i (h)}
					<hr style="top:{(i + 1) * hourHeight}px" />
				{/each}
				{#each d.events as e (e.id)}
					<div class="t-week-ev" style="top:{at(e.start) + 2}px;height:{at(e.end) - at(e.start) - 4}px">
						<b>{e.title}</b><small>{e.time}</small>
					</div>
				{/each}
				{#if d.now !== undefined}<span class="t-week-now" style="top:{at(d.now)}px"></span>{/if}
			</div>
		{/each}
	</div>
</div>
