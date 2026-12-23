<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import '../shared/hold.js';
	import FieldFrame from '../FieldFrame/FieldFrame.svelte';

	interface Props extends Omit<HTMLInputAttributes, 'value' | 'type' | 'class'> {
		value?: string | null;
		label: string;
		help?: string;
		/** That it can be left empty, in the words of the product: `opcional`. */
		optional?: string;
		/** How many characters it has, in the words of the product, from how many are written and its `maxlength`. */
		count?: (written: number, max: number | undefined) => string;
	}

	let { value = $bindable(null), label, help, optional, count, ...rest }: Props = $props();

	const uid = $props.id();
	const id = $derived(rest.id ?? uid);
	const shown = $derived(value ?? '');

	function take(text: string) {
		value = text === '' ? null : text;
	}
</script>

<FieldFrame {label} for={id} {optional} {help} count={count?.(shown.length, rest.maxlength ?? undefined)}>
	{#snippet children({ describedby })}
		<input
			{...rest}
			{id}
			class="t-input"
			type="text"
			bind:value={() => shown, take}
			aria-describedby={[describedby, rest['aria-describedby']].filter(Boolean).join(' ') || undefined}
		/>
	{/snippet}
</FieldFrame>
