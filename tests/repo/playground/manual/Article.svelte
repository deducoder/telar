<script lang="ts">
	import type { Snippet } from 'svelte';

	/** The page of a board of rules: its lede and its sections, each with a title, a note, its examples and its table or its list of rules. */
	let { lede, children }: { lede: string; children: Snippet } = $props();
</script>

<div class="article">
	<p class="lede">{lede}</p>
	{@render children()}
</div>

<style>
	.article {
		display: grid;
		gap: 32px;
		font: 400 15px/24px var(--font-text);
	}
	.article > :global(section) {
		min-width: 0;
	}
	.lede {
		margin: 0;
		font: 400 17px/26px var(--font-text);
		color: var(--text-muted);
	}
	.article :global(h2) {
		margin: 0 0 8px;
		font: 400 24px/32px var(--font-title);
	}
	.article :global(h2 + p),
	.article :global(.note) {
		margin: 0 0 12px;
		color: var(--text-muted);
	}
	.article :global(.scroll) {
		overflow-x: auto;
	}
	.article :global(table) {
		width: 100%;
		border-collapse: collapse;
		font: 400 14px/20px var(--font-text);
	}
	.article :global(th),
	.article :global(td) {
		padding: 10px 12px 10px 0;
		text-align: left;
		vertical-align: top;
		border-bottom: 1px solid var(--line);
	}
	.article :global(th) {
		font-weight: 500;
		color: var(--text-muted);
	}
	.article :global(code) {
		font: 400 13px/18px var(--font-mono, monospace);
	}
	.article :global(.rules) {
		margin: 0;
		padding-left: 20px;
		display: grid;
		gap: 8px;
	}
</style>
