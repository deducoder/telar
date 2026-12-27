<script lang="ts">
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import SheetTaskHead from './SheetTaskHead.svelte';
	import Upload from '../../../components/Upload/Upload.svelte';

	// `enhanced`: the product takes the submit with `onsubmit` and reads the same form, as an enhancement over the native one
	let { theme = 'light', enhanced = '' }: { theme?: string; enhanced?: string } = $props();
	let open = $state(true);
	let shown = $state('');
	// What the enhanced submit read from the form: each field and, for a file, its name and size
	let sent = $state('');
</script>

<div class="telar" data-theme={theme}>
	<!-- The page under the sheet: with only the fixed sheet the page would have no height -->
	<h1 style="margin:0;padding:24px">Platillos</h1>
	<Sheet bind:open label="Platillo">
		{#snippet header()}<SheetTaskHead title="Platillo" close="Cerrar" onclose={() => (open = false)} done="Guardar" form="dish" />{/snippet}
		<form
			id="dish"
			action="/dish"
			method="post"
			enctype="multipart/form-data"
			onsubmit={enhanced
				? (event) => {
						event.preventDefault();
						const data = new FormData(event.currentTarget, event.submitter);
						sent = JSON.stringify([...data].map(([key, value]) => [key, typeof value === 'string' ? value : `${value.name}:${value.size}`]));
					}
				: undefined}
		>
		<div class="t-field">
			<label class="t-label" for="dish-name">Nombre</label>
			<input id="dish-name" class="t-input" name="nombre" value="Mole" />
		</div>
		<Upload
			name="foto"
			label="Foto del platillo"
			image={shown || undefined}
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
			onselect={(file) => (shown = URL.createObjectURL(file))}
		/>
		</form>
	</Sheet>
	<output id="sent">{sent}</output>
</div>
