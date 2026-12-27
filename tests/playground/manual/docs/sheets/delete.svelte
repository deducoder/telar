<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Dialog from '../../../../../components/Dialog/Dialog.svelte';
	import Sheet from '../../../../../components/Sheet/Sheet.svelte';

	let open = $state(false);
</script>

<button type="button" class="t-btn t-btn--secondary" onclick={() => (open = true)}>Editar sección</button>
<Sheet bind:open title="Editar sección" closeLabel="Cerrar">
	<form id="editar-seccion" onsubmit={(event) => (event.preventDefault(), (open = false))}>
		<div class="t-group">
			<label class="t-line"><span>Visible<small>Se muestra en la lista</small></span><input class="t-switch" type="checkbox" role="switch" checked /></label>
		</div>
	</form>
	<form style="padding-top:8px">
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
	</form>
	{#snippet footer()}<Button block type="submit" form="editar-seccion">Guardar</Button>{/snippet}
</Sheet>
