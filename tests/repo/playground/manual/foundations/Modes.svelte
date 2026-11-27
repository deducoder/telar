<script lang="ts">
	import type { Snippet } from 'svelte';
	import { useTheme } from '../../theme.svelte';

	/** The frame of an example of a token: a `.telar` of its own in the theme in use, which changes with the theme button of the page. */
	let { name, children }: { name?: string; children: Snippet } = $props();
	const theme = useTheme();
</script>

<div class="telar panel" data-theme={theme.mode} data-panel={theme.mode} data-example={name}>
	{@render children()}
</div>

<style>
	/* The frame is a page of its mode inside the page: it takes the surface and the text of that mode */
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
</style>
