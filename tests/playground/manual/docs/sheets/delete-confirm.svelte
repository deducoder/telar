<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Dialog from '../../../../../components/Dialog/Dialog.svelte';
	import Sheet from '../../../../../components/Sheet/Sheet.svelte';

	let open = $state(false);
	let asking = $state(false);
	const ask = () => (asking = true);
</script>

<button type="button" class="t-btn t-btn--secondary" onclick={() => (open = asking = true)}>Eliminar sección</button>
<Sheet bind:open title="Editar sección" closeLabel="Cerrar">
	<form id="eliminar-seccion" onsubmit={(event) => (event.preventDefault(), (open = false))}>
		<div class="t-group">
			<label class="t-line"><span>Visible<small>Se muestra en la lista</small></span><input class="t-switch" type="checkbox" role="switch" checked /></label>
		</div>
	</form>
	<div style="padding-top:8px">
		<Button block variant="text" danger aria-label="Eliminar sección" onclick={ask}>Eliminar</Button>
	</div>
	{#snippet footer()}<Button block type="submit" form="eliminar-seccion">Guardar</Button>{/snippet}
</Sheet>
<Dialog bind:open={asking} role="alertdialog" label="¿Eliminar Sección uno?">
	{#snippet header()}<h2>¿Eliminar Sección uno?</h2>{/snippet}
	<p>Se elimina para siempre. Los elementos que tenga se quedan sin sección.</p>
	{#snippet footer()}
		<div class="t-decide">
			<Button variant="text" data-initial onclick={() => (asking = false)}>Cancelar</Button>
			<Button variant="destructive" onclick={() => (asking = open = false)}>Eliminar</Button>
		</div>
	{/snippet}
</Dialog>

<style>
	h2,p{ text-align:center}
	p{ margin:0;color:var(--text-muted)}
</style>
