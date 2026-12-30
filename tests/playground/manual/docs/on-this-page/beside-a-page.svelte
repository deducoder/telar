<script lang="ts">
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
	import OnThisPage from '../../../../../components/OnThisPage/OnThisPage.svelte';

	const sections = [
		{ id: 'riel-resumen', title: 'Resumen' },
		{ id: 'riel-archivos', title: 'Archivos' },
		{ id: 'riel-notas', title: 'Notas' }
	];
</script>

<div style="height:320px;overflow-y:auto">
	<div style="display:grid;grid-template-columns:minmax(0,1fr) 120px;gap:16px;align-items:start">
		<div>
			{#each sections as section (section.id)}
				<h4 id={section.id} style="margin:0;padding-top:8px;font:500 18px/26px var(--font-text)">{section.title}</h4>
				<div style="min-height:200px;padding-top:8px">
					<List label={section.title}>
						<ListItem label="Mural del centro" detail="Actualizado hoy" />
						<ListItem label="Taller de barro" detail="Actualizado ayer" />
					</List>
				</div>
			{/each}
		</div>
		<div style="position:sticky;top:8px">
			<OnThisPage {sections} label="En esta página" closeLabel="Cerrar" address={false} />
		</div>
	</div>
</div>
