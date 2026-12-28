<script lang="ts">
	import Card from '../../../components/Card/Card.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const STATE = 'Esperando la aprobación del área de permisos municipales';
	const WORD = 'Supercalifragilisticoespialidosoextraordinariamentelargo';
</script>

{#snippet options()}<span class="t-badge t-badge--warning">{STATE}</span>{/snippet}
{#snippet hand(id: string, title: string, label: string, width?: number)}
	<div {id} style={width ? `width:${width}px` : undefined}><article class="t-card t-card--act"><div class="t-card-head"><div><h4>{title}</h4><span>Hoy, 16:10</span></div><span class="t-badge t-badge--warning">{label}</span></div></article></div>
{/snippet}

<!-- A status with fill given through Card, alone and over its content, and in cards narrower than a phone -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:12px">
	<div id="end"><Card title="Solicitud 1043" detail="Hoy, 16:10" {options} /></div>
	<div id="content"><Card title="Solicitud 1043" detail="Hoy, 16:10" {options}><p>Quedan 4 lugares.</p></Card></div>
	{@render hand('narrow', WORD, STATE, 160)}
	{@render hand('narrower', 'Solicitud 1043', STATE, 136)}
</div>
