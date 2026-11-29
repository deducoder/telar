<script lang="ts">
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	// A product shows a sheet with `{#if}`: when the condition turns false the page, not the sheet, removes it.
	let { theme = 'light' }: { theme?: string } = $props();
	let shown = $state(true);
	const w = window as unknown as { __unmount: () => void };
	w.__unmount = () => (shown = false);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<p>Page</p>
	{#if shown}
		<Sheet open title="Title" closeLabel="Close">
			<p>Content</p>
		</Sheet>
	{/if}
</div>
