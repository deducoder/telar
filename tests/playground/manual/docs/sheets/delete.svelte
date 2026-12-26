<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Dialog from '../../../../../components/Dialog/Dialog.svelte';
	import Sheet from '../../../../../components/Sheet/Sheet.svelte';

	let open = $state(false);
</script>

<button type="button" class="t-btn t-btn--secondary" onclick={() => (open = true)}>Editar sección</button>
<Sheet bind:open title="Editar sección" closeLabel="Cerrar" doneLabel="Guardar" onsubmit={() => (open = false)}>
	<div class="t-group">
		<label class="t-line"><span>Visible<small>Se muestra en la lista</small></span><input class="t-switch" type="checkbox" role="switch" checked /></label>
	</div>
	<div style="display:flex;flex-direction:column;align-items:center;padding-top:8px">
		<Button block variant="text" danger aria-label="Eliminar sección" popovertarget="eliminar-seccion">Eliminar</Button>
		<Dialog
			id="eliminar-seccion"
			title="¿Eliminar Sección uno?"
			message="Se elimina para siempre. Los elementos que tenga se quedan sin sección."
			confirmLabel="Eliminar"
			cancelLabel="Cancelar"
			destructive
			formaction="/secciones/1/eliminar"
			onconfirm={() => (open = false)}
		/>
	</div>
</Sheet>
