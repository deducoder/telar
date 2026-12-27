<script lang="ts">
	import Card from '../../../components/Card/Card.svelte';

	let { theme = 'light', card = '280', no = 'Rechazar', yes = 'Aceptar' }: { theme?: string; card?: string; no?: string; yes?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="width:{card}px;background:var(--surface)">
	<Card title="Solicitud 7F3K" detail="10:41">
		<p>2 × Uno, 1 × Dos</p>
		<div class="t-total"><div><span>Total</span></div><span>$145.00</span></div>
		{#snippet actions()}<button class="t-btn t-btn--secondary">{no}</button><button class="t-btn t-btn--primary">{yes}</button>{/snippet}
	</Card>
</div>
