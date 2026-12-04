<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import Disclosure from '../Disclosure/Disclosure.svelte';

	interface Props {
		/** Names what the list contains, not what is done with it ("Ingredientes"). */
		title: string;
		/** What is chosen, in words: "Todos" when nothing changed, "Sin uno" or "Sin dos" when items were removed. */
		summary: string;
		/** Starts folded. Without it the list starts open. */
		folded?: boolean;
		/** Give it an id to remember its state while the person stays on the screen. */
		id?: string;
		children: Snippet;
	}

	let { title, summary, folded = false, id, children }: Props = $props();

	let open = $state(!folded);
</script>

<Disclosure {title} {summary} {id} bind:open {children} />
