<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLAnchorAttributes, 'class' | 'href' | 'children'> {
		/** Where it leads. What changes something is a button. */
		href: string;
		/** It goes inside a paragraph: it takes the letter and the color of the text. */
		inline?: boolean;
		/** What it says: the place it leads to. */
		children: Snippet;
	}

	let { href, inline = false, children, ...rest }: Props = $props();
</script>

<a {...rest} {href} class={['t-link', inline && 't-link--inline t-link--text']}>{@render children()}</a>
