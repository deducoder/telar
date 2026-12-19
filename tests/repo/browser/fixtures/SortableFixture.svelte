<script lang="ts">
	import Sortable from '../../../../components/Sortable/Sortable.svelte';

	let { theme = 'light', detail = '' }: { theme?: string; detail?: string } = $props();
	const w = window as unknown as { __order: string[] };
	w.__order = ['a', 'b', 'c'];
	let items = $state([
		{ id: 'a', label: 'Item a' },
		{ id: 'b', label: 'Item b' },
		{ id: 'c', label: 'Item c', ...(detail ? { detail } : {}) }
	]);
	let shown = $state(true);
	(window as unknown as { __hide: () => void }).__hide = () => (shown = false);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px 16px 1200px">
	{#if shown}
		<Sortable
		{items}
		moveLabel="Move"
		help="Drag to reorder"
		announce={(item, position, total) => `${item.label}, ${position} of ${total}`}
		onreorder={(next) => {
			items = next;
			w.__order = next.map((item) => item.id);
		}}
	/>
	{/if}
</div>
