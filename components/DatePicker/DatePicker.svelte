<script lang="ts">
	import { untrack } from 'svelte';
	import '../shared/hold.js';
	import { onForm } from '../shared/form';
	import { onLeft } from '../shared/leave';
	import FieldFrame from '../FieldFrame/FieldFrame.svelte';

	interface Props {
		/** The day, as `YYYY-MM-DD`. Emptied, it is `null`. */
		value?: string | null;
		label: string;
		help?: string;
		/** That it can be left empty, in the words of the product: `opcional`. */
		optional?: string;
		/** What is wrong, in the words of the product. It shows after leaving the field or when its form is sent. */
		error?: string;
		/** The product sets it when the form is sent, so the error shows even if nobody touched the field. */
		submitted?: boolean;
		/** The first and the last day that can be chosen, as `YYYY-MM-DD`. */
		min?: string;
		max?: string;
		/** The name the day is sent with in its form, also without JavaScript. */
		name?: string;
		/** The id of its form, when it is not inside it. */
		form?: string;
		id?: string;
		required?: boolean;
		disabled?: boolean;
	}

	let { value = $bindable(), label, help, optional, error, submitted = false, min, max, name, form, id: given, required = false, disabled = false }: Props = $props();

	const CALENDAR =
		'M200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Zm0-480h560v-80H200v80Zm0 0v-80 80Z';

	const uid = $props.id();
	const id = $derived(given ?? uid);

	let input = $state<HTMLInputElement>();

	/** The field was left, or its form was sent. */
	let left = $state(false);
	const wrong = $derived(left || submitted ? error : undefined);

	/** Leaving the field says what is wrong, once nobody is pressing. */
	let leaving: ReturnType<typeof onLeft> | undefined;
	$effect(() => {
		if (!input) return;
		const mine = (leaving = onLeft(input, () => (left = true)));
		return () => mine.stop();
	});

	/** Nobody has touched it yet. */
	function fresh() {
		leaving?.forget();
		left = false;
	}
	$effect(() => onForm(input, { sent: () => (left = true), reset: fresh }));

	/** The last day this field gave: any other one was put by the product. */
	let picked = untrack(() => value);
	function take(text: string) {
		value = picked = text || null;
	}
	// When the product empties the field, as after saving, it starts over
	$effect.pre(() => {
		if (value === picked) return;
		picked = value;
		if (!value) fresh();
	});
</script>

<FieldFrame {label} for={id} {optional} {help} error={wrong}>
	{#snippet children({ answer, describedby })}
		<div class="t-affix">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CALENDAR} /></svg>
			<!-- The field of the browser: on a phone it opens the calendar of the device, and it is what its form sends -->
			<input
				bind:this={input}
				{id}
				class={['t-input', answer === 'error' && 'is-error']}
				type="date"
				{name}
				{form}
				{min}
				{max}
				{required}
				{disabled}
				bind:value={() => value ?? '', take}
				aria-invalid={answer === 'error' ? 'true' : undefined}
				aria-describedby={describedby}
				onblur={() => leaving?.left()}
			/>
		</div>
	{/snippet}
</FieldFrame>
