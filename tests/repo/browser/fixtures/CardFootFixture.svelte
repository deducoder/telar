<script lang="ts">
	import Card from '../../../../components/Card/Card.svelte';

	let { theme = 'light', card = '280', no = 'Rechazar', yes = 'Aceptar' }: { theme?: string; card?: string; no?: string; yes?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="width:{card}px;background:var(--surface)">
	<Card title="Solicitud 7F3K" time="10:41" summary="2 × Uno, 1 × Dos" totalLabel="Total" total="$145.00">
		{#snippet actions()}<button class="t-btn t-btn--secondary">{no}</button><button class="t-btn t-btn--primary">{yes}</button>{/snippet}
	</Card>
</div>
