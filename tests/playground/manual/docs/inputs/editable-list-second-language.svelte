<script lang="ts">
	import EditableList from '../../../../../components/EditableList/EditableList.svelte';
	import Field from '../../../../../components/Field/Field.svelte';

	let rows = $state([
		{ id: 'chico', name: 'Chico' },
		{ id: 'mediano', name: 'Mediano' },
		{ id: 'grande', name: 'Grande' }
	]);
	let values = $state<Record<string, string | null>>({ chico: 'Small' });
</script>

<form class="t-section w328" onsubmit={(event) => event.preventDefault()}>
	<div class="t-field">
		<span class="t-label">Tamaños</span>
		<EditableList
			bind:rows
			nameLabel="Nombre"
			moveLabel="Mover"
			removeLabel="Quitar"
			addLabel="Agregar"
			addName="Agregar tamaño"
			help="Hasta 6."
			max={6}
			announce={(row, position, total) => `${row.name}, posición ${position} de ${total}`}
		/>
	</div>
	{#each rows as row, at (row.id)}
		<Field label={`${row.name || `Tamaño ${at + 1}`} en inglés`} placeholder={row.name} name="tamano_en" bind:value={() => values[row.id], (next) => (values[row.id] = next)} />
	{/each}
</form>

<style>
	.w328{ width:328px}
</style>
