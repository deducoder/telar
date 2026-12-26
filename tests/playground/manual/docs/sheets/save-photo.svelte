<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Field from '../../../../../components/Field/Field.svelte';
	import Sheet from '../../../../../components/Sheet/Sheet.svelte';
	import Upload from '../../../../../components/Upload/Upload.svelte';

	let open = $state(false);
	let busy = $state(false);
	let photo = $state('');

	// Without JavaScript the browser sends the name and the photo together. Here the example takes that same submit.
	function save(event: SubmitEvent) {
		event.preventDefault();
		// The same fields the browser would send, the photo with them: the product sends them with fetch; here it only waits
		void new FormData(event.currentTarget as HTMLFormElement, event.submitter);
		busy = true;
		setTimeout(() => {
			busy = false;
			open = false;
		}, 1500);
	}
</script>

<Button variant="secondary" onclick={() => (open = true)}>Editar platillo</Button>
<Sheet bind:open label="Platillo" {busy}>
	{#snippet header()}
		<div class="head">
			<h2>Platillo</h2>
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Cerrar" disabled={busy} onclick={() => (open = false)}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg>
			</button>
		</div>
	{/snippet}
	<form id="save-photo" action="/platillos/1" method="post" enctype="multipart/form-data" onsubmit={save}>
		<Field label="Nombre" name="nombre" value="Mole poblano" />
		<Upload
			name="foto"
			label="Foto del platillo"
			image={photo || undefined}
			accept="image/jpeg,image/png"
			maxBytes={5_000_000}
			hint="JPG o PNG, hasta 5 MB."
			emptyLabel="Agregar"
			editLabel="Cambiar"
			editAriaLabel="Cambiar foto"
			chooseAnotherLabel="Elegir otra"
			removeLabel="Quitar"
			progressLabel="Subiendo foto"
			rejectedText="Ese archivo no es JPG o PNG, o pesa más de 5 MB."
			onselect={(file) => (photo = URL.createObjectURL(file))}
		/>
	</form>
	{#snippet footer()}<Button block type="submit" form="save-photo" {busy} busyLabel="Guardando">Guardar</Button>{/snippet}
</Sheet>

<style>
	.head{ display:flex;align-items:center;gap:4px}
	.head h2{ flex:1;min-width:0}
	.head .t-iconbtn{ margin-block:-8px}
	form{ display:flex;flex-direction:column;gap:16px}
</style>
