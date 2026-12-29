<script lang="ts" generics="V extends number | string = number">
	import '../shared/hold.js';
	import FieldFrame from '../FieldFrame/FieldFrame.svelte';
	import { warnOnce } from '../shared/deprecated';
	import { decimalsIn, decimalsOf, sayNumber } from '../shared/number';

	interface Props {
		/** What is chosen, over the bar. */
		label: string;
		/** The value chosen. Bindable. Without it, it starts at the least one. */
		value?: V;
		/** The least and the most it can be. */
		min?: number;
		max?: number;
		/** How far apart the values where it stops are. With `any` it stays where it is let go. */
		step?: number | 'any';
		/** The values it goes through, as far from one another whatever they are, instead of `min`, `max` and `step`. One can have its name. */
		values?: (V | { value: V; label?: string })[];
		/** How its value is written, as in `Field`. */
		type?: 'number' | 'money' | 'percent';
		/** How many decimals it shows. An amount shows the ones of its currency. */
		decimals?: number;
		/** The currency of an amount, like `MXN`. */
		currency?: string;
		/** The words of a value that is not only a number, like «45 min»: they are seen and heard. */
		valueText?: (value: V) => string;
		help?: string;
		/** What is wrong, in the words of the product. It shows at once. */
		error?: string;
		/** It is seen but not moved. */
		disabled?: boolean;
		/** A person let it go in another value: the moment to save it. */
		onchange?: (value: V) => void;
	}

	let { label, value = $bindable(), min = 0, max = 100, step = 1, values, type = 'number', decimals, currency = 'MXN', valueText, help, error, disabled = false, onchange }: Props = $props();

	const uid = $props.id();

	/** With a list, a place is the one of a value in it, so all of them are as far from one another; without it, a place is the value itself. */
	const list = $derived(values?.map((one) => (typeof one === 'object' ? one : { value: one, label: undefined })));
	const free = $derived(!list && step === 'any');
	const by = $derived(!list && typeof step === 'number' && step > 0 ? step : 1);
	const lo = $derived(list ? 0 : min);
	const hi = $derived(list ? Math.max(0, list.length - 1) : Math.max(min, max));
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

	const placeOf = (one: V | undefined) => (list ? list.findIndex(({ value }) => value === one) : Number(one ?? NaN));
	const valueOf = (place: number) => (list ? list[place]?.value : place) as V;

	const spot = $derived.by(() => {
		const place = placeOf(value);
		return Number.isFinite(place) ? fit(place) : lo;
	});
	$effect(() => {
		if (value === undefined || value === null) return;
		const place = placeOf(value);
		if (list && place < 0) warnOnce('Slider', `\`${value}\` is not in its \`values\`: it is drawn at the first one.`);
		else if (place < lo || place > hi) warnOnce('Slider', `a value is out of its limits, ${value} of ${lo} to ${hi}: it is drawn at the nearest one.`);
	});

	function say(place: number) {
		const one = valueOf(place);
		if (one === undefined) return '';
		const name = list?.[place]?.label;
		if (name !== undefined) return name;
		// Where a finger stops with any step has more decimals than anyone reads
		const read = (free ? Number(place.toFixed(decimals ?? (type === 'money' ? decimalsOf(currency) : 0))) : one) as V;
		if (valueText) return valueText(read);
		return typeof read === 'string' ? read : sayNumber(read as number, type, currency, decimals);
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
						oninput={(event) => (value = valueOf(event.currentTarget.valueAsNumber))}
						onchange={() => onchange?.(valueOf(spot))}
					/>
					<span class="t-slider-thumb"></span>
				</div>
			</div>
		{/snippet}
	</FieldFrame>
</div>
