<script lang="ts">
	import type { Snippet } from 'svelte';

	/** The page of a foundations board: its lede, and sections that lay out its pieces, tokens and values. */
	let { lede, children }: { lede: string; children: Snippet } = $props();
</script>

<div class="foundation">
	<p class="lede">{lede}</p>
	{@render children()}
</div>

<style>
	.foundation {
		display: grid;
		gap: 32px;
	}
	.foundation > :global(section) {
		min-width: 0;
	}
	.lede {
		margin: 0;
		font: 400 17px/26px var(--font-text);
		color: var(--text-muted);
	}
	.foundation :global(h2) {
		margin: 0 0 8px;
		font: 400 24px/32px var(--font-title);
	}
	.foundation :global(h2 + p) {
		margin: 0 0 12px;
		color: var(--text-muted);
	}
	.foundation :global(.scroll) {
		overflow-x: auto;
	}
	.foundation :global(table) {
		width: 100%;
		border-collapse: collapse;
		font: 400 14px/20px var(--font-text);
	}
	.foundation :global(th),
	.foundation :global(td) {
		padding: 10px 12px 10px 0;
		text-align: left;
		vertical-align: top;
		border-bottom: 1px solid var(--line);
	}
	.foundation :global(th) {
		font-weight: 500;
		color: var(--text-muted);
	}
	.foundation :global(code) {
		font: 400 13px/18px var(--font-mono, monospace);
	}
	.foundation :global(td:first-child code) {
		white-space: nowrap;
	}
	/* The cards of a page: a column on a phone and as many as fit beyond it */
	.foundation :global(.grid) {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
		align-items: start;
		gap: 12px;
	}
	.foundation :global(article.card) {
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding: 6px;
		border: 1px solid var(--line);
		border-radius: 28px;
	}
	.foundation :global(.about) {
		display: flex;
		flex-direction: column;
		gap: 8px;
		min-width: 0;
		padding: 10px 10px 8px;
	}
	.foundation :global(.about p) {
		margin: 0;
		font-size: 15px;
		line-height: 22px;
	}
	/* A card lists what it holds as a label and its value */
	.foundation :global(.about dl) {
		display: grid;
		grid-template-columns: 52px minmax(0, 1fr);
		gap: 4px 8px;
		margin: 0;
		font-size: 14px;
		line-height: 22px;
	}
	.foundation :global(.about dt) {
		color: var(--text-muted);
	}
	.foundation :global(.about dd) {
		margin: 0;
		overflow-wrap: anywhere;
	}
	.foundation :global(.token) {
		color: var(--text-muted);
	}
	.foundation :global(.rules) {
		margin: 0;
		padding-left: 20px;
		display: grid;
		gap: 8px;
	}
	/* A rule is a short title and its whole explanation */
	.foundation :global(ol.rules) {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
		gap: 8px;
	}
	.foundation :global(ol.rules li) {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
		padding: 14px 16px;
		border-radius: 16px;
		background: var(--surface-alt);
	}
	.foundation :global(ol.rules b) {
		font: 400 19px/26px var(--font-title);
	}
	.foundation :global(ol.rules span) {
		font: 400 15px/22px var(--font-text);
		color: var(--text-muted);
	}
</style>
