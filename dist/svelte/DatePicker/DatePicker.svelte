<script lang="ts">
	import '../shared/hold.js';
	import FieldFrame from '../FieldFrame/FieldFrame.svelte';

	interface Props {
		/** The day, as `YYYY-MM-DD`. Emptied, it is `null`. */
		value?: string | null;
		label: string;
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

	let { value = $bindable(), label, min, max, name, form, id: given, required = false, disabled = false }: Props = $props();

	const CALENDAR =
		'M200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Zm0-480h560v-80H200v80Zm0 0v-80 80Z';

	const uid = $props.id();
	const id = $derived(given ?? uid);

	const take = (text: string) => void (value = text || null);
</script>

<FieldFrame {label} for={id}>
	{#snippet children({ describedby })}
		<div class="t-affix">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CALENDAR} /></svg>
			<!-- The field of the browser: on a phone it opens the calendar of the device, and it is what its form sends -->
			<input {id} class="t-input" type="date" {name} {form} {min} {max} {required} {disabled} bind:value={() => value ?? '', take} aria-describedby={describedby} />
		</div>
	{/snippet}
</FieldFrame>
