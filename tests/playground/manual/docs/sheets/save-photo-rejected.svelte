<script lang="ts">
	import { tick } from 'svelte';
	import Button from '../../../../../components/Button/Button.svelte';
	import Field from '../../../../../components/Field/Field.svelte';
	import Sheet from '../../../../../components/Sheet/Sheet.svelte';
	import Upload from '../../../../../components/Upload/Upload.svelte';

	const REJECTED = 'Ya hay un platillo con ese nombre.';

	// Sent without JavaScript, the page comes back from the server like this: the sheet open and the error under its field.
	let open = $state(true);
	let busy = $state(false);
	let error = $state(REJECTED);

	// Sent with JavaScript, the sheet stays open, the error goes under its field and the field takes the focus.
	function save(event: SubmitEvent) {
		event.preventDefault();
		const form = event.currentTarget as HTMLFormElement;
		busy = true;
		setTimeout(async () => {
			error = REJECTED;
			busy = false;
			await tick();
			form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
		}, 1500);
	}
</script>

<Button
	variant="secondary"
	onclick={() => {
		error = '';
		open = true;
	}}>Editar platillo</Button
>
<Sheet bind:open label="Platillo" {busy}>
	{#snippet header()}
		<div class="head">
			<h2>Platillo</h2>
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Cerrar" disabled={busy} onclick={() => (open = false)}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg>
			</button>
		</div>
	{/snippet}
	<form id="save-photo-rejected" action="/platillos/1" method="post" enctype="multipart/form-data" onsubmit={save}>
		<Field label="Nombre" name="nombre" value="Mole poblano" error={error || undefined} submitted />
		<Upload
			name="foto"
			label="Foto del platillo"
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
		/>
	</form>
	{#snippet footer()}<Button block type="submit" form="save-photo-rejected" {busy} busyLabel="Guardando">Guardar</Button>{/snippet}
</Sheet>

<style>
	.head{ display:flex;align-items:center;gap:4px}
	.head h2{ flex:1;min-width:0}
	.head .t-iconbtn{ margin-block:-8px}
	form{ display:flex;flex-direction:column;gap:16px}
</style>
