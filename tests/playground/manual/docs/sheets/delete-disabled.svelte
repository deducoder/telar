<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Sheet from '../../../../../components/Sheet/Sheet.svelte';

	let open = $state(false);
</script>

<button type="button" class="t-btn t-btn--secondary" onclick={() => (open = true)}>Editar sección</button>
<Sheet bind:open title="Editar sección" closeLabel="Cerrar">
	<form id="editar-seccion-usada" onsubmit={(event) => (event.preventDefault(), (open = false))}>
		<div class="t-group">
			<label class="t-line"><span>Visible<small>Se muestra en la lista</small></span><input class="t-switch" type="checkbox" role="switch" checked /></label>
		</div>
	</form>
	<div style="display:flex;flex-direction:column;align-items:center;padding-top:8px">
		<Button block variant="text" danger aria-label="Eliminar sección" disabled disabledReason="Tiene 3 elementos. Muévelos a otra sección para poder eliminarla.">Eliminar</Button>
	</div>
	{#snippet footer()}<Button block type="submit" form="editar-seccion-usada">Guardar</Button>{/snippet}
</Sheet>
