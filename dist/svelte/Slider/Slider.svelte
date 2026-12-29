<script lang="ts">
	import '../shared/hold.js';
	import FieldFrame from '../FieldFrame/FieldFrame.svelte';
	import { warnOnce } from '../shared/deprecated';
	import { decimalsIn, decimalsOf, sayNumber } from '../shared/number';

	interface Props {
		/** What is chosen, over the bar. */
		label: string;
		/** The value chosen. Bindable. Without it, it starts at the least one. */
		value?: number;
		/** The least and the most it can be. */
		min?: number;
		max?: number;
		/** How far apart the values where it stops are. With `any` it stays where it is let go. */
		step?: number | 'any';
		/** How its value is written, as in `Field`. */
		type?: 'number' | 'money' | 'percent';
		/** How many decimals it shows. An amount shows the ones of its currency. */
		decimals?: number;
		/** The currency of an amount, like `MXN`. */
		currency?: string;
		/** The words of a value that is not only a number, like «45 min»: they are seen and heard. */
		valueText?: (value: number) => string;
		help?: string;
		/** What is wrong, in the words of the product. It shows at once. */
		error?: string;
		/** It is seen but not moved. */
		disabled?: boolean;
		/** A person let it go in another value: the moment to save it. */
		onchange?: (value: number) => void;
	}

	let { label, value = $bindable(), min = 0, max = 100, step = 1, type = 'number', decimals, currency = 'MXN', valueText, help, error, disabled = false, onchange }: Props = $props();

	const uid = $props.id();

	const free = $derived(step === 'any');
	const by = $derived(typeof step === 'number' && step > 0 ? step : 1);
	const lo = $derived(min);
	const hi = $derived(Math.max(min, max));
	/** The decimals of the places where it stops: 0.1 + 0.2 is 0.3. */
	const digits = $derived(Math.max(decimalsIn(lo), decimalsIn(by)));
	const tidy = (place: number) => Number(place.toFixed(Math.min(100, digits)));
	/** The last place where it stops, which is under its limit when the steps do not reach it. */
	const top = $derived(free ? hi : tidy(lo + Math.floor((hi - lo) / by + 1e-9) * by));

	/** The nearest place where it can be, the one the browser also gives it. */
	function fit(place: number) {
		const near = free ? place : tidy(lo + Math.round((place - lo) / by) * by);
		return Math.min(top, Math.max(lo, near));
	}
	/** Where a place is along the bar, from 0 to 1. */
	const along = (place: number) => (hi > lo ? (place - lo) / (hi - lo) : 0);

	const spot = $derived(Number.isFinite(value) ? fit(value!) : lo);
	$effect(() => {
		if (typeof value === 'number' && (value < lo || value > hi)) warnOnce('Slider', `a value is out of its limits, ${value} of ${lo} to ${hi}: it is drawn at the nearest one.`);
	});

	function say(place: number) {
		if (valueText) return valueText(place);
		const places = decimals ?? (type === 'money' ? decimalsOf(currency) : 0);
		return sayNumber(free ? Number(place.toFixed(places)) : place, type, currency, decimals);
	}
	const text = $derived(say(spot));
</script>

<div class={['t-slider', !free && 't-slider--steps']} style:--t-slider-0={along(spot)}>
	<div class="t-slider-head">
		<label class="t-label" for={uid}>{label}</label>
		<output class="t-slider-value" for={uid} aria-live="off">{text}</output>
	</div>
	<FieldFrame {help} {error}>
		{#snippet children({ answer, describedby })}
			<div class="t-slider-row">
				<div class="t-slider-bar">
					<span class="t-slider-track"></span>
					<span class="t-slider-fill"></span>
					<!-- Its value goes last: the browser fits it in the limits and the steps it already has -->
					<input
						id={uid}
						type="range"
						min={lo}
						max={hi}
						step={free ? 'any' : by}
						value={spot}
						{disabled}
						aria-valuetext={text}
						aria-invalid={answer === 'error' ? 'true' : undefined}
						aria-describedby={describedby}
						oninput={(event) => (value = event.currentTarget.valueAsNumber)}
						onchange={() => onchange?.(spot)}
					/>
					<span class="t-slider-thumb"></span>
				</div>
			</div>
		{/snippet}
	</FieldFrame>
</div>
