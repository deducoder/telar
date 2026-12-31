<script lang="ts">
	import { tick } from 'svelte';
	import Button from '../../../../../components/Button/Button.svelte';
	import CommandPalette from '../../../../../components/CommandPalette/CommandPalette.svelte';

	const items = [
		{ id: 'facturas', title: 'Facturas', detail: 'Ventas', kind: 'Páginas', href: '#facturas' },
		{ id: 'clientes', title: 'Clientes', detail: 'Ventas', kind: 'Páginas', href: '#clientes' },
		{ id: 'factura-12', title: 'Factura 12', detail: 'Ana Ruiz', kind: 'Facturas', href: '#factura-12' }
	];
	const actions = [{ id: 'nueva', title: 'Nueva factura', detail: 'Empieza una en blanco' }];
	const shortcuts = [{ id: 'ajustes', title: 'Ajustes', href: '#ajustes' }];
	let open = $state(false);

	// It opens with nothing written: this writes in its field as a person does
	async function show() {
		open = true;
		await tick();
		const field = document.querySelector<HTMLInputElement>('.t-palette input')!;
		field.value = 'factu';
		field.dispatchEvent(new Event('input', { bubbles: true }));
	}
</script>

<Button variant="secondary" onclick={show}>Abrir la paleta</Button>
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
	storageKey="telar-manual-palette-written"
	shortcut={false}
/>
