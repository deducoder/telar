<script lang="ts">
	import Upload from '../../../../../../components/Upload/Upload.svelte';
</script>

<div class="row">
	<form class="w160" onsubmit={(event) => event.preventDefault()}>
		<Upload name="foto" label="Foto del platillo" image="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E" accept="image/jpeg,image/png" maxBytes={5_000_000} hint="JPG o PNG, hasta 5 MB." emptyLabel="Agregar foto" editLabel="Cambiar" editAriaLabel="Cambiar foto" chooseAnotherLabel="Elegir otra" removeLabel="Quitar" progressLabel="Subiendo foto" rejectedText="Ese archivo no es JPG o PNG, o pesa más de 5 MB." />
	</form>
	<form class="w160" onsubmit={(event) => event.preventDefault()}>
		<Upload name="foto" label="Foto de perfil" round image="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E" accept="image/jpeg,image/png" maxBytes={5_000_000} hint="JPG o PNG, hasta 5 MB." emptyLabel="Agregar foto" editLabel="Cambiar" editAriaLabel="Cambiar foto" chooseAnotherLabel="Elegir otra" removeLabel="Quitar" progressLabel="Subiendo foto" rejectedText="Ese archivo no es JPG o PNG, o pesa más de 5 MB." />
	</form>
</div>

<style>
	.row{ display:flex;flex-wrap:wrap;gap:24px}
	.w160{ width:160px}
</style>
