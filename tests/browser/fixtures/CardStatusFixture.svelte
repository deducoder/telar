<script lang="ts">
	import Badge from '../../../components/Badge/Badge.svelte';
	import Card from '../../../components/Card/Card.svelte';

	let { theme = 'light', long }: { theme?: string; long?: string } = $props();
	const STATE = 'Esperando la aprobación del área de permisos municipales';
	/** It fits its line, and the date does not fit beside it. */
	const WIDE = 'Esperando permisos del municipio';
	const dots = 'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z';
</script>

<!-- A card with its status in the line of detail, with the component and with the classes by hand -->
{#snippet filled(id: string, title: string, label: string, status?: 'done' | 'waiting')}
	<div {id}><article class="t-card t-card--act"><div class="t-card-head"><div><h4>{title}</h4><span>Hoy, 16:10</span></div>{#if status}<Badge {status} {label} />{:else}<span class="t-badge t-badge--warning">{label}</span>{/if}</div></article></div>
{/snippet}

{#snippet options()}<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Más opciones"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={dots} /></svg></button>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:12px">
	{#if long}
		<div id="comp"><Card title="Permiso de obra" detail="Vence el 30 de diciembre" {options}>{#snippet status()}<Badge status="waiting" label={STATE} plain />{/snippet}<p>Faltan dos documentos.</p></Card></div>
		<div id="fits"><Card title="Permiso de obra" detail="Vence el 30 de diciembre" {options}>{#snippet status()}<Badge status="waiting" label={WIDE} plain />{/snippet}</Card></div>
		<div id="dots"><Card title="Pedido 2KD4" detail="uno · dos · tres · cuatro · cinco · seis · siete · ocho · nueve · diez · once · doce · trece · catorce · quince · uno · dos · tres · cuatro · cinco · seis · siete · ocho · nueve · diez · once · doce · trece · catorce · quince · uno · dos · tres · cuatro · cinco · seis · siete · ocho · nueve · diez · once · doce · trece · catorce · quince · uno · dos · tres · cuatro · cinco · seis · siete · ocho · nueve · diez · once · doce · trece · catorce · quince" {options}>{#snippet status()}<Badge status="done" label="Listo" plain />{/snippet}</Card></div>
		<div id="hand"><article class="t-card"><div class="t-card-head"><div><h4>Permiso de obra</h4><span><Badge status="waiting" label={STATE} plain /><span class="t-card-sub-sep"></span><span>Vence el 30 de diciembre</span></span></div></div></article></div>
		<div id="word"><Card title="Pedido 2KD5" detail="Supercalifragilisticoespialidosoextraordinariamentelargo · 10:41" {options}>{#snippet status()}<Badge status="done" label="Listo" plain />{/snippet}</Card></div>
		<div id="legacy"><article class="t-card"><div class="t-card-head"><div><h4>Permiso de obra</h4><span><Badge status="waiting" label={STATE} plain /><span>· Vence el 30 de diciembre</span></span></div></div></article></div>
		{@render filled('right', 'Solicitud 1043', STATE)}
		{@render filled('righticon', 'Solicitud 1046', STATE, 'waiting')}
		{@render filled('righttitle', 'Permiso de construcción de la obra del centro', STATE)}
	{:else}
		<div id="comp"><Card title="Permiso de obra" detail="Vence el 30">{#snippet status()}<Badge status="running" label="En curso" plain />{/snippet}</Card></div>
		<div id="hand"><article class="t-card"><div class="t-card-head"><div><h4>Permiso de obra</h4><span><Badge status="running" label="En curso" plain /><span class="t-card-sub-sep"></span><span>Vence el 30</span></span></div></div></article></div>
		<div id="legacy"><article class="t-card"><div class="t-card-head"><div><h4>Permiso de obra</h4><span><Badge status="running" label="En curso" plain /><span>· Vence el 30</span></span></div></div></article></div>
		{@render filled('short', 'Solicitud 1044', 'Lista')}
		{@render filled('icon', 'Solicitud 1045', 'Lista', 'done')}
	{/if}
</div>
