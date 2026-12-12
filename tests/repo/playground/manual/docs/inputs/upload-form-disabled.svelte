<script lang="ts">
	import Upload from '../../../../../../components/Upload/Upload.svelte';
</script>

<form class="w328" onsubmit={(event) => event.preventDefault()}>
	<Upload name="foto" label="Foto del platillo" image="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E" disabled disabledReason="Se cambia cuando el platillo vuelva a la carta." accept="image/jpeg,image/png" maxBytes={5_000_000} hint="JPG o PNG, hasta 5 MB." emptyLabel="Agregar foto" editLabel="Cambiar" editAriaLabel="Cambiar foto" chooseAnotherLabel="Elegir otra" removeLabel="Quitar" progressLabel="Subiendo foto" rejectedText="Ese archivo no es JPG o PNG, o pesa más de 5 MB." />
</form>

<style>
	.w328{ width:328px}
</style>
