<script lang="ts" module>
	export const piece = {
		title: 'Contents',
		board: '10 Docs',
		states: ['Default', 'Section with a page'],
		checks: {
			Default: 'nav.t-contents > [role="group"] > button.t-contents-head[aria-expanded="true"] + .t-contents-level a[aria-current="page"]',
			'Section with a page': 'nav.t-contents > div.t-contents-head > a + button.t-contents-fold[aria-expanded="true"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Contents from '../../../components/Contents/Contents.svelte';

	const page = (title: string) => ({ title, href: `#piece-contents-${title.toLowerCase().replace(/\s+/g, '-')}` });
	const items = [
		page('Inicio'),
		{ title: 'Guías', groups: [{ label: 'Primeros pasos', pages: ['Crear una cuenta', 'Invitar'].map(page) }, { label: 'Ajustes', pages: ['Idioma', 'Avisos'].map(page) }] },
		{ title: 'Referencia', groups: [{ pages: ['Términos', 'Contacto'].map(page) }] }
	];
	const withPage = [page('Inicio'), { title: 'Instalar', href: '#piece-contents-instalar', groups: [{ pages: ['Linux', 'Mac'].map(page) }] }];
</script>

<State name="Default">
	<div style="width:272px"><Contents label="Documentación" {items} current="#piece-contents-idioma" /></div>
</State>
<State name="Section with a page">
	<div style="width:272px"><Contents label="Documentación" items={withPage} current="#piece-contents-instalar" openLabel={(section) => `Páginas de ${section}`} /></div>
</State>
