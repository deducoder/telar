<script lang="ts">
	import Card from '../../../../components/Card.svelte';

	let { theme = 'light', card = '280' }: { theme?: string; card?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="width:{card}px;background:var(--surface)">
	<Card title="Solicitud 7F3K" time="10:41" summary="2 × Uno, 1 × Dos" totalLabel="Total" total="$145.00">
		{#snippet actions()}<button class="t-btn t-btn--secondary">Rechazar</button><button class="t-btn t-btn--primary">Aceptar</button>{/snippet}
	</Card>
</div>
