<script lang="ts">
	import OnThisPage from '../../../../../components/OnThisPage/OnThisPage.svelte';

	const sections = [
		{ id: 'pastillas-destacados', title: 'Destacados' },
		{ id: 'pastillas-uno', title: 'Sección uno' },
		{ id: 'pastillas-dos', title: 'Sección dos' },
		{ id: 'pastillas-tres', title: 'Sección tres' },
		{ id: 'pastillas-cuatro', title: 'Sección cuatro' }
	];
</script>

<!-- The row is in the flow of the box that scrolls: it stays at the top of that box, as it does at the top of a page -->
<div class="panel">
	<OnThisPage {sections} label="En esta página" closeLabel="Cerrar" pills address={false} />
	{#each sections as section (section.id)}
		<h4 id={section.id}>{section.title}</h4>
		<p>El texto de esta sección. Al desplazar el recuadro, la pastilla de la sección que llega arriba se marca sola.</p>
	{/each}
</div>

<style>
	.panel {
		height: 360px;
		overflow-y: auto;
		padding: 0 16px;
		background: var(--surface);
	}
	h4 {
		margin: 0;
		padding-top: 8px;
		font: 500 18px/26px var(--font-text);
		scroll-margin-top: 56px;
	}
	p {
		margin: 8px 0 0;
		min-height: 200px;
		font: 400 15px/22px var(--font-text);
		color: var(--text-muted);
	}
</style>
