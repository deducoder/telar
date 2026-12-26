<script>
	import Breadcrumbs from '../../../../../components/Breadcrumbs/Breadcrumbs.svelte';

	const items = [
		{ label: 'Proyectos', href: '#proyectos' },
		{ label: 'Jalisco', href: '#jalisco' },
		{ label: 'Contratos', href: '#contratos' },
		{ label: 'Restauración del mural de la fachada norte del mercado, segunda etapa: andamios, limpieza y color', href: '#mural' }
	];
</script>

<Breadcrumbs {items} label="Dónde estás" />
