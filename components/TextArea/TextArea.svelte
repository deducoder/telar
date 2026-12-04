<script lang="ts">
	import '../shared/hold.js';
	import type { HTMLTextareaAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLTextareaAttributes, 'value' | 'class'> {
		value?: string;
	}

	let { value = $bindable(''), ...rest }: Props = $props();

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

<textarea bind:this={area} bind:value class="t-input t-area" {...rest} oninput={fit}></textarea>
