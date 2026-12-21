<script lang="ts">
	import { address } from '../routes';
	import { useTheme } from '../../theme.svelte';

	/** Where a page tells what this one does not repeat: one link per row, with what is there and the name of the page. */
	let { items }: { items: { what: string; path: string; where: string }[] } = $props();
	const theme = useTheme();
</script>

<ul class="see">
	{#each items as item (item.what)}
		<li><a href={address(item.path, theme.view)}><span>{item.what}</span><b>{item.where} ›</b></a></li>
	{/each}
</ul>

<style>
	.see {
		list-style: none;
		margin: 12px 0 0;
		padding: 0;
		display: grid;
		gap: 6px;
	}
	a {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 4px 12px;
		min-height: 44px;
		padding: 10px 14px;
		border: 1px solid var(--line);
		border-radius: 16px;
		font: 400 15px/22px var(--font-text);
		color: var(--text);
		text-decoration: none;
	}
	span {
		flex: 1 1 200px;
		min-width: 0;
	}
	b {
		color: var(--accent);
		font-weight: 500;
		white-space: nowrap;
	}
</style>
