<script lang="ts">
	import EditableList from '../../../../../../components/EditableList/EditableList.svelte';

	let rows = $state([
		{ id: 'chico', name: 'Chico', amount: '0' },
		{ id: 'mediano', name: 'Mediano', amount: '15' },
		{ id: 'grande', name: 'Grande', amount: '25' }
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
		max={6}
		announce={(row, position, total) => `${row.name}, posición ${position} de ${total}`}
	/>
</form>

<style>
	.w328{ width:328px}
</style>
