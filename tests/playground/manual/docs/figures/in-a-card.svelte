<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Card from '../../../../../components/Card/Card.svelte';
	import Figures from '../../../../../components/Figures/Figures.svelte';
</script>

<Card title="Cantidades del mes" detail="Del 1 al 30">
	<Figures
		items={[
			{ label: 'Efectivo', value: '$128,450.00' },
			{ label: 'Tarjeta', value: '$96,320.50' },
			{ label: 'Por cobrar', value: '$4,800.00' }
		]}
	/>
	{#snippet actions()}<Button variant="secondary">Ver el detalle</Button>{/snippet}
</Card>
