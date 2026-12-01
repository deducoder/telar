<script lang="ts" module>
	export const piece = {
		title: 'Link selector',
		board: '06 Navigation',
		states: ['First marked', 'Last marked', 'Labels that do not fit', 'No page marked'],
		checks: {
			'First marked': '.t-seg-scroll > .t-seg > .t-seg-ind + a[aria-current="page"][href="#resumen"]',
			'Last marked': '.t-seg-scroll > .t-seg > a[aria-current="page"][href="#ajustes"]',
			'Labels that do not fit': '.t-seg-scroll > .t-seg > a[aria-current="page"][href="#historial"]',
			'No page marked': '.t-seg-scroll > .t-seg:not(:has(.t-seg-ind, [aria-current]))'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import LinkSelector from '../../../../components/LinkSelector/LinkSelector.svelte';

	const pages = [
		{ href: '#resumen', label: 'Resumen' },
		{ href: '#actividad', label: 'Actividad' },
		{ href: '#ajustes', label: 'Ajustes' }
	];
	// So many sections with such long labels that they do not fit side by side at any width of the page, not even a wide screen
	const long = [
		{ href: '#general', label: 'Resumen general de la cuenta' },
		{ href: '#reciente', label: 'Actividad reciente del equipo' },
		{ href: '#pagos', label: 'Pagos y facturación mensual' },
		{ href: '#permisos', label: 'Permisos de los integrantes' },
		{ href: '#avisos', label: 'Avisos por correo electrónico' },
		{ href: '#integraciones', label: 'Integraciones con otros servicios' },
		{ href: '#avanzada', label: 'Configuración avanzada de la cuenta' },
		{ href: '#historial', label: 'Historial completo de cambios' }
	];
</script>

<State name="First marked"><LinkSelector label="Secciones" links={pages} current={0} /></State>
<State name="Last marked"><LinkSelector label="Secciones" links={pages} current={2} /></State>
<State name="Labels that do not fit"><LinkSelector label="Secciones" links={long} current={7} /></State>
<State name="No page marked"><LinkSelector label="Secciones" links={pages} /></State>
