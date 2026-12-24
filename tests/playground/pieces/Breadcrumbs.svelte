<script lang="ts" module>
	export const piece = {
		title: 'Breadcrumbs',
		board: 'Breadcrumbs',
		states: [
			'One level',
			'Two levels',
			'Four levels',
			'Seven levels',
			'Long name',
			'Level hover',
			'Level pressed',
			'Level focus'
		],
		checks: {
			'One level': '.t-crumbs li:only-child > [aria-current="page"]',
			'Two levels': '.t-crumbs li:first-child:nth-last-child(2) > a + .t-crumbs-sep',
			'Four levels': '.t-crumbs li:first-child:nth-last-child(4) > a',
			'Seven levels': '.t-crumbs li:first-child:nth-last-child(4) > a',
			'Long name': '.t-crumbs li:last-child > [aria-current="page"]',
			'Level hover': '.t-crumbs a.is-hover',
			'Level pressed': '.t-crumbs a.is-active',
			'Level focus': '.t-crumbs a.is-focus'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Breadcrumbs from '../../../components/Breadcrumbs/Breadcrumbs.svelte';

	const levels = ['Inicio', 'Proyectos', '2026', 'Jalisco', 'Contratos', 'Mural del centro', 'Pagos'].map((label, i) => ({ label, href: `#nivel-${i + 1}` }));
	const long = [...levels.slice(1, 4), { label: 'Restauración del mural de la fachada norte del mercado, segunda etapa: andamios, limpieza y color', href: '#mural' }];
</script>

<State name="One level"><Breadcrumbs items={levels.slice(0, 1)} label="Dónde estás" /></State>
<State name="Two levels"><Breadcrumbs items={levels.slice(0, 2)} label="Dónde estás" /></State>
<State name="Four levels"><Breadcrumbs items={levels.slice(0, 4)} label="Dónde estás" /></State>
<State name="Seven levels"><Breadcrumbs items={levels} label="Dónde estás" /></State>
<State name="Long name"><Breadcrumbs items={long} label="Dónde estás" /></State>
<State name="Level hover"><nav class="t-crumbs" aria-label="Dónde estás"><ol><li><a class="is-hover" href="#nivel-1">Inicio</a><span class="t-crumbs-sep" aria-hidden="true">/</span></li><li data-label="Proyectos"><span aria-current="page"><span>Proyectos</span></span></li></ol></nav></State>
<State name="Level pressed"><nav class="t-crumbs" aria-label="Dónde estás"><ol><li><a class="is-active" href="#nivel-1">Inicio</a><span class="t-crumbs-sep" aria-hidden="true">/</span></li><li data-label="Proyectos"><span aria-current="page"><span>Proyectos</span></span></li></ol></nav></State>
<State name="Level focus"><nav class="t-crumbs" aria-label="Dónde estás"><ol><li><a class="is-focus" href="#nivel-1">Inicio</a><span class="t-crumbs-sep" aria-hidden="true">/</span></li><li data-label="Proyectos"><span aria-current="page"><span>Proyectos</span></span></li></ol></nav></State>
