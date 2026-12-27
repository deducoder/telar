<script lang="ts">
	import Card from '../../../components/Card/Card.svelte';

	let { theme = 'light', nothing = false }: { theme?: string; nothing?: boolean } = $props();
</script>

<!-- The parts of a card, measured one by one: its help, its content, a card that opens its detail, one with its actions, one with its content in blocks and a total, and a content that has nothing to show -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;width:390px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px">
	<div id="text"><Card title="Taller de dibujo" detail="Sábados, 10:00" help="Se paga al llegar" /></div>
	<div id="open">
		<Card title="Taller de dibujo" detail="Sábados, 10:00" href="#taller"><p>Quedan 4 lugares.</p></Card>
	</div>
	<div id="actions">
		<Card title="Taller de dibujo">
			<p>Quedan 4 lugares.</p>
			{#snippet actions()}<button type="button" class="t-btn t-btn--secondary">Apartar lugar</button>{/snippet}
		</Card>
	</div>
	<div id="mixed"><Card title="Taller de dibujo" help="Se paga al llegar"><p>Quedan 4 lugares.</p><div class="t-total"><div><span>Total</span></div><span>$180</span></div></Card></div>
	<div id="empty"><Card title="Taller de dibujo" detail="Sábados, 10:00">{#if nothing}<p>Quedan 4 lugares.</p>{/if}</Card></div>
	<div id="bare"><Card title="Taller de dibujo" detail="Sábados, 10:00" /></div>
</div>
