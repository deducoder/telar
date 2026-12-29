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
		font: 400 16px/24px var(--font-text);
		color: var(--text-muted);
	}
	.foundation :global(h2) {
		margin: 0 0 8px;
		font: 400 24px/32px var(--font-title);
	}
	/* A group inside a section, under its title; a page that sets its own h3 keeps it */
	:global(:where(.foundation) h3) {
		margin: 40px 0 8px;
		font: 400 22px/28px var(--font-title);
	}
	.foundation :global(h2 + p) {
		margin: 0 0 12px;
		color: var(--text-muted);
	}
	.foundation :global(code) {
		font: 400 13px/18px var(--font-mono, monospace);
	}
	/* A detail next to a text; a page that sets its own small keeps it */
	:global(:where(.foundation) small) {
		font: 400 13px/18px var(--font-text);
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
	/* The box a card shows its piece in: its corner runs along the one of the card */
	.foundation :global(article.card > .well) {
		border-radius: var(--radius-inner);
		background: var(--surface-alt);
	}
	/* A list of short values, each on its own tile */
	.foundation :global(.tiles) {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
		align-items: start;
		gap: 8px;
	}
	.foundation :global(.tiles > li) {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
		padding: 12px 14px;
		border-radius: var(--radius-card);
		background: var(--surface-alt);
		font: 400 15px/22px var(--font-text);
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
		grid-template-columns: var(--label, 52px) minmax(0, 1fr);
		gap: 4px 8px;
		margin: 0;
		font-size: 15px;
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
	/* A list of blocks or an example that follows a piece of its section stands apart from it; under its title it keeps the title's space */
	.foundation :global(section > :not(h2, h3) + :is(ol.rules, ul.tiles, .telar)) {
		margin-top: 12px;
	}
	/* A list of rows: what is drawn, and what is said of it */
	.foundation :global(.meanings) {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.foundation :global(.meanings li) {
		display: grid;
		grid-template-columns: 72px minmax(0, 1fr);
		gap: 12px;
		padding: 12px 0;
		border-bottom: 1px solid var(--line);
	}
	.foundation :global(.meanings .drawn) {
		display: flex;
		flex-wrap: wrap;
		place-content: center;
		gap: 4px;
		padding: 8px;
		border-radius: var(--radius-card);
		background: var(--surface-alt);
	}
	.foundation :global(.meanings .said) {
		display: grid;
		gap: 4px;
		align-content: center;
		min-width: 0;
		font: 400 15px/22px var(--font-text);
	}
	.foundation :global(.meanings .said b) {
		font-weight: 500;
	}
	.foundation :global(.meanings .names) {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 12px;
	}
	.foundation :global(.meanings .names),
	.foundation :global(.meanings .note) {
		color: var(--text-muted);
	}
	/* The rules of a page that is only text: points, each one its idea and what it says */
	.foundation :global(ul.rules) {
		margin: 0;
		padding-left: 20px;
		display: grid;
		gap: 8px;
		font: 400 15px/22px var(--font-text);
	}
	.foundation :global(ul.rules b) {
		font-weight: 500;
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
	.foundation :global(ol.rules > li > b) {
		font: 400 19px/26px var(--font-title);
	}
	.foundation :global(ol.rules > li > span) {
		font: 400 15px/22px var(--font-text);
		color: var(--text-muted);
	}
</style>
