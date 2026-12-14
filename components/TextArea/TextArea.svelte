<script lang="ts">
	import '../shared/hold.js';
	import type { HTMLTextareaAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLTextareaAttributes, 'value' | 'class'> {
		value?: string;
		/** What is wrong, said by the product: the error border, and the message under it as its description. */
		invalid?: string;
	}

	let { value = $bindable(''), invalid, ...rest }: Props = $props();

	const uid = $props.id();
	const CANCEL =
		'm336-280 144-144 144 144 56-56-144-144 144-144-56-56-144 144-144-144-56 56 144 144-144 144 56 56ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z';
	// The error is read first, then any help the product already tied to it
	const described = $derived(invalid ? [`${uid}-error`, rest['aria-describedby']].filter(Boolean).join(' ') : rest['aria-describedby']);

	let area = $state<HTMLTextAreaElement>();

	/** The stylesheet clamps the result between 104 and 240. */
	function fit() {
		if (!area) return;
		area.style.height = 'auto';
		area.style.height = area.value ? `${area.scrollHeight}px` : '';
	}

	$effect(() => {
		value;
		fit();
	});
</script>

<textarea
	bind:this={area}
	bind:value
	class="t-input t-area"
	class:is-error={!!invalid}
	{...rest}
	aria-invalid={invalid ? 'true' : rest['aria-invalid']}
	aria-describedby={described}
	oninput={fit}
></textarea>
{#if invalid}
	<span class="t-help t-help--error" id="{uid}-error">
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CANCEL} /></svg>{invalid}
	</span>
{/if}
