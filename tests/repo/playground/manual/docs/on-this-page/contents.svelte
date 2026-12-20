<script>
	import Contents from '../../../../../../components/Contents/Contents.svelte';

	const page = (title) => ({ title, href: `#ejemplo-${title.toLowerCase().replace(/\s+/g, '-')}` });
	const items = [
		page('Inicio'),
		{ title: 'Instalar', href: '#ejemplo-instalar', groups: [{ pages: ['Linux', 'Mac', 'Windows'].map(page) }] },
		{ title: 'Guías', groups: [{ label: 'Primeros pasos', pages: ['Crear una cuenta', 'Invitar a tu equipo con un nombre muy largo'].map(page) }, { label: 'Ajustes', pages: ['Idioma', 'Avisos', 'Privacidad'].map(page) }] },
		{ title: 'Referencia', groups: [{ pages: ['Términos', 'Preguntas frecuentes', 'Contacto'].map(page) }] }
	];
</script>

<div class="column">
	<Contents label="Documentación" {items} current="#ejemplo-idioma" openLabel={(section) => `Páginas de ${section}`} />
</div>

<style>
	.column {
		width: 272px;
		max-width: 100%;
		height: 360px;
		overflow-y: auto;
	}
</style>
