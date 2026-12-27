<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';

	interface Props {
		/** The accessible name of the group: «Acciones de la página». */
		label: string;
		/** The icon buttons of the product, two or more, from left to right. What each one opens is the product's too. */
		children: Snippet;
	}

	let { label, children }: Props = $props();
</script>

<div class="t-headpill" role="group" aria-label={label}>{@render children()}</div>
