<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Card from '../../../../../components/Card/Card.svelte';
	import Meter from '../../../../../components/Meter/Meter.svelte';
</script>

<Card title="Plan actual" detail="Hasta el 2 de diciembre">
	<Meter label="Elementos" value={50} max={50} valueLabel="50 de 50 · lleno" />
	{#snippet actions()}<Button>Cambiar de plan</Button>{/snippet}
</Card>
