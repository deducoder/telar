<script lang="ts">
	import Toolbar from '../../../components/Toolbar/Toolbar.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const views = [
		{ value: 'list', label: 'List', icon: 'M120-200v-80h720v80H120Zm0-240v-80h720v80H120Zm0-240v-80h720v80H120Z' },
		{ value: 'grid', label: 'Grid', icon: 'M120-520v-320h320v320H120Zm80-80h160v-160H200v160Z' }
	];
	const filters = [
		{ key: 'section', label: 'Section', all: 'All the sections', options: [{ value: 'one', label: 'One' }, { value: 'two', label: 'Two' }] },
		{ key: 'state', label: 'State', all: 'All the states', options: [{ value: 'on', label: 'Available' }, { value: 'off', label: 'Paused' }] },
		{ key: 'stock', label: 'Stock', all: 'Any stock', options: [{ value: 'none', label: 'None' }, { value: 'some', label: 'Some' }] }
	];
</script>

<div class="telar" data-theme={theme} style="width:100vw;padding:24px;box-sizing:border-box;background:var(--surface)">
	<Toolbar searchLabel="Search" viewsLabel="View" {views} view="list" {filters} />
</div>
