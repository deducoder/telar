<script lang="ts">
	import CommandPalette from '../../../../../components/CommandPalette/CommandPalette.svelte';

	let open = $state(false);
	let done = $state('');

	const items = [
		{ id: 'facturas', title: 'Facturas', detail: 'Ventas', kind: 'Páginas', href: '#facturas' },
		{ id: 'clientes', title: 'Clientes', detail: 'Ventas', kind: 'Páginas', href: '#clientes' },
		{ id: 'inventario', title: 'Inventario', detail: 'Almacén', kind: 'Páginas', href: '#inventario' }
	];
	const actions = [{ id: 'nueva', title: 'Nueva factura', detail: 'Empieza una en blanco' }];
	const shortcuts = [{ id: 'ajustes', title: 'Ajustes', href: '#ajustes' }];
</script>

<button type="button" class="t-btn t-btn--secondary" onclick={() => (open = true)}>Abrir la paleta</button>
<span class="t-help" role="status">{done}</span>
<CommandPalette
	bind:open
	{items}
	{actions}
	{shortcuts}
	label="Ejemplo de paleta"
	placeholder="Buscar o ejecutar"
	closeLabel="Cerrar"
	bestLabel="Mejor resultado"
	recentLabel="Recientes"
	actionsLabel="Acciones"
	shortcutsLabel="Ir a"
	noResultsLabel={(text) => `Sin resultados para «${text}»`}
	noResultsHint="Prueba con otro nombre."
	hints={['↑↓ moverte', '↵ abrir', 'esc cerrar']}
	storageKey="telar-manual-palette-example"
	shortcut={false}
	onselect={(entry) => (done = `Elegiste ${entry.title}`)}
/>
