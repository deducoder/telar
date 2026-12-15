<script lang="ts">
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	// `lines`: how much content the sheet has; a few lines fit whole in a half-height sheet.
	// `size`: the height it opens at on a phone.
	let { theme = 'light', lines = 40, size = 'half' }: { theme?: string; lines?: number; size?: 'half' | 'full' } = $props();
	let open = $state(true);
	const w = window as unknown as { __closed: boolean };
	w.__closed = false;
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open {size} title="Title" closeLabel="Close" onclose={() => (w.__closed = true)}>
		{#each Array.from({ length: Number(lines) }, (_, i) => i) as line (line)}
			<p style="margin:0;padding:12px 0">Line {line}</p>
		{/each}
	</Sheet>
</div>
