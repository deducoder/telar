<script lang="ts">
	import Badge from '../../../components/Badge/Badge.svelte';

	// A detail that a product draws with the classes alone, beside the page (`t-sidepanel`) or in a dialog (`t-dialog--view`).
	// `over`: one of its decisions does not fit in the row whole
	let { theme = 'light', view = '', over = '' }: { theme?: string; view?: string; over?: string } = $props();
	const reject = $derived(over ? 'Reject the request, give back what was paid for it and tell the person who sent it' : 'Reject');
</script>

{#snippet detail()}
	<div class="t-sidepanel-head"><div><h2>A very long title of a request that does not fit in the panel at all</h2><span>10:43</span></div></div>
	<Badge status="attention" label="Needs attention" plain />
	<div class="t-sidepanel-body"><p style="margin:0">Body</p></div>
	<div class="t-sidepanel-acts t-decide"><button type="button" class="t-btn t-btn--secondary">{reject}</button><button type="button" class="t-btn t-btn--primary">Accept</button></div>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh;display:flex;justify-content:flex-end">
	{#if view}
		<div class="t-dialog t-dialog--view" role="dialog" aria-label="Detail" style="margin:auto;width:100%">{@render detail()}</div>
	{:else}
		<aside class="t-sidepanel" aria-label="Detail">{@render detail()}</aside>
	{/if}
</div>
