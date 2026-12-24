<script lang="ts">
	import '../shared/hold.js';
	import { STATUS_SYMBOLS, symbolMarkup, type Status } from '../shared/status';

	interface Props {
		/** What goes on: «Subiendo 3 fotos». */
		label: string;
		/** How far it is. */
		value: number;
		/** Where it ends. */
		max?: number;
		/** How far it is, as it is read («64 %», «Listo»), already written by the product: Telar gives it no format. */
		valueLabel?: string;
		/** What went wrong, in a few words («Se detuvo»). It takes the place of `valueLabel`, and the bar stays where it was. */
		error?: string;
	}

	let { label, value, max = 100, valueLabel, error }: Props = $props();

	/** The value inside its track: what is not a number is nothing. */
	const now = $derived(Math.min(Math.max(value || 0, 0), Math.max(max, 0)));
	const status = $derived<Status>(error ? 'failed' : max > 0 && now === max ? 'done' : 'running');
	const said = $derived(error || valueLabel || undefined);
</script>

<div class={['t-meter', 't-progress', `t-progress--${STATUS_SYMBOLS[status].tone}`]} role="progressbar" aria-label={label} aria-valuenow={now} aria-valuemin="0" aria-valuemax={max} aria-valuetext={said}>
	<span aria-hidden="true">
		<span>{label}</span>
		{#if said || status !== 'running'}
			<span class="t-progress-end">{#if status !== 'running'}<svg class="t-ico" viewBox={STATUS_SYMBOLS[status].viewBox}>{@html symbolMarkup(status)}</svg>{/if}{said}</span>
		{/if}
	</span>
	<span class="track" aria-hidden="true"><i style:--v="{max > 0 ? (now / max) * 100 : 0}%"></i></span>
</div>
