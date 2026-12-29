<script lang="ts">
	import Slider from '../../../../../components/Slider/Slider.svelte';

	const items = [
		{ title: 'Elemento uno', price: 250 },
		{ title: 'Elemento dos', price: 600 },
		{ title: 'Elemento tres', price: 1100 },
		{ title: 'Elemento cuatro', price: 1800 }
	];
	let start = $state(400);
	let end = $state(1200);
	const seen = $derived(items.filter((one) => one.price >= start && one.price <= end));
</script>

<div class="t-stack">
	<Slider range label="Precio" max={2000} step={50} minGap={100} type="money" decimals={0} startLabel="Desde" endLabel="Hasta" bind:start bind:end />
	{#each seen as item (item.title)}
		<div class="t-row"><span>{item.title}<small>${item.price.toLocaleString('es-MX')}</small></span></div>
	{:else}
		<p class="t-help">No hay nada entre esos precios.</p>
	{/each}
</div>
