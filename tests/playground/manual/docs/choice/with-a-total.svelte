<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Choice from '../../../../../components/Choice/Choice.svelte';

	const plans = [
		{ value: 'month', label: 'Mensual', detail: '$120 cada mes.', total: '$120' },
		{ value: 'year', label: 'Anual', detail: '$1,200 al año. Pagas dos meses menos.', total: '$1,200' }
	];
	let value = $state<string | null>('year');
</script>

<div style="display:flex;flex-direction:column;gap:24px">
	<Choice label="Plan" name="plan" options={plans} bind:value />
	<dl class="t-dl">
		<div><dt>Hoy pagas</dt><dd>{plans.find((one) => one.value === value)?.total}</dd></div>
	</dl>
	<Button block>Continuar</Button>
</div>
