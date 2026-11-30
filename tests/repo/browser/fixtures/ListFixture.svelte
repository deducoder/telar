<script lang="ts">
	import Toolbar from '../../../../components/Toolbar/Toolbar.svelte';
	import WideRows from '../../../../components/WideRows/WideRows.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const views = [
		{ value: 'list', label: 'List', icon: 'M120-200v-80h720v80H120Zm0-240v-80h720v80H120Zm0-240v-80h720v80H120Z' },
		{ value: 'grid', label: 'Grid', icon: 'M120-520v-320h320v320H120Zm80-80h160v-160H200v160Z' }
	];
	const columns = [
		{ key: 'name', label: 'Name' },
		{ key: 'section', label: 'Section' },
		{ key: 'price', label: 'Price', numeric: true },
		{ key: 'state', label: 'State' }
	];
	const rows = [
		{ id: 'a', href: '#a', cells: { name: 'Element one', section: 'Section one', price: '$18', state: 'Available' }, note: 'E-001' },
		{ id: 'b', href: '#b', cells: { name: 'Element two', section: 'Section one', price: '$135', state: 'Available' }, note: 'E-002' },
		{ id: 'c', href: '#c', cells: { name: 'Element three', section: 'Section two', price: '$5', state: 'Paused' }, note: 'E-003' }
	];
</script>

<div class="telar" data-theme={theme} style="width:100vw;padding:24px;box-sizing:border-box;background:var(--surface);display:flex;flex-direction:column;gap:16px">
	<Toolbar searchLabel="Search" viewsLabel="View" {views} view="list">
		{#snippet pills()}<button class="t-pill" aria-pressed="true">All</button><button class="t-pill" aria-pressed="false">One</button>{/snippet}
	</Toolbar>
	<WideRows {columns} {rows} current="b" cols="minmax(0,2fr) minmax(0,1fr) 96px 136px 24px" label="Elements" />
</div>
