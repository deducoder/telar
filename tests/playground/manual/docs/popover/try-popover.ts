import { written, type Attempt } from '../../attempt';

const settings = { inside: 'settings', label: 'Filtros', triggerClass: 't-btn t-btn--secondary' };

export const attempt: Attempt = {
	parts: ['inside', 'head', 'foot'],
	// Its button stays in the middle, with room for the box at both sides of it
	tall: 360,
	picks: [
		{ name: 'Adentro', prop: 'children', options: [['Ajustes', { inside: 'settings', label: 'Filtros' }], ['Texto', { inside: 'text', label: 'Más información' }], ['Campo', { inside: 'field', label: 'Cambiar nombre' }]] },
		{ name: 'Su botón', prop: 'triggerClass', options: [['Secundario', { triggerClass: 't-btn t-btn--secondary' }], ['Primario', { triggerClass: 't-btn t-btn--primary' }], ['De texto', { triggerClass: 't-btn t-btn--text' }]] },
		{ name: 'Lado', prop: 'side', options: [['Abajo', {}], ['Arriba', { side: 'top' }]] },
		{ name: 'Alineada', prop: 'align', options: [['Al final', {}], ['Al inicio', { align: 'start' }], ['Al centro', { align: 'center' }]] }
	],
	toggles: [
		{ name: 'Cabecera', prop: 'header', props: { head: true } },
		{ name: 'Pie', prop: 'footer', props: { foot: true } },
		{ name: 'Sigue al desplazar', prop: 'keepOnScroll', props: { keepOnScroll: true } },
		{ name: 'Sigue abierta', prop: 'beforeclose', props: { beforeclose: written('() => false', () => false) } }
	],
	states: {
		control: '[aria-haspopup="dialog"],.t-popover-wrap',
		forms: [
			{ name: 'Solo contenido', props: settings },
			{ name: 'Con cabecera y pie', props: { ...settings, head: true, foot: true } }
		],
		rows: [{ name: 'Cerrada' }, { name: 'Abierta', held: 'is-on is-active' }]
	}
};
