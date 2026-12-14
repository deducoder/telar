<script lang="ts">
	import Sheet from '../../../../../../components/Sheet/Sheet.svelte';
	import Upload from '../../../../../../components/Upload/Upload.svelte';

	let open = $state(false);
</script>

<button type="button" class="t-btn t-btn--secondary" onclick={() => (open = true)}>Ver guardando</button>
<!-- Saving: the check shows that it saves and does not send a second time, by tap or by Enter. -->
<Sheet bind:open title="Platillo" closeLabel="Cerrar" doneLabel="Guardar" formaction="/platillos/1" formmethod="post" busy onsubmit={() => {}}>
	<div class="t-field">
		<label class="t-label" for="save-photo-busy-name">Nombre</label>
		<input id="save-photo-busy-name" class="t-input" name="nombre" value="Mole poblano" />
	</div>
	<Upload
		name="foto"
		label="Foto del platillo"
		accept="image/jpeg,image/png"
		maxBytes={5_000_000}
		hint="JPG o PNG, hasta 5 MB."
		emptyLabel="Agregar foto"
		editLabel="Cambiar"
		editAriaLabel="Cambiar foto"
		chooseAnotherLabel="Elegir otra"
		removeLabel="Quitar"
		progressLabel="Subiendo foto"
		rejectedText="Ese archivo no es JPG o PNG, o pesa más de 5 MB."
	/>
</Sheet>
