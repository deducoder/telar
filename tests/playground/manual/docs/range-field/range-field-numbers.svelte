<script lang="ts">
	import RangeField from '../../../../../components/RangeField/RangeField.svelte';

	let people = $state<{ start: number | null; end: number | null }>({ start: 1000, end: 12500 });
	let price = $state<{ start: number | null; end: number | null }>({ start: 150, end: 900 });
	let discount = $state<{ start: number | null; end: number | null }>({ start: 10, end: 25 });
	const ends = { startLabel: 'Desde', endLabel: 'Hasta', separator: 'a', error: 'El final no puede ser menor que el inicio.' };
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<RangeField label="Habitantes" type="number" bind:start={people.start} bind:end={people.end} {...ends} />
	<RangeField label="Precio" type="money" bind:start={price.start} bind:end={price.end} {...ends} />
	<RangeField label="Descuento" help="De 0 a 100." type="percent" min={0} max={100} invalidText={() => 'Escribe un número del 0 al 100.'} bind:start={discount.start} bind:end={discount.end} {...ends} />
</div>
