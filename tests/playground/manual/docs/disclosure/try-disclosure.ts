import type { Attempt } from '../../attempt';

export const attempt: Attempt = {
	tall: 220,
	// What it holds is another thing: it is not one that changes into the other
	shape: 'Junto al título',
	picks: [
		{ name: 'Junto al título', prop: 'count, summary', options: [['Cuántas hay', { count: 2 }], ['Lo elegido', { summary: 'Correo' }]] },
		{ name: 'Título', prop: 'title', options: [['Corto', {}], ['Largo', { $long: true }]] }
	],
	toggles: [
		{ name: 'Abierta', prop: 'open', props: { open: true } },
		{ name: 'Recuerda cómo quedó', prop: 'id', props: { id: 'terminadas' }, says: () => 'Mientras sigas en la pantalla' }
	],
	make: ({ $long, ...props }) => ({ title: props.summary ? ($long ? 'Avisos de las solicitudes' : 'Avisos') : $long ? 'Terminadas hoy en todas las sucursales' : 'Terminadas hoy', ...props }),
	states: {
		control: '.t-disc',
		forms: [
			{ name: 'Con cuántas hay', props: { title: 'Terminadas hoy', count: 2 } },
			{ name: 'Con lo elegido', props: { title: 'Avisos', summary: 'Correo' } }
		],
		rows: [{ name: 'Reposo' }, { name: 'Señalado', held: 'is-hover' }, { name: 'Presionado', held: 'is-active' }, { name: 'Foco', held: 'is-focus' }, { name: 'Abierta', props: { open: true } }]
	}
};
