<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Field from '../../../../../components/Field/Field.svelte';
	import Sheet from '../../../../../components/Sheet/Sheet.svelte';
	import Upload from '../../../../../components/Upload/Upload.svelte';

	let open = $state(false);
</script>

<Button variant="secondary" onclick={() => (open = true)}>Ver guardando</Button>
<!-- Saving: the button shows that it saves and does not send a second time, by tap or by Enter. This example never ends, so its close still answers. -->
<Sheet bind:open label="Platillo" busy>
	{#snippet header()}
		<div class="head">
			<h2>Platillo</h2>
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Cerrar" onclick={() => (open = false)}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg>
			</button>
		</div>
	{/snippet}
	<form id="save-photo-busy" action="/platillos/1" method="post" enctype="multipart/form-data" onsubmit={(event) => event.preventDefault()}>
		<Field label="Nombre" name="nombre" value="Mole poblano" />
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
	{#snippet footer()}<Button block type="submit" form="save-photo-busy" busy busyLabel="Guardando">Guardar</Button>{/snippet}
</Sheet>

<style>
	.head{ display:flex;align-items:center;gap:4px}
	.head h2{ flex:1;min-width:0}
	.head .t-iconbtn{ margin-block:-8px}
	form{ display:flex;flex-direction:column;gap:16px}
</style>
