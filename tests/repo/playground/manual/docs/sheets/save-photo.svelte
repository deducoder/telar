<script lang="ts">
	import Sheet from '../../../../../../components/Sheet/Sheet.svelte';
	import Upload from '../../../../../../components/Upload/Upload.svelte';

	let open = $state(false);
	let busy = $state(false);
	let photo = $state('');
</script>

<button type="button" class="t-btn t-btn--secondary" onclick={() => (open = true)}>Editar platillo</button>
<!-- With formaction and formmethod="post" the sheet is a native form: without JavaScript the browser sends the name and the photo
     together. Here onsubmit takes that same submit and reads the same form. -->
<Sheet
	bind:open
	title="Platillo"
	closeLabel="Cerrar"
	doneLabel="Guardar"
	formaction="/platillos/1"
	formmethod="post"
	{busy}
	onsubmit={(event) => {
		// The same fields the browser would send, the photo with them: the product sends them with fetch; here it only waits
		void new FormData(event.currentTarget as HTMLFormElement, event.submitter);
		busy = true;
		setTimeout(() => {
			busy = false;
			open = false;
		}, 1500);
	}}
>
	<div class="t-field">
		<label class="t-label" for="save-photo-name">Nombre</label>
		<input id="save-photo-name" class="t-input" name="nombre" value="Mole poblano" />
	</div>
	<Upload
		name="foto"
		label="Foto del platillo"
		image={photo || undefined}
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
		onselect={(file) => (photo = URL.createObjectURL(file))}
	/>
</Sheet>
