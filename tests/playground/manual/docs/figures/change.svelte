<script lang="ts">
	import Figures from '../../../../../components/Figures/Figures.svelte';
</script>

<Figures
	label="Registros de hoy"
	items={[
		{ label: 'Registros', value: '86', change: '12 más que ayer' },
		{ label: 'Bajas', value: '3', change: '2 menos que ayer' }
	]}
/>
