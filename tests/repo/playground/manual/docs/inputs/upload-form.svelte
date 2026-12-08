<script lang="ts">
	import Upload from '../../../../../../components/Upload/Upload.svelte';
</script>

<div class="row">
	<form class="w160" onsubmit={(event) => event.preventDefault()}>
		<Upload name="foto" label="Vacío" accept="image/jpeg,image/png" maxBytes={5_000_000} hint="JPG o PNG, hasta 5 MB." emptyLabel="Agregar foto" editLabel="Cambiar" editAriaLabel="Cambiar foto" chooseAnotherLabel="Elegir otra" removeLabel="Quitar" progressLabel="Subiendo foto" rejectedText="Ese archivo no es JPG o PNG, o pesa más de 5 MB." />
	</form>
	<form class="w160" onsubmit={(event) => event.preventDefault()}>
		<Upload name="foto" label="Subiendo" progress={40} accept="image/jpeg,image/png" maxBytes={5_000_000} hint="JPG o PNG, hasta 5 MB." emptyLabel="Agregar foto" editLabel="Cambiar" editAriaLabel="Cambiar foto" chooseAnotherLabel="Elegir otra" removeLabel="Quitar" progressLabel="Subiendo foto" rejectedText="Ese archivo no es JPG o PNG, o pesa más de 5 MB." />
	</form>
	<form class="w160" onsubmit={(event) => event.preventDefault()}>
		<Upload name="foto" label="Con error" error="No se pudo subir. Revisa tu conexión." accept="image/jpeg,image/png" maxBytes={5_000_000} hint="JPG o PNG, hasta 5 MB." emptyLabel="Agregar foto" editLabel="Cambiar" editAriaLabel="Cambiar foto" chooseAnotherLabel="Elegir otra" removeLabel="Quitar" progressLabel="Subiendo foto" rejectedText="Ese archivo no es JPG o PNG, o pesa más de 5 MB." />
	</form>
</div>

<style>
	.row{ display:flex;flex-wrap:wrap;gap:24px}
	.w160{ width:160px}
</style>
