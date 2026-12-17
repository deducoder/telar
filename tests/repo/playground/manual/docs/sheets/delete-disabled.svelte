<script lang="ts">
	import Sheet from '../../../../../../components/Sheet/Sheet.svelte';
	import SheetDelete from '../../../../../../components/SheetDelete/SheetDelete.svelte';

	let open = $state(false);
	const confirm = { title: '¿Eliminar Sección uno?', message: 'Se elimina para siempre. Los elementos que tenga se quedan sin sección.', confirmLabel: 'Eliminar' };
</script>

<button type="button" class="t-btn t-btn--secondary" onclick={() => (open = true)}>Editar sección</button>
<Sheet bind:open title="Editar sección" closeLabel="Cerrar" doneLabel="Guardar" onsubmit={() => (open = false)}>
	<div class="t-group">
		<label class="t-line"><span>Visible<small>Se muestra en la lista</small></span><input class="t-switch" type="checkbox" role="switch" checked /></label>
	</div>
	<SheetDelete label="Eliminar" name="Eliminar sección" {confirm} disabled disabledReason="Tiene 3 elementos. Muévelos a otra sección para poder eliminarla." />
</Sheet>
