<script lang="ts" module>
	export const piece = {
		title: 'Command palette',
		board: 'Command palette',
		states: [
			'Open'
		],
		checks: {
			'Open': '.t-palette .t-palette-results [role="option"]'
		},
		opens: {
			'Open': '.t-btn'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import CommandPalette from '../../../../components/CommandPalette/CommandPalette.svelte';

	let open = $state(false);
</script>

<State name="Open">
	<button type="button" class="t-btn t-btn--secondary" onclick={() => (open = true)}>Abrir la paleta</button>
	<CommandPalette bind:open label="Buscar" placeholder="Buscar o ejecutar" closeLabel="Cerrar" bestLabel="Mejor resultado" recentLabel="Recientes" actionsLabel="Acciones" shortcutsLabel="Ir a" noResultsLabel={(text) => `Sin resultados para «${text}»`} storageKey="telar-playground-palette" shortcut={false} actions={[{ id: 'nueva', title: 'Nueva factura', detail: 'Empieza una en blanco' }]} shortcuts={[{ id: 'ajustes', title: 'Ajustes', href: '#ajustes' }]} />
</State>
