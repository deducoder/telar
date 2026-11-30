<script lang="ts">
	import CommandPalette from '../../../../components/CommandPalette/CommandPalette.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(false);
	const items = Array.from({ length: 40 }, (_, n) => ({ id: `item-${n}`, title: `Resultado ${n + 1}`, kind: 'Páginas', href: `#item-${n}` }));
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
	<button type="button" id="opener" onclick={() => (open = true)}>Abrir</button>
	<p style="margin:0;height:1200px">La página de abajo</p>
	<CommandPalette bind:open label="Buscar" placeholder="Buscar o ejecutar" closeLabel="Cerrar" recentLabel="Recientes" storageKey="telar-palette-fixture" {items} bestLabel="Mejor resultado" noResultsLabel={(text) => `Sin resultados para «${text}»`} actionsLabel="Acciones" shortcutsLabel="Ir a" actions={[{ id: 'tema', title: 'Cambiar tema', detail: 'Claro u oscuro', icon: 'M480-80v-800q166 0 283 117t117 283q0 166-117 283T480-80Z' }]} shortcuts={[{ id: 'type', title: 'Typography', detail: 'Foundations', href: '#typography' }]} />
</div>
