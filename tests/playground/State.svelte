<script lang="ts">
	import type { Snippet } from 'svelte';
	import { getContext } from 'svelte';

	// One state of a piece: its name above it, the piece below. It fills the width, as a product lays it out, except in the
	// pieces that go in a line (inline.ts). A pill of the page can leave only one state.
	let { name, children }: { name: string; children: Snippet } = $props();
	const filter = getContext<{ only: string | undefined; inline: boolean } | undefined>('piece-filter');
</script>

{#if !filter?.only || filter.only === name}
	<section data-state={name} class:inline={filter?.inline}>
		<span>{name}</span>
		{@render children()}
	</section>
{/if}

<style>
	section {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	section.inline {
		align-items: flex-start;
	}
	span {
		font: 400 13px/18px var(--font-text);
		color: var(--text-muted);
	}
</style>
