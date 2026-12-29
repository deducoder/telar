<script lang="ts">
	import Autocomplete from '../../../../../components/Autocomplete/Autocomplete.svelte';

	const cities = [
		{ value: 'comitan', label: 'Comitán' },
		{ value: 'merida', label: 'Mérida' },
		{ value: 'oaxaca', label: 'Oaxaca' },
		{ value: 'puebla', label: 'Puebla' },
		{ value: 'san-juan', label: 'San Juan Chamula' },
		{ value: 'san-luis', label: 'San Luis Potosí' },
		{ value: 'tijuana', label: 'Tijuana' }
	];
</script>

<Autocomplete
	label="Ciudad"
	options={cities}
	emptyLabel={(text) => `No hay ciudades con «${text}». Revisa cómo está escrita.`}
	countLabel={(count) => (count === 1 ? '1 ciudad' : `${count} ciudades`)}
	clearLabel="Quitar la ciudad"
	value="comitan"
/>
