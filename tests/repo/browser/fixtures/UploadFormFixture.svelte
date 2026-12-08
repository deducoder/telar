<script lang="ts">
	import Upload from '../../../../components/Upload/Upload.svelte';

	let { theme = 'light', round = '', image = '', disabled = '' }: { theme?: string; round?: string; image?: string; disabled?: string } = $props();
	let shown = $state(image);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<form id="form" method="post" action="/dish" enctype="multipart/form-data" class="t-section" style="width:328px">
		<Upload
			name="foto"
			label="Foto del platillo"
			image={shown || undefined}
			round={!!round}
			disabled={!!disabled}
			disabledReason="Se cambia cuando el platillo vuelva a la carta."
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
		<button id="send" class="t-btn t-btn--primary">Guardar</button>
	</form>
</div>
