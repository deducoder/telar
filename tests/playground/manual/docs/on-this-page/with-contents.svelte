<script lang="ts">
	import Contents from '../../../../../components/Contents/Contents.svelte';
	import OnThisPage from '../../../../../components/OnThisPage/OnThisPage.svelte';

	const page = (title: string) => ({ title, href: `#ayuda-${title.toLowerCase()}` });
	const items = [page('Inicio'), { title: 'Cuenta', groups: [{ pages: ['Correo', 'Idioma', 'Avisos'].map(page) }] }];
	const sections = [
		{ id: 'ayuda-cambiar', title: 'Cambiarlo' },
		{ id: 'ayuda-problemas', title: 'Problemas' }
	];
</script>

<div style="display:flex;flex-wrap:wrap;gap:24px;align-items:start">
	<div style="flex:1 1 160px;max-width:272px">
		<Contents label="Ayuda" {items} current="#ayuda-idioma" />
	</div>
	<div style="flex:2 1 240px;height:280px;overflow-y:auto">
		<OnThisPage {sections} label="En esta página" closeLabel="Cerrar" pills address={false} />
		{#each sections as section (section.id)}
			<h4 id={section.id} style="margin:0;padding-top:8px;font:500 18px/26px var(--font-text)">{section.title}</h4>
			<p style="margin:8px 0 0;min-height:200px;font:400 15px/22px var(--font-text);color:var(--text-muted)">La lista lleva a otra página y las pastillas, a otra parte de esta.</p>
		{/each}
	</div>
</div>
