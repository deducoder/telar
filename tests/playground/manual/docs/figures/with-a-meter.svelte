<script lang="ts">
	import Figures from '../../../../../components/Figures/Figures.svelte';
	import Meter from '../../../../../components/Meter/Meter.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:24px">
	<Figures
		label="Uso de este mes"
		items={[
			{ label: 'Visitas', value: '1,204' },
			{ label: 'Registros', value: '86' }
		]}
	/>
	<Meter label="Elementos" value={32} max={50} valueLabel="32 de 50" />
</div>
