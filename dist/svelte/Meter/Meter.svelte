<script lang="ts">
	import '../shared/hold.js';

	interface Props {
		/** What it measures. */
		label: string;
		/** How much there is. */
		value: number;
		/** Of how much. Reaching it is a limit, not a success: the bar keeps its color. */
		max: number;
		/** How much there is, as it is read («32 de 50»), already written by the product: Telar gives it no format. */
		valueLabel: string;
	}

	let { label, value, max, valueLabel }: Props = $props();

	/** The total: one that is not a number over zero is a total of nothing. */
	const total = $derived(Number.isFinite(max) && max > 0 ? max : 0);
	/** The value inside its track: what is not a number is nothing. */
	const now = $derived(Math.min(Math.max(value || 0, 0), total));
</script>

<div class={['t-meter', total > 0 && now === total && 'is-full']} role="meter" aria-label={label} aria-valuenow={now} aria-valuemin="0" aria-valuemax={total} aria-valuetext={valueLabel}>
	<span aria-hidden="true"><span>{label}</span><span>{valueLabel}</span></span>
	<span class="track" aria-hidden="true"><i style:width="{total > 0 ? (now / total) * 100 : 0}%"></i></span>
</div>
