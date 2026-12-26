<script lang="ts">
	import Badge from '../../../components/Badge/Badge.svelte';
	import Card from '../../../components/Card/Card.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const STATE = 'Esperando la aprobación del área de permisos municipales';
	const WORD = 'Supercalifragilisticoespialidosoextraordinariamentelargo';
</script>

{#snippet end()}<span class="t-badge t-badge--warning">{STATE}</span>{/snippet}
{#snippet hand(id: string, title: string, label: string, width?: number)}
	<div {id} style={width ? `width:${width}px` : undefined}><article class="t-card t-card--act"><div class="t-card-head"><div><h4>{title}</h4><span>Hoy, 16:10</span></div><span class="t-badge t-badge--warning">{label}</span></div></article></div>
{/snippet}

<!-- A status with fill given through Card and in a fixed card, in cards narrower than a phone, and an overview card written by hand, which keeps how it was -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:12px">
	<div id="end"><Card title="Solicitud 1043" detail="Hoy, 16:10" {end} /></div>
	<div id="fixed"><Card title="Solicitud 1043" detail="Hoy, 16:10" {end} fixed><p>Quedan 4 lugares.</p></Card></div>
	{@render hand('narrow', WORD, STATE, 160)}
	{@render hand('narrower', 'Solicitud 1043', STATE, 136)}
	<div id="overview"><article class="t-card t-card--act t-card--overview"><div class="t-card-head"><div><h4>{WORD}</h4><span><Badge status="waiting" label={STATE} plain /><span>· Revisión semanal</span></span></div></div></article></div>
	<div id="overview-fill"><article class="t-card t-card--act t-card--overview"><div class="t-card-head"><div><h4>Proyecto uno</h4><span>Hoy, 16:10</span></div><Badge status="waiting" label={STATE} /></div></article></div>
</div>
