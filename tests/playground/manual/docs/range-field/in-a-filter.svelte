<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import RangeField from '../../../../../components/RangeField/RangeField.svelte';
	import Select from '../../../../../components/Select/Select.svelte';

	let order = $state<string | null>('newest');
	let price = $state<{ start: number | null; end: number | null }>({ start: 150, end: 900 });

	function clear() {
		order = 'newest';
		price = { start: null, end: null };
	}
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<Select
		label="Orden"
		options={[
			{ value: 'newest', label: 'Más recientes' },
			{ value: 'price', label: 'Menor precio' }
		]}
		bind:value={order}
	/>
	<RangeField label="Precio" type="money" bind:start={price.start} bind:end={price.end} startLabel="Desde" endLabel="Hasta" separator="a" error="El final no puede ser menor que el inicio." />
	<div class="t-decide">
		<Button variant="secondary" onclick={clear}>Limpiar</Button>
		<Button>Ver resultados</Button>
	</div>
</div>
