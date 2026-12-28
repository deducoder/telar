<script lang="ts">
	import Card from '../../../components/Card/Card.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const LONG = 'Esperando la aprobación del área de permisos municipales';
</script>

{#snippet hand(id: string, title: string, label: string)}
	<div {id}><article class="t-card t-card--act"><div class="t-card-head"><div><h4>{title}</h4><span>Hoy, 16:10</span></div><span class="t-badge t-badge--warning">{label}</span></div></article></div>
{/snippet}
{#snippet card(id: string, title: string, label: string)}
	{#snippet options()}<span class="t-badge t-badge--warning">{label}</span>{/snippet}
	<div {id}><Card {title} detail="Hoy, 16:10" {options} /></div>
{/snippet}

<!-- A status with fill of a few words beside its title, by hand and through Card, and a long one beside a title with a very long word -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:12px">
	{@render hand('one', 'Solicitud 1043', 'Requiere atención')}
	{@render hand('two', 'Revisión de la cocina', 'Requiere atención')}
	{@render card('one-card', 'Solicitud 1043', 'Requiere atención')}
	{@render card('two-card', 'Revisión de la cocina', 'Requiere atención')}
	{@render hand('long-word', 'Supercalifragilisticoespialidosoextraordinariamentelargo', LONG)}
</div>
