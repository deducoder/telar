<script lang="ts">
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(false);
	let section = $state(false);
	let size = $state<'half' | 'full'>('half');
	// What a product does when its change comes after a few frames, as one that waits for its data or for the layout of another piece
	const late = (frames: number, change: () => void) => (frames > 0 ? requestAnimationFrame(() => late(frames - 1, change)) : change());
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<button type="button" id="open" onclick={() => (open = true)}>Open</button>
	<Sheet bind:open bind:size title="Title" subtitle="Subtitle" closeLabel="Close">
		<p style="margin:0">Content</p>
		<button type="button" id="grow" onclick={() => (size = 'full')}>Grow</button>
		<button type="button" id="grow-late" onclick={() => late(5, () => (size = 'full'))}>Grow later</button>
		<button type="button" id="open-section" onclick={() => (section = true)}>Section</button>
	</Sheet>
	<Sheet bind:open={section} section title="Section" closeLabel="Back" backLabel="Back">
		<p style="margin:0">Inside</p>
	</Sheet>
</div>
