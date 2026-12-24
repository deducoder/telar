<script lang="ts">
	import { untrack } from 'svelte';
	import '../shared/hold.js';
	import { answers } from '../shared/answers.svelte';
	import { limitsOf, readTime, timeOf } from '../shared/times';
	import FieldFrame from '../FieldFrame/FieldFrame.svelte';

	interface Props {
		/** The time, as `HH:MM`. Emptied, it is `null`. */
		value?: string | null;
		label: string;
		help?: string;
		/** That it can be left empty, in the words of the product: `opcional`. */
		optional?: string;
		/** What is wrong, in the words of the product. It shows after leaving the field or when its form is sent. */
		error?: string;
		/** The product sets it when the form is sent, so the error shows even if nobody touched the field. */
		submitted?: boolean;
		/** Every how many minutes there is a time to choose, from the start of each hour. */
		step?: 1 | 5 | 10 | 15 | 20 | 30;
		/** The first and the last time that can be chosen, as `HH:MM`. */
		min?: string;
		max?: string;
		/** The name the time is sent with in its form, also without JavaScript. */
		name?: string;
		/** The id of its form, when it is not inside it. */
		form?: string;
		id?: string;
		required?: boolean;
		disabled?: boolean;
	}

	let { value = $bindable(), label, help, optional, error, submitted = false, step = 1, min, max, name, form, id: given, required = false, disabled = false }: Props = $props();

	const CLOCK =
		'm612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q133 0 226.5-93.5T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 133 93.5 226.5T480-160Z';

	const uid = $props.id();
	const id = $derived(given ?? uid);

	const time = $derived(readTime(value));
	const limits = $derived(limitsOf(min, max, step));

	let input = $state<HTMLInputElement>();
	const answer = answers({
		get input() {
			return input;
		},
		get control() {
			return input;
		},
		get empty() {
			return time === undefined;
		},
		get submitted() {
			return submitted;
		},
		get error() {
			return error;
		},
		problem: undefined
	});

	/** The last time this field gave: any other one was put by the product. */
	let picked = untrack(() => value);
	function take(text: string) {
		value = picked = text || null;
	}
	// When the product empties the field, as after saving, it starts over
	$effect.pre(() => {
		if (value === picked) return;
		picked = value;
		if (!value) answer.fresh();
	});
</script>

<FieldFrame {label} for={id} {optional} {help} error={answer.wrong}>
	{#snippet children({ answer: said, describedby })}
		<div class="t-time">
			<div class="t-affix">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOCK} /></svg>
				<!-- The browser counts its steps from `min`, so it is always there and is one of the times that are offered -->
				<input
					bind:this={input}
					{id}
					class={['t-input', said === 'error' && 'is-error']}
					type="time"
					{name}
					{form}
					min={timeOf(limits.first)}
					max={timeOf(limits.last)}
					step={step * 60}
					{required}
					{disabled}
					bind:value={() => (time === undefined ? '' : timeOf(time)), take}
					aria-invalid={said === 'error' ? 'true' : undefined}
					aria-describedby={describedby}
					oninvalid={answer.refuse}
					onblur={answer.left}
				/>
			</div>
		</div>
	{/snippet}
</FieldFrame>
