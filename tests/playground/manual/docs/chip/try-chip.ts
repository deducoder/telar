import type { Attempt, Chosen } from '../../attempt';

const removed = ({ pick }: Chosen) => pick['Para qué'] === 'Se quita' && 'Solo en un filtro';

export const attempt: Attempt = {
	tall: 40,
	shape: 'Para qué',
	picks: [
		{ name: 'Para qué', prop: 'onremove, removeLabel', options: [['Filtra', {}], ['Se quita', { kind: 'remove' }]] },
		{ name: 'Al inicio', prop: 'start, label', options: [['Nada', { label: 'Diseño' }], ['Un símbolo', { label: 'Centro', begins: 'symbol' }], ['Un Avatar', { label: 'Ana Ruiz', begins: 'avatar' }]] },
		{ name: 'Tamaño', prop: 'size', options: [['Normal, 40', {}], ['Chico, 32', { size: 'small' }]] }
	],
	toggles: [
		{ name: 'Encendido', prop: 'pressed', props: { pressed: true }, off: removed },
		{ name: 'Con cuántos hay', prop: 'count', props: { count: 12 }, off: removed },
		{ name: 'Desactivado', prop: 'disabled', props: { disabled: true } }
	],
	states: {
		control: 'button',
		small: true,
		forms: [
			{ name: 'Apagado', props: { label: 'Té' } },
			{ name: 'Encendido', props: { label: 'Té', pressed: true } },
			{ name: 'Se quita', props: { label: 'Té', kind: 'remove' } }
		],
		rows: [
			{ name: 'Reposo' },
			{ name: 'Señalado', held: 'is-hover' },
			{ name: 'Presionado', held: 'is-active' },
			{ name: 'Foco', held: 'is-focus' },
			{ name: 'Desactivado', props: { disabled: true } }
		]
	}
};
