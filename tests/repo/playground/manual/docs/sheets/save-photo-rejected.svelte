<script lang="ts">
	import Sheet from '../../../../../../components/Sheet/Sheet.svelte';
	import Upload from '../../../../../../components/Upload/Upload.svelte';

	let open = $state(false);
	let busy = $state(false);
	let error = $state('');
</script>

<button
	type="button"
	class="t-btn t-btn--secondary"
	onclick={() => {
		error = '';
		open = true;
	}}>Guardar y ser rechazado</button
>
<!-- The server rejects the save: the sheet stays open, the error goes under its field, the field takes the focus and the check
     answers again. -->
<Sheet
	bind:open
	title="Platillo"
	closeLabel="Cerrar"
	doneLabel="Guardar"
	formaction="/platillos/1"
	formmethod="post"
	{busy}
	onsubmit={() => {
		busy = true;
		setTimeout(() => {
			error = 'Ya hay un platillo con ese nombre.';
			busy = false;
		}, 1500);
	}}
>
	<div class="t-field">
		<label class="t-label" for="save-photo-rejected-name">Nombre</label>
		<input
			id="save-photo-rejected-name"
			class={['t-input', error && 'is-error']}
			name="nombre"
			value="Mole poblano"
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={error ? 'save-photo-rejected-error' : undefined}
		/>
		{#if error}<span class="t-help t-help--error" id="save-photo-rejected-error">{error}</span>{/if}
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
