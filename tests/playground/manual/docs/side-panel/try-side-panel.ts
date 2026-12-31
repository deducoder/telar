import type { Attempt } from '../../attempt';

export const attempt: Attempt = {
	parts: ['zones', 'long'],
	wide: true,
	picks: [
		{ name: 'Zonas', prop: 'header, footer', options: [['Las tres', {}], ['Sin pie', { zones: 'head' }], ['Sin cabecera', { zones: 'foot' }]] },
		{ name: 'Ancho', prop: 'width', options: [['El de Telar', {}], ['Mediano, 320', { width: 320 }], ['Angosto, 280', { width: 280 }]] }
	],
	toggles: [
		{ name: 'Contenido largo', prop: 'children', props: { long: true } }
	],
	states: {
		control: '.t-sidepanel',
		forms: [{ name: 'Con cabecera y pie', props: { label: 'Detalle de Silla' } }],
		rows: [{ name: 'Abierto' }, { name: 'Contenido largo', props: { long: true } }]
	},
	make: (props) => ({ label: 'Detalle de Silla', ...props })
};
