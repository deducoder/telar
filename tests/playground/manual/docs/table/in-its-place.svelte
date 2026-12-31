<script lang="ts">
	import Table, { type Column } from '../../../../../components/Table/Table.svelte';

	const EXPORT = 'M440-320v-326L336-542l-56-58 200-200 200 200-56 58-104-104v326h-80ZM240-160q-33 0-56.5-23.5T160-240v-120h80v120h480v-120h80v120q0 33-23.5 56.5T720-160H240Z';
	const PAUSE = 'M520-200v-560h240v560H520Zm-320 0v-560h240v560H200Zm400-80h80v-400h-80v400Zm-320 0h80v-400h-80v400Zm0-400v400-400Zm320 0v400-400Z';

	const columns: Column[] = [
		{ key: 'name', label: 'Producto' },
		{ key: 'kind', label: 'Categoría' },
		{ key: 'left', label: 'Existencias', format: (value: number) => `${value} piezas` },
		{ key: 'price', label: 'Precio', type: 'number', format: (value: number) => `$${value}` },
		{ key: 'state', label: 'Estado', type: 'status' }
	];
	const names = ['Taza de barro', 'Rebozo de algodón', 'Mantel bordado', 'Lámpara de palma', 'Libreta cosida', 'Jarra de vidrio', 'Canasta de mimbre'];
	const kinds = ['Cocina', 'Ropa', 'Casa', 'Casa', 'Papelería', 'Cocina', 'Casa'];
	let products = $state(
		Array.from({ length: 21 }, (_, at) => ({
			id: `p${at + 1}`,
			name: at < 7 ? names[at] : `${names[at % 7]} ${Math.floor(at / 7) + 1}`,
			kind: kinds[at % 7],
			left: (at * 7) % 30,
			price: 120 + ((at * 170) % 900),
			state: (at * 7) % 30 < 4 ? { status: 'attention', label: 'Quedan pocas' } : { status: 'done', label: 'Disponible' }
		}))
	);
	let selected = $state<string[]>([]);
	const actions = [
		{ label: 'Exportar', icon: EXPORT, onclick: () => (selected = []) },
		{
			label: 'Pausar',
			icon: PAUSE,
			onclick: () => {
				products = products.map((one) => (selected.includes(one.id) ? { ...one, state: { status: 'paused', label: 'En pausa' } } : one));
				selected = [];
			}
		}
	];
</script>

<div class="place">
	<Table title="Productos" count="{products.length} en total" {columns} rows={products} href={(row) => `#${row.id}`} bind:selected {actions} fill />
</div>

<style>
	.place{ height:480px;box-sizing:border-box;padding:16px}
</style>
