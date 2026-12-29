<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLAnchorAttributes, 'class' | 'href' | 'children'> {
		/** Where it leads. What changes something is a button. */
		href: string;
		/** What it says: the place it leads to. */
		children: Snippet;
	}

	let { href, children, ...rest }: Props = $props();
</script>

<a {...rest} {href} class="t-link">{@render children()}</a>
