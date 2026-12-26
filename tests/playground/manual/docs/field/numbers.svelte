<script lang="ts">
	import Field from '../../../../../components/Field/Field.svelte';

	let people = $state<number | null>(null);
	let price = $state<number | null>(1250);
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<Field
		label="Personas"
		type="number"
		min={1}
		max={12}
		help="De 1 a 12."
		invalidText={(why) => ({ format: 'Escribe un número, como 4.', decimals: 'Escribe un número entero.', min: 'Lo menos es 1.', max: 'Lo más es 12.' })[why]}
		bind:value={people}
	/>
	<Field
		label="Precio"
		type="money"
		min={0}
		invalidText={(why) => (why === 'decimals' ? 'Usa hasta 2 decimales.' : 'Escribe una cantidad, como 1,250.00.')}
		bind:value={price}
	/>
	<Field label="Transferencia" type="money" currency="USD" showCurrency invalidText={(why) => (why === 'decimals' ? 'Usa hasta 2 decimales.' : 'Escribe una cantidad, como 80.00.')} />
	<span class="t-help">Lo que recibe el producto: {people ?? 'nada'} y {price ?? 'nada'}</span>
</div>
