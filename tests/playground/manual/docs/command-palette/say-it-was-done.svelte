<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import CommandPalette from '../../../../../components/CommandPalette/CommandPalette.svelte';
	import Toast from '../../../../../components/Toast/Toast.svelte';

	const actions = [
		{ id: 'pausar', title: 'Pausar pedidos', detail: 'Nadie puede pedir hasta que los abras' },
		{ id: 'avisar', title: 'Avisar al equipo', detail: 'Manda un aviso a todos' }
	];
	const answers: Record<string, string> = { pausar: 'Pedidos en pausa', avisar: 'Aviso enviado' };
	let open = $state(false);
	let toast = $state<{ id: number; tone: 'success'; text: string } | null>(null);
	let count = 0;
</script>

<Button variant="secondary" onclick={() => (open = true)}>Hacer algo</Button>
<CommandPalette
	bind:open
	{actions}
	label="Hacer algo"
	placeholder="Buscar o ejecutar"
	closeLabel="Cerrar"
	bestLabel="Mejor resultado"
	recentLabel="Recientes"
	actionsLabel="Acciones"
	shortcutsLabel="Ir a"
	noResultsLabel={(text) => `Sin resultados para «${text}»`}
	noResultsHint="Prueba con otro nombre."
	storageKey="telar-manual-palette-done"
	shortcut={false}
	onselect={(entry) => (toast = { id: ++count, tone: 'success', text: answers[entry.id] })}
/>
<Toast {toast} ondismiss={() => (toast = null)} />
