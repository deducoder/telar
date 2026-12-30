import type { Attempt } from '../../attempt';

export const attempt: Attempt = {
	tall: 220,
	picks: [
		{ name: 'Cuántas', prop: 'tabs', options: [['Tres', { labels: ['Resumen', 'Archivos', 'Notas'] }], ['Dos', { labels: ['Resumen', 'Notas'] }], ['Seis', { labels: ['Resumen', 'Archivos', 'Notas', 'Pagos', 'Visitas', 'Historial'] }]] },
		{ name: 'Abierta', prop: 'current', options: [['La primera', {}], ['La segunda', { current: 1 }]] }
	],
	toggles: [],
	states: {
		control: '[role="tab"]',
		forms: [{ name: 'Dos pestañas', props: { labels: ['Fotos', 'Pagos'] } }],
		rows: [{ name: 'Reposo' }, { name: 'Señalado', held: 'is-hover' }, { name: 'Presionado', held: 'is-active' }, { name: 'Foco', held: 'is-focus' }]
	}
};
