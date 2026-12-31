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
	let chosen = $state<Record<string, string | null>>({});
	const filters = [
		{ key: 'section', label: 'Sección', all: 'Todas las secciones', options: ['Sección uno', 'Sección dos', 'Sección tres'].map((one) => ({ value: one, label: one })) },
		{ key: 'state', label: 'Estado', all: 'Todos los estados', options: [{ value: 'done', label: 'Disponible' }, { value: 'paused', label: 'En pausa' }] }
	];
	const found = $derived(items.filter((one) => (!chosen.section || one.section === chosen.section) && (!chosen.state || one.state.status === chosen.state) && one.name.toLowerCase().includes(search.trim().toLowerCase())));
</script>

<div class="screen">
	<Toolbar searchLabel="Buscar" bind:search {filters} bind:chosen />
	<Table label="Elementos" {columns} rows={found} href={(one) => `#${one.id}`}>
		{#snippet empty()}
			<div class="t-empty">
				<h4>{search.trim() ? `Nada con «${search.trim()}»` : 'Nada con estos filtros'}</h4>
				<p>Prueba con otra palabra o quita algún filtro.</p>
			</div>
		{/snippet}
	</Table>
</div>

<style>
	.screen{ display:flex;flex-direction:column;gap:16px;padding:16px;min-width:632px;box-sizing:border-box}
</style>
