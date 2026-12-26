<script lang="ts">
	import Field from '../../../components/Field/Field.svelte';
	import RangeField from '../../../components/RangeField/RangeField.svelte';

	let amount = $state<number | null>(1250.5);
	let kept = $state<number | null>(98000);
	let start = $state<number | null>(1000);
	let end = $state<number | null>(2000);
</script>

<form class="telar" method="post">
	<Field label="Monto" type="money" name="amount" bind:value={amount} />
	<Field label="Meta" type="number" name="kept" bind:value={kept} />
	<Field label="Avance" type="percent" name="share" />
	<RangeField type="number" label="Rango" startLabel="Desde" endLabel="Hasta" separator="a" error="Revisa el rango." startName="from" endName="to" bind:start bind:end />
	<button type="submit">Enviar</button>
</form>
