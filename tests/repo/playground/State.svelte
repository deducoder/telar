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
	/* What a product draws across the whole width does so here too */
	section > :global(:is(.t-group, .t-choice, .t-field, .t-affix, .t-row, .t-btn--block, .t-notice, .t-steps, .t-empty, .t-meter, .t-meters, .t-skel, .t-card, .t-dl, .t-section, .t-foot, .t-minifoot, .t-pagehead, .t-sechead, .t-li-total, .t-items, .t-total, .t-week, .t-toolbar, .t-tracker, .t-ident, .t-pubhead)) {
		align-self: stretch;
	}
	span {
		font: 400 13px/18px var(--font-text);
		color: var(--text-muted);
	}
</style>
