<script lang="ts">
	import Sheet from '../../../../components/Sheet/Sheet.svelte';
	import SheetDelete from '../../../../components/SheetDelete/SheetDelete.svelte';

	/** How the sheet ends: its check sends to formaction, calls onsubmit, or there is no check and so no form. */
	let { theme = 'light', deleted = '', ends = 'formaction' }: { theme?: string; deleted?: string; ends?: 'formaction' | 'onsubmit' | 'none' } = $props();
	let saved = $state(false);
	let open = $state(true);
	let gone = $state(false);
	const confirm = { title: '¿Eliminar Sección uno?', message: 'Se elimina para siempre. Los elementos que tenga se quedan sin sección.', confirmLabel: 'Eliminar' };
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet
		bind:open
		title="Editar sección"
		closeLabel="Cerrar"
		size="full"
		doneLabel={ends === 'none' ? undefined : 'Guardar'}
		formaction={ends === 'formaction' ? '/saved' : undefined}
		formmethod="post"
		onsubmit={ends === 'onsubmit' ? () => (saved = true) : undefined}
	>
		<div class="t-field"><label class="t-label" for="name">Nombre</label><input id="name" name="name" class="t-input" required /></div>
		{#if deleted}
			<SheetDelete label="Eliminar sección" {confirm} formaction={deleted} />
		{:else}
			<SheetDelete label="Eliminar sección" {confirm} onconfirm={() => (gone = true)} />
		{/if}
	</Sheet>
	{#if gone}<p id="gone">Eliminada</p>{/if}
	{#if saved}<p id="saved">Guardada</p>{/if}
</div>
