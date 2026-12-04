<script lang="ts">
	import '../shared/hold.js';
	import Stepper from '../Stepper/Stepper.svelte';

	interface Props {
		/** The number that limits the other: the second stays `margin` below it. */
		first: number;
		second: number;
		/** Labels of the two fields, and of the buttons of both. */
		firstLabel: string;
		secondLabel: string;
		decreaseLabel: string;
		increaseLabel: string;
		/** The value of the pair in words, like "Paga 2 de cada 3.". It is the product's: it changes with either number. */
		help: string;
		/** The lowest either number goes. */
		min?: number;
		/** How far below the first the second stays at most. With 0 they can be equal. */
		margin?: number;
		/** The highest the first number goes. */
		max?: number;
	}

	let { first = $bindable(), second = $bindable(), firstLabel, secondLabel, decreaseLabel, increaseLabel, help, min = 1, margin = 1, max = Infinity }: Props = $props();

	// Lowering the number that limits takes the other down with it, to its limit
	$effect(() => {
		if (second > first - margin) second = first - margin;
	});
</script>

<div class="t-field">
	<div class="t-pair">
		<Stepper variant="field" bind:value={first} min={min + margin} {max} label={firstLabel} {decreaseLabel} {increaseLabel} />
		<Stepper variant="field" bind:value={second} {min} max={first - margin} label={secondLabel} {decreaseLabel} {increaseLabel} />
	</div>
	<span class="t-help">{help}</span>
</div>
