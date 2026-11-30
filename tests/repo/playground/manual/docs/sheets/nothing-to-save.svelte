<script lang="ts">
	import Sheet from '../../../../../../components/Sheet/Sheet.svelte';

	let open = $state(false);
	let saved = $state('Elemento uno');
	let name = $state('Elemento uno');
</script>

<button
	type="button"
	class="t-btn t-btn--secondary"
	onclick={() => {
		name = saved;
		open = true;
	}}>Editar sin cambios</button
>
<Sheet
	bind:open
	title="Elemento uno"
	closeLabel="Cerrar"
	doneLabel="Guardar"
	doneDisabled={name === saved}
	onsubmit={() => {
		saved = name;
		open = false;
	}}
>
	<div class="t-field">
		<label class="t-label" for="nothing-to-save-name">Nombre</label>
		<input id="nothing-to-save-name" class="t-input" bind:value={name} />
	</div>
</Sheet>
