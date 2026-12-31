<script lang="ts">
	import Breadcrumbs from '../../../../../components/Breadcrumbs/Breadcrumbs.svelte';

	const items = [
		{ label: 'Proyectos', href: '#proyectos' },
		{ label: 'Jalisco', href: '#jalisco' },
		{ label: 'Contratos', href: '#contratos' },
		{ label: 'Restauración del mural de la fachada norte del mercado, segunda etapa: andamios, limpieza y color', href: '#mural' }
	];
</script>

<div style="display:flex;flex-direction:column;gap:4px">
	<Breadcrumbs {items} label="Dónde estás" />
	<h3 style="margin:0;font:400 28px/36px var(--font-title)">{items[3].label}</h3>
</div>
