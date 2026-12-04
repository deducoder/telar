<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';

	interface Props {
		/** What the row is for a screen reader, like "Destacados". */
		label: string;
		/** From 2 to 6 featured photo cards (`t-card--feature`). */
		children: Snippet;
	}

	let { label, children }: Props = $props();
</script>

<!-- The row scrolls, so it takes the focus: with the keyboard the arrows move it. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="t-cardrow" role="group" aria-label={label} tabindex="0">
	{@render children()}
</div>
