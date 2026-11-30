<script lang="ts">
	import Sheet from '../../../../components/Sheet/Sheet.svelte';
	import Menu from '../../../../components/Menu/Menu.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(true);
	const w = window as unknown as { __closed: boolean };
	w.__closed = false;
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open title="Title" closeLabel="Close" onclose={() => (w.__closed = true)}>
		<Menu label="More" triggerClass="t-btn t-btn--secondary" items={[{ value: 'a', label: 'Rename' }, { value: 'b', label: 'Share' }]}>
			{#snippet trigger()}<span id="more">More</span>{/snippet}
		</Menu>
	</Sheet>
</div>
