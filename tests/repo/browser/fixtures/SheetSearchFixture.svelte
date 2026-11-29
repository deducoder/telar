<script lang="ts">
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(false);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:300vh;padding:600px 16px 0">
	<button id="open" class="t-btn t-btn--primary" onclick={() => (open = true)}>Open</button>
	<Sheet bind:open size="full" title="Search" closeLabel="Close">
		<input id="query" class="t-input" type="search" aria-label="Search" data-initial />
	</Sheet>
</div>
