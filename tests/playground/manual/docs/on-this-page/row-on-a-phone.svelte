<script lang="ts">
	import AppBar from '../../../../../components/AppBar/AppBar.svelte';
	import OnThisPage from '../../../../../components/OnThisPage/OnThisPage.svelte';

	const sections = [
		{ id: 'fila-entrega', title: 'Cómo se entrega' },
		{ id: 'fila-pagos', title: 'Pagos' },
		{ id: 'fila-cambios', title: 'Cambios' }
	];
</script>

<div style="height:360px;overflow-y:auto;padding:0 16px">
	<AppBar title="Condiciones" />
	<div style="position:sticky;top:0;z-index:1;background:var(--surface)">
		<OnThisPage {sections} label="En esta página" closeLabel="Cerrar" compact address={false} />
	</div>
	{#each sections as section (section.id)}
		<h4 id={section.id} style="margin:0;padding-top:12px;font:500 18px/26px var(--font-text);scroll-margin-top:64px">{section.title}</h4>
		<p style="margin:8px 0 0;min-height:160px;font:400 15px/22px var(--font-text);color:var(--text-muted)">Toca la fila para ver la lista y saltar a otra sección.</p>
	{/each}
</div>
