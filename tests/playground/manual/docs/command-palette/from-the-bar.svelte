<script lang="ts">
	import AppBar from '../../../../../components/AppBar/AppBar.svelte';
	import CommandPalette from '../../../../../components/CommandPalette/CommandPalette.svelte';
	import IconButton from '../../../../../components/IconButton/IconButton.svelte';

	const items = [
		{ id: 'facturas', title: 'Facturas', detail: 'Ventas', kind: 'Páginas', href: '#facturas' },
		{ id: 'clientes', title: 'Clientes', detail: 'Ventas', kind: 'Páginas', href: '#clientes' },
		{ id: 'factura-12', title: 'Factura 12', detail: 'Ana Ruiz', kind: 'Facturas', href: '#factura-12' }
	];
	const actions = [{ id: 'nueva', title: 'Nueva factura', detail: 'Empieza una en blanco' }];
	const shortcuts = [{ id: 'ajustes', title: 'Ajustes', href: '#ajustes' }];
	let open = $state(false);
</script>

<AppBar title="Ventas">
	{#snippet actions()}
		<IconButton label="Buscar" onclick={() => (open = true)}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z" /></svg>
		</IconButton>
	{/snippet}
</AppBar>
<CommandPalette
	bind:open
	{items}
	{actions}
	{shortcuts}
	label="Buscar en Ventas"
	placeholder="Buscar o ejecutar"
	closeLabel="Cerrar"
	bestLabel="Mejor resultado"
	recentLabel="Recientes"
	actionsLabel="Acciones"
	shortcutsLabel="Ir a"
	noResultsLabel={(text) => `Sin resultados para «${text}»`}
	noResultsHint="Prueba con otro nombre."
	storageKey="telar-manual-palette-bar"
	shortcut={false}
/>
