<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';

	interface Props {
		/** What the row is for a screen reader, like "Destacados". */
		label: string;
		/** From 2 to 6 featured photo cards (`t-card--feature`). */
		children: Snippet;
		/** A row that slides one card at a time, each as wide as the row (`t-cardrow--full`); `PageDots` goes right after it. */
		full?: boolean;
	}

	let { label, children, full = false }: Props = $props();
</script>

<!-- The row scrolls, so it takes the focus: with the keyboard the arrows move it. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class={['t-cardrow', full && 't-cardrow--full']} role="group" aria-label={label} tabindex="0">
	{@render children()}
</div>
