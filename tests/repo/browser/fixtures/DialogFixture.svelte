<script lang="ts">
	import Dialog from '../../../../components/Dialog/Dialog.svelte';

	let { theme = 'light', answers = 'pair' }: { theme?: string; answers?: string } = $props();

	const cases: Record<string, { confirmLabel: string; cancelLabel?: string; destructive?: boolean }> = {
		pair: { confirmLabel: 'Publicar', cancelLabel: 'Ahora no' },
		destructive: { confirmLabel: 'Eliminar', cancelLabel: 'Cancelar', destructive: true },
		long: { confirmLabel: 'Eliminar la sección para siempre', cancelLabel: 'Conservar la sección', destructive: true },
		one: { confirmLabel: 'Entendido' }
	};
	let open = $state(true);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Dialog bind:open title="¿Eliminar Sección uno?" message="Se elimina para siempre. Los elementos que tenga se quedan sin sección." {...cases[answers]} />
</div>
