<script lang="ts">
	import RangeField from '../../../components/RangeField/RangeField.svelte';
	import Stepper from '../../../components/Stepper/Stepper.svelte';

	const texts = { decreaseLabel: 'Menos', increaseLabel: 'Más' };
	let people = $state(2);
	let plain = $state(3);
	let start = $state(2);
	let end = $state(8);
</script>

<form class="telar" method="post">
	<Stepper {...texts} variant="field" label="Personas" name="people" max={10} bind:value={people} />
	<Stepper {...texts} name="plain" bind:value={plain} />
	<RangeField {...texts} type="quantity" label="Grupo" startLabel="Desde" endLabel="Hasta" separator="a" error="Revisa el grupo." startName="from" endName="to" max={20} bind:start bind:end />
	<button type="submit">Enviar</button>
</form>
