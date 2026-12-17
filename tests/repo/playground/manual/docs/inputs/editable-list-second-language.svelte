<script lang="ts">
	import EditableList from '../../../../../../components/EditableList/EditableList.svelte';
	import SecondLanguageList from '../../../../../../components/SecondLanguageList/SecondLanguageList.svelte';

	let rows = $state([
		{ id: 'chico', name: 'Chico' },
		{ id: 'mediano', name: 'Mediano' },
		{ id: 'grande', name: 'Grande' }
	]);
	let values = $state<Record<string, string>>({ chico: 'Small' });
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
	<div class="t-field">
		<span class="t-label">En inglés</span>
		<SecondLanguageList source={rows} bind:values label="Nombre en inglés" name="tamano_en" help="Si falta uno, se ve en español." />
	</div>
</form>

<style>
	.w328{ width:328px}
</style>
