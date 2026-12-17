<script lang="ts">
	import EditableList from '../../../../../../components/EditableList/EditableList.svelte';

	let rows = $state([
		{ id: 'chico', name: 'Chico', amount: '0' },
		{ id: 'mediano', name: 'Mediano', amount: 'quince', error: { field: 'amount' as const, text: 'el precio no es un número' } }
	]);
</script>

<form class="t-field w328" onsubmit={(event) => event.preventDefault()}>
	<span class="t-label">Tamaños</span>
	<EditableList
		bind:rows
		headers
		names={{ amount: 'precio', name: 'tamano' }}
		nameLabel="Nombre"
		amountLabel="Precio extra"
		prefix="+$"
		moveLabel="Mover"
		removeLabel="Quitar"
		addLabel="Agregar"
		addName="Agregar tamaño"
		help="El primero se elige solo. Hasta 6."
		errorLine={(position, text) => `Fila ${position}: ${text}`}
		announce={(row, position, total) => `${row.name}, posición ${position} de ${total}`}
	/>
</form>

<style>
	.w328{ width:328px}
</style>
