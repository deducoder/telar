<script lang="ts">
	import '../shared/hold.js';
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLInputAttributes, 'checked' | 'type' | 'role' | 'class' | 'children'> {
		label: string;
		/** A second line under the name: what it does, or why it cannot be touched. */
		detail?: string;
		checked?: boolean;
		disabled?: boolean;
	}

	let { label, detail, checked = $bindable(false), disabled = false, ...rest }: Props = $props();
</script>

<label class="t-line" class:is-off={disabled}>
	<span>{label}{#if detail}{' '}<small>{detail}</small>{/if}</span>
	<input {...rest} type="checkbox" role="switch" class="t-switch" {disabled} bind:checked />
</label>
