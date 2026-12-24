<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Meter from '../../../../../components/Meter/Meter.svelte';

	const max = 50;
	let value = $state(40);
</script>

<div style="display:flex;flex-direction:column;gap:24px">
	<Meter label="Elementos" {value} {max} valueLabel={value === max ? `${value} de ${max} · lleno` : `${value} de ${max}`} />
	<div style="display:flex;flex-wrap:wrap;gap:8px">
		<Button small variant="tonal" disabled={value === max} onclick={() => (value += 5)}>Agregar 5</Button>
		<Button small variant="secondary" disabled={value === 0} onclick={() => (value -= 5)}>Quitar 5</Button>
	</div>
</div>
