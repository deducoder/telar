<script lang="ts">
	import type { Snippet } from 'svelte';

	/** The page of a color board: its lede, and sections that lay out tables of tokens, values and contrasts. */
	let { lede, children }: { lede: string; children: Snippet } = $props();
</script>

<div class="color">
	<p class="lede">{lede}</p>
	{@render children()}
</div>

<style>
	.color {
		display: grid;
		gap: 32px;
	}
	.color > :global(section) {
		min-width: 0;
	}
	.lede {
		margin: 0;
		font: 400 17px/26px var(--font-text);
		color: var(--text-muted);
	}
	.color :global(h2) {
		margin: 0 0 8px;
		font: 400 24px/32px var(--font-title);
	}
	.color :global(h2 + p) {
		margin: 0 0 12px;
		color: var(--text-muted);
	}
	.color :global(.scroll) {
		overflow-x: auto;
	}
	.color :global(table) {
		width: 100%;
		border-collapse: collapse;
		font: 400 14px/20px var(--font-text);
	}
	.color :global(th),
	.color :global(td) {
		padding: 10px 12px 10px 0;
		text-align: left;
		vertical-align: top;
		border-bottom: 1px solid var(--line);
	}
	.color :global(th) {
		font-weight: 500;
		color: var(--text-muted);
	}
	.color :global(code) {
		font: 400 13px/18px var(--font-mono, monospace);
	}
	.color :global(td:first-child code) {
		white-space: nowrap;
	}
	.color :global(.pass) {
		color: var(--success);
		white-space: nowrap;
	}
	.color :global(.fail) {
		color: var(--danger);
		white-space: nowrap;
	}
	.color :global(.rules) {
		margin: 0;
		padding-left: 20px;
		display: grid;
		gap: 8px;
	}
</style>
