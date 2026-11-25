<script lang="ts">
	import type { Snippet } from 'svelte';

	/**
	 * An example drawn twice, in light and in dark, as the canvas does: each pane is a `.telar` of its own theme, so the
	 * person does not have to switch the one of the page to see both. `stack` puts one pane under the other, for the wide ones.
	 */
	let { stack = false, children }: { stack?: boolean; children: Snippet<[mode: 'light' | 'dark']> } = $props();
	const panes = [
		{ mode: 'light' as const, label: 'Claro' },
		{ mode: 'dark' as const, label: 'Oscuro' }
	];
</script>

<div class="modes" class:stack>
	{#each panes as pane (pane.mode)}
		<div class="telar pane" data-theme={pane.mode} data-pane={pane.mode}>
			<span class="label">{pane.label}</span>
			{@render children(pane.mode)}
		</div>
	{/each}
</div>

<style>
	.modes {
		display: flex;
		flex-wrap: wrap;
		gap: 16px;
	}
	.pane {
		flex: 1 1 320px;
		min-width: 0;
		display: grid;
		gap: 12px;
		align-content: start;
		/* The page gives every .telar the height of the window; a pane is as tall as its example */
		min-height: 0;
		padding: 16px;
		border: 1px solid var(--line);
		border-radius: var(--radius-card);
	}
	.stack .pane {
		flex-basis: 100%;
	}
	.label {
		font: 500 12px/16px var(--font-text);
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--text-muted);
	}
</style>
