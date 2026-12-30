<script lang="ts">
	import Badge from '../../../../../components/Badge/Badge.svelte';
	import Card from '../../../../../components/Card/Card.svelte';
</script>

<Card title="Solicitud 9MZ1" detail="09:12 · hace 1 h">
	{#snippet status()}<Badge status="done" label="Completada" plain />{/snippet}
	<div class="t-total"><div><span>Total</span></div><span>$78</span></div>
</Card>
