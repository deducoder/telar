<script lang="ts">
	import Badge from '../../../../components/Badge/Badge.svelte';
	import Card from '../../../../components/Card/Card.svelte';
	import type { Status } from '../../../../components/shared/status';

	let { theme = 'light' }: { theme?: string } = $props();
	const STATUSES = ['done', 'running', 'waiting', 'scheduled', 'paused', 'failed', 'attention', 'disabled'] as const satisfies readonly Status[];
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px;display:flex;flex-direction:column;gap:12px">
	<div id="on-surface" style="display:flex;flex-wrap:wrap;gap:8px">
		{#each STATUSES as status (status)}<Badge {status} label={status} plain />{/each}
	</div>
	<div id="on-alt" style="display:flex;flex-wrap:wrap;gap:8px;padding:8px;background:var(--surface-alt)">
		{#each STATUSES as status (status)}<Badge {status} label={status} plain />{/each}
	</div>
	<div id="full"><Badge status="attention" label="Requiere atención" /></div>
	<div id="in-card" style="width:328px">
		<Card title="Un pedido con un título bastante largo que ocupa el ancho" time="10:41" summary="2 × Uno" totalLabel="Total" total="$145.00">
			{#snippet status()}<Badge status="running" label="En curso" plain />{/snippet}
			{#snippet actions()}<button class="t-btn t-btn--primary">Aceptar</button>{/snippet}
		</Card>
	</div>
	<div class="t-row" id="row" style="width:328px"><span><b>Pedido 7F3K</b><small><Badge status="paused" label="En pausa" plain /><span>· 10:41</span></small></span></div>
	<div class="t-line" id="line" style="width:328px"><span><b>Pedido 7F3J</b><small><Badge status="failed" label="Falló" plain /></small></span></div>
</div>
