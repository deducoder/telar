<script lang="ts">
	import '../shared/hold.js';
	import { deprecated } from '../shared/deprecated';
	import type { Snippet } from 'svelte';

	interface Props {
		/** What the row is for a screen reader, like "Destacados". */
		label: string;
		/** From 2 to 6 featured photo cards (`t-card--feature`), or small selling cards with `small`. */
		children: Snippet;
		/** A row that slides one card at a time, each as wide as the row (`t-cardrow--full`); `PageDots` goes right after it. */
		full?: boolean;
		/** A row of small selling cards of 144 (`t-cardrow--small`), as others of its section under the detail of something that sells: each with its photo or the image icon, its name and its price, no add button. */
		small?: boolean;
	}

	let { label, children, full = false, small = false }: Props = $props();

	deprecated({ component: 'CardRow', name: 'CardRow', removedIn: '0.16.0' });
</script>

<!-- The row scrolls, so it takes the focus: with the keyboard the arrows move it. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class={['t-cardrow', full && 't-cardrow--full', small && 't-cardrow--small']} role="group" aria-label={label} tabindex="0">
	{@render children()}
</div>
