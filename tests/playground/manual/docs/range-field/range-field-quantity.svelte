<script lang="ts">
	import RangeField from '../../../../../components/RangeField/RangeField.svelte';

	let people = $state({ start: 2, end: 8 });
</script>

<RangeField
	label="Personas por grupo"
	help="De 1 a 20."
	type="quantity"
	min={1}
	max={20}
	bind:start={people.start}
	bind:end={people.end}
	startLabel="Mínimo"
	endLabel="Máximo"
	separator="a"
	decreaseLabel="Menos"
	increaseLabel="Más"
	error="El mínimo no puede pasar del máximo."
	invalidText={() => 'Escribe un número del 1 al 20.'}
/>
