<script lang="ts">
	import Table, { type Column } from '../../../../../components/Table/Table.svelte';
	import Toolbar from '../../../../../components/Toolbar/Toolbar.svelte';

	const columns: Column[] = [
		{ key: 'name', label: 'Nombre' },
		{ key: 'section', label: 'Sección' },
		{ key: 'price', label: 'Precio', type: 'number', format: (value: number) => `$${value}` },
		{ key: 'state', label: 'Estado', type: 'status' }
	];
	const there = { status: 'done', label: 'Disponible' };
	const items = [
		{ id: 'uno', name: 'Elemento uno', section: 'Sección uno', price: 18, state: there },
		{ id: 'dos', name: 'Elemento dos', section: 'Sección uno', price: 35, state: there },
		{ id: 'tres', name: 'Elemento tres', section: 'Sección dos', price: 45, state: { status: 'paused', label: 'En pausa' } },
		{ id: 'cuatro', name: 'Elemento cuatro', section: 'Sección tres', price: 24, state: there }
	];
	let search = $state('');
	let section = $state('Todas');
	const found = $derived(items.filter((one) => (section === 'Todas' || one.section === section) && one.name.toLowerCase().includes(search.toLowerCase())));
</script>

<div class="screen">
	<Toolbar searchLabel="Buscar" bind:search>
		{#snippet pills()}
			{#each ['Todas', 'Sección uno', 'Sección dos', 'Sección tres'] as one (one)}
				<button type="button" class="t-pill" aria-pressed={section === one} onclick={() => (section = one)}>{one}</button>
			{/each}
		{/snippet}
	</Toolbar>
	<Table label="Elementos" {columns} rows={found} href={(one) => `#${one.id}`}>
		{#snippet empty()}
			<div class="t-empty">
				<h4>Nada con «{search}»</h4>
				<p>Prueba con otra palabra u otra sección.</p>
			</div>
		{/snippet}
	</Table>
</div>

<style>
	.screen{ display:flex;flex-direction:column;gap:16px;padding:16px;min-width:632px;box-sizing:border-box}
</style>
