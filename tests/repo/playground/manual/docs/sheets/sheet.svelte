<script lang="ts">
	import Sheet from '../../../../../../components/Sheet/Sheet.svelte';

	let open = $state(false);
</script>

<button type="button" class="t-btn t-btn--secondary" onclick={() => (open = true)}>Abrir hoja</button>
<Sheet bind:open title="Elemento uno" closeLabel="Cerrar" doneLabel="Guardar" onsubmit={() => (open = false)}>
	<div class="t-field">
		<label class="t-label" for="sheet-name">Nombre</label>
		<input id="sheet-name" class="t-input" value="Elemento uno" />
	</div>
</Sheet>
