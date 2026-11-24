<script lang="ts">
	import SortableLinks from '../../../../components/SortableLinks.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const w = window as unknown as { __order: string[] };
	w.__order = ['a', 'b', 'c'];
	let items = $state([
		{ id: 'a', label: 'Item a', detail: 'Detail a', href: '#open-a' },
		{ id: 'b', label: 'Item b', detail: 'Detail b', href: '#open-b' },
		{ id: 'c', label: 'Item c', href: '#open-c' }
	]);
	let shown = $state(true);
	(window as unknown as { __hide: () => void }).__hide = () => (shown = false);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;width:328px">
	{#if shown}
		<SortableLinks
		bind:items
		moveLabel="Move"
		help="Shown in this order"
		announce={(item, position, total) => `${item.label}, ${position} of ${total}`}
		onreorder={(next) => (w.__order = next.map((item) => item.id))}
	/>
	{/if}
</div>
