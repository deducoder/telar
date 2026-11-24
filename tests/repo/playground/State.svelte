<script lang="ts">
	import type { Snippet } from 'svelte';
	import { getContext } from 'svelte';

	// One state of a piece: its name above it, the piece below at its real size. A pill of the page can leave only one state.
	let { name, children }: { name: string; children: Snippet } = $props();
	const filter = getContext<{ only: string | undefined } | undefined>('piece-filter');
</script>

{#if !filter?.only || filter.only === name}
	<section data-state={name}>
		<span>{name}</span>
		{@render children()}
	</section>
{/if}

<style>
	section {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 8px;
	}
	section > :global(.t-group) {
		align-self: stretch;
	}
	span {
		font: 400 13px/18px var(--font-text);
		color: var(--text-muted);
	}
</style>
