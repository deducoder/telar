import type { Attempt } from '../../attempt';

export const attempt: Attempt = {
	tall: 136,
	shape: 'Para qué',
	picks: [{ name: 'Para qué', prop: 'children, label', options: [['Se quitan', { kind: 'remove', label: 'Etiquetas' }], ['Filtran', { kind: 'filter', label: 'Filtrar' }]] }],
	toggles: [{ name: 'En una línea', prop: 'scroll', props: { scroll: true } }]
};
