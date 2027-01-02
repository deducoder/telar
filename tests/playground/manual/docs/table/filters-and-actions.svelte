<script lang="ts">
	import Table, { type Column } from '../../../../../components/Table/Table.svelte';
	import Toolbar from '../../../../../components/Toolbar/Toolbar.svelte';

	const PAUSE = 'M520-200v-560h240v560H520Zm-320 0v-560h240v560H200Zm400-80h80v-400h-80v400Zm-320 0h80v-400h-80v400Zm0-400v400-400Zm320 0v400-400Z';
	const DELETE = 'M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z';

	type Product = { id: string; name: string; kind: string; left: number; price: number; paused: boolean };
	let products = $state<Product[]>([
		{ id: 'taza', name: 'Taza de barro', kind: 'Cocina', left: 24, price: 180, paused: false },
		{ id: 'rebozo', name: 'Rebozo de algodón', kind: 'Ropa', left: 3, price: 950, paused: false },
		{ id: 'mantel', name: 'Mantel bordado', kind: 'Casa', left: 9, price: 780, paused: false },
		{ id: 'lampara', name: 'Lámpara de palma', kind: 'Casa', left: 0, price: 1450, paused: true },
		{ id: 'libreta', name: 'Libreta cosida', kind: 'Papelería', left: 41, price: 120, paused: false }
	]);
	const columns: Column[] = [
		{ key: 'name', label: 'Producto' },
		{ key: 'kind', label: 'Categoría' },
		{ key: 'left', label: 'Existencias', format: (value: number) => `${value} piezas` },
		{ key: 'price', label: 'Precio', type: 'number', format: (value: number) => `$${value}` },
		{ key: 'state', label: 'Estado', type: 'status' }
	];
	const filters = [
		{ key: 'kind', label: 'Categoría', all: 'Todas las categorías', options: ['Cocina', 'Ropa', 'Casa', 'Papelería'].map((one) => ({ value: one, label: one })) },
		{ key: 'left', label: 'Existencias', all: 'Con o sin existencias', options: [{ value: 'some', label: 'Con existencias' }, { value: 'none', label: 'Agotado' }], of: (row: Record<string, any>) => (row.left ? 'some' : 'none') }
	];
	let search = $state('');
	let chosen = $state<Record<string, string | null>>({});
	const found = $derived(
		products
			.filter((one) => one.name.toLowerCase().includes(search.trim().toLowerCase()))
			.map((one) => ({ ...one, state: one.paused ? { status: 'paused', label: 'En pausa' } : { status: 'done', label: 'Disponible' } }))
	);
	const pause = (id: string) => (products = products.map((one) => (one.id === id ? { ...one, paused: true } : one)));
	const remove = (id: string) => (products = products.filter((one) => one.id !== id));
</script>

<div class="screen">
	<div class="tools"><Toolbar searchLabel="Buscar producto" bind:search {filters} bind:chosen /></div>
	<Table
		title="Productos"
		count="{found.length} en total"
		{columns}
		rows={found}
		{filters}
		bind:chosen
		rowActions={(row) => [
			{ label: 'Pausar', icon: PAUSE, disabled: row.paused, onclick: () => pause(row.id) },
			{ label: 'Quitar', icon: DELETE, danger: true, onclick: () => remove(row.id) }
		]}
	>
		{#snippet empty()}
			<div class="t-empty">
				<h4>{search.trim() ? `Nada con «${search.trim()}»` : 'Aún no hay productos'}</h4>
				<p>{search.trim() ? 'Prueba con otra palabra.' : 'Los que agregues salen aquí.'}</p>
			</div>
		{/snippet}
	</Table>
</div>

<style>
	/* On a phone the table filters by itself, from its title */
	.screen{ display:grid;gap:16px;padding:16px;container-type:inline-size}
	@container (max-width:599.98px){.tools{ display:none}}
</style>
