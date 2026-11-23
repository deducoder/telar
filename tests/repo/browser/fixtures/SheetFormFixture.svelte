<script lang="ts">
	import Sheet from '../../../../components/Sheet.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(true);
	const w = window as unknown as { __submitted: number; __closed: boolean };
	w.__submitted = 0;
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open title="Title" closeLabel="Close" onsubmit={() => (w.__submitted += 1)}>
		<input id="name" class="t-input" type="text" name="name" aria-label="Name" />
		{#snippet action()}<button type="submit" class="t-btn t-btn--primary">Save</button>{/snippet}
	</Sheet>
</div>
