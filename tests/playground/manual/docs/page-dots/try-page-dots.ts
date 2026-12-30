import type { Attempt } from '../../attempt';

export const attempt: Attempt = {
	wide: true,
	tall: 130,
	picks: [{ name: 'Cuántas tarjetas', prop: 'count', options: [['Tres', { count: 3 }], ['Cinco', { count: 5 }], ['Dos', { count: 2 }], ['Una', { count: 1 }]] }],
	toggles: [],
	states: {
		control: '.t-dots',
		forms: [{ name: 'Fila', props: {} }],
		rows: [
			{ name: 'Con tres', props: { count: 3 } },
			{ name: 'Con una', props: { count: 1 } }
		]
	}
};
