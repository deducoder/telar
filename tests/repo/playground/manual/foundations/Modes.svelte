<script lang="ts">
	import type { Snippet } from 'svelte';
	import { modeName, modes, type Mode } from './foundations';

	/** An example drawn twice, once in each theme, whatever the theme the page is open in: the person does not have to switch to see the other. */
	let { name, stack = false, children }: { name?: string; stack?: boolean; children: Snippet<[mode: Mode]> } = $props();
</script>

<div class="modes" class:stack>
	{#each modes as mode (mode)}
		<div class="telar panel" data-theme={mode} data-panel={mode} data-example={name}>
			<span class="tag">{modeName(mode)}</span>
			{@render children(mode)}
		</div>
	{/each}
</div>

<style>
	.modes {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
		gap: 16px;
	}
	.stack {
		grid-template-columns: minmax(0, 1fr);
	}
	/* Each panel is a page of its own mode inside the page: it takes the surface and the text of that mode */
	.panel {
		min-height: 0;
		min-width: 0;
		display: grid;
		gap: 16px;
		align-content: start;
		padding: 24px;
		border: 1px solid var(--line);
		border-radius: var(--radius-card);
		font: 400 16px/24px var(--font-text);
	}
	.tag {
		font: 400 13px/18px var(--font-text);
		color: var(--text-muted);
	}
</style>
