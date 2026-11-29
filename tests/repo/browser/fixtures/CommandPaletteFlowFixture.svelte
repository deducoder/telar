<script lang="ts">
	import CommandPalette from '../../../../components/CommandPalette/CommandPalette.svelte';
	import Layer from '../../../../components/Layer/Layer.svelte';

	// A page with something to do after choosing: a layer an action opens, a section far down and many results
	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(false);
	let other = $state(false);
	const items = Array.from({ length: 40 }, (_, n) => ({ id: `item-${n}`, title: `Resultado ${n + 1}`, kind: 'Páginas', href: `#item-${n}` }));
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
	<button type="button" id="opener" onclick={() => (open = true)}>Abrir</button>
	<div style="height:1600px"></div>
	<h2 id="lejos" style="margin:0">Una sección lejana</h2>
	<div style="height:1600px"></div>
	<Layer bind:open={other} label="Factura nueva" class="t-dialog" motion="panel">
		<h4>Factura nueva</h4>
		<button type="button" class="t-btn" data-initial onclick={() => (other = false)}>Listo</button>
	</Layer>
	<CommandPalette bind:open label="Buscar" placeholder="Buscar o ejecutar" closeLabel="Cerrar" bestLabel="Mejor resultado" noResultsLabel={(text) => `Sin resultados para «${text}»`} recentLabel="Recientes" storageKey="telar-palette-flow" actionsLabel="Acciones" shortcutsLabel="Ir a" {items} actions={[{ id: 'nueva', title: 'Nueva factura' }]} shortcuts={[{ id: 'far', title: 'Sección lejana', href: '#lejos' }]} onselect={(entry) => entry.id === 'nueva' && (other = true)} />
</div>
