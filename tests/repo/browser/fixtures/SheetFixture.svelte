<script lang="ts">
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	// `lines`: how much content the sheet has; a few lines fit whole in a half-height sheet.
	let { theme = 'light', lines = 40 }: { theme?: string; lines?: number } = $props();
	let open = $state(true);
	const w = window as unknown as { __closed: boolean };
	w.__closed = false;
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open title="Title" closeLabel="Close" onclose={() => (w.__closed = true)}>
		{#each Array.from({ length: lines }, (_, i) => i) as line (line)}
			<p style="margin:0;padding:12px 0">Line {line}</p>
		{/each}
	</Sheet>
</div>
