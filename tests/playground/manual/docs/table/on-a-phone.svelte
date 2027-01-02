<script lang="ts">
	import AppBar from '../../../../../components/AppBar/AppBar.svelte';
	import Table, { type Column } from '../../../../../components/Table/Table.svelte';

	const ADD = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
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
	const DELETE = 'M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z';
	const filters = [{ key: 'kind', label: 'Categoría', all: 'Todas las categorías', options: [...new Set(kinds)].map((one) => ({ value: one, label: one })) }];
	let chosen = $state<Record<string, string | null>>({});
	const pause = (ids: string[]) => (products = products.map((one) => (ids.includes(one.id) ? { ...one, state: { status: 'paused', label: 'En pausa' } } : one)));
	const remove = (id: string) => (products = products.filter((one) => one.id !== id));
	let selected = $state<string[]>([]);
	const actions = [
		{ label: 'Exportar', icon: EXPORT, onclick: () => (selected = []) },
		{
			label: 'Pausar',
			icon: PAUSE,
			onclick: () => {
				pause(selected);
				selected = [];
			}
		}
	];
</script>

<div class="place">
	<div class="box">
		<div class="scroll">
			<div class="t-screen">
				<div class="t-screen-body">
					<AppBar title="Inventario" back={{ href: '#inicio', label: 'Regresar a Inicio' }} actions={[{ label: 'Agregar producto', icon: ADD, href: '#agregar' }]} sticky />
					<p class="t-help">Lo que vendes, con lo que queda de cada cosa.</p>
					<Table title="Productos" count="{products.length} en total" {columns} rows={products} href={(row) => `#${row.id}`} {filters} bind:chosen rowActions={(row) => [{ label: 'Pausar', icon: PAUSE, disabled: row.state.status === 'paused', onclick: () => pause([row.id]) }, { label: 'Quitar', icon: DELETE, danger: true, onclick: () => remove(row.id) }]} bind:selected {actions} />
				</div>
			</div>
		</div>
	</div>
</div>

<style>
	/* The box is the screen: what is fixed is fixed to it, and what scrolls is inside. On a phone it is as wide as its place, which already has a frame. */
	.place{ padding:24px}
	.box{ transform:translateZ(0);position:relative;width:100%;max-width:390px;height:600px;margin:0 auto;border-radius:var(--radius-block);overflow:hidden;background:var(--surface);box-shadow:0 0 0 1px var(--line);color:var(--text)}
	.scroll{ height:100%;overflow:auto}
	.scroll>.t-screen{ min-height:100%;padding-bottom:72px}
	p{ margin:0}
	@media (max-width:719px){
		.place{ padding:0}
		.box{ max-width:none;border-radius:0;box-shadow:none}
	}
</style>
