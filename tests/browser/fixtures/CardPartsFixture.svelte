<script lang="ts">
	import Card from '../../../components/Card/Card.svelte';

	let { theme = 'light', nothing = false }: { theme?: string; nothing?: boolean } = $props();
</script>

<!-- The parts of a card, measured one by one: its help, its content with a fixed height, the summary of before with content, and a content that has nothing to show -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;width:390px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px">
	<div id="text"><Card title="Taller de dibujo" detail="Sábados, 10:00" help="Se paga al llegar" /></div>
	<div id="fixed">
		<Card title="Taller de dibujo" detail="Sábados, 10:00" href="#taller" fixed><p>Quedan 4 lugares.</p></Card>
	</div>
	<div id="fixed-actions">
		<Card title="Taller de dibujo" fixed>
			<p>Quedan 4 lugares.</p>
			{#snippet actions()}<button type="button" class="t-btn t-btn--secondary">Apartar lugar</button>{/snippet}
		</Card>
	</div>
	<div id="mixed"><Card title="Taller de dibujo" summary="2 sesiones" totalLabel="Total" total="$180"><p>Quedan 4 lugares.</p></Card></div>
	<div id="empty"><Card title="Taller de dibujo" detail="Sábados, 10:00">{#if nothing}<p>Quedan 4 lugares.</p>{/if}</Card></div>
	<div id="bare"><Card title="Taller de dibujo" detail="Sábados, 10:00" /></div>
</div>
