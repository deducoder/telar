<script lang="ts">
	import Badge from '../../../components/Badge/Badge.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	/** A status and what follows it, short enough to share their line with the options, each one with less room beside it. */
	const cases = [
		{ id: 'attention', status: 'Requiere atención', detail: '10:41' },
		{ id: 'answer', status: 'Esperando respuesta hoy', detail: '10:41' },
		{ id: 'words', status: 'En curso', detail: 'Vence el 30 de diciembre' },
		{ id: 'word', status: 'En curso', detail: 'Supercalifragilisticoespialidosoextraordinariamentelargo' }
	];
	const dots = 'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z';
</script>

<!-- Cards written by hand as before t-card-sub-sep, with the dot in the text, and their options -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:12px">
	{#each cases as one (one.id)}
		<div id={one.id}><article class="t-card"><div class="t-card-head"><div><h4>Permiso de obra</h4><span><Badge status="waiting" label={one.status} plain /><span>· {one.detail}</span></span></div><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Más opciones"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={dots} /></svg></button></div></article></div>
	{/each}
</div>
