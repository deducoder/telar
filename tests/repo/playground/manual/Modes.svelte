<script lang="ts">
	import type { Snippet } from 'svelte';
	import { useTheme } from '../theme.svelte';

	/** The frame of an example: a `.telar` of its own in the theme in use, which changes with the theme button of the page. */
	let { children }: { children: Snippet<[mode: 'light' | 'dark']> } = $props();
	const theme = useTheme();
</script>

<div class="telar pane" data-theme={theme.mode} data-pane={theme.mode}>
	{@render children(theme.mode)}
</div>

<style>
	.pane {
		min-width: 0;
		display: grid;
		gap: 12px;
		align-content: start;
		/* The page gives every .telar the height of the window; a frame is as tall as its example */
		min-height: 0;
		padding: 16px;
		border: 1px solid var(--line);
		border-radius: var(--radius-card);
	}
</style>
