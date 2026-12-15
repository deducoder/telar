<script lang="ts">
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	// Each section is drawn only while it is open, and the product takes it away in its `onclose`.
	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(false);
	let first = $state(false);
	let second = $state(false);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<button type="button" id="open" onclick={() => (open = true)}>Open</button>
	<Sheet bind:open title="Root" subtitle="Root detail" closeLabel="Close">
		<p style="margin:0">Root content</p>
		<button type="button" id="open-first" onclick={() => (first = true)}>First</button>
	</Sheet>
	{#if first}
		<Sheet open section title="First" subtitle="First detail" closeLabel="Back" backLabel="Back" doneLabel="Save" onsubmit={() => {}} onclose={() => (first = false)}>
			<p style="margin:0">First content</p>
			<button type="button" id="open-second" onclick={() => (second = true)}>Second</button>
		</Sheet>
	{/if}
	{#if second}
		<Sheet open section title="Second" subtitle="Second detail" closeLabel="Back" backLabel="Back" onclose={() => (second = false)}>
			<p style="margin:0">Second content</p>
		</Sheet>
	{/if}
</div>
