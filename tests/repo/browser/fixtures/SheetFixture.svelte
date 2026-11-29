<script lang="ts">
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(true);
	const w = window as unknown as { __closed: boolean };
	w.__closed = false;
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open title="Title" closeLabel="Close" onclose={() => (w.__closed = true)}>
		{#each Array.from({ length: 40 }, (_, i) => i) as line (line)}
			<p style="margin:0;padding:12px 0">Line {line}</p>
		{/each}
	</Sheet>
</div>
