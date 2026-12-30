import type { Attempt } from '../../attempt';

const all = [
	{ label: 'Visitas', value: '1,204', long: '$1,250,000.00', change: '35 más que ayer' },
	{ label: 'Registros', value: '86', long: '$96,320.50', change: '12 más que ayer' },
	{ label: 'Activos', value: '52', long: '$128,450.00', change: 'Igual que ayer' },
	{ label: 'Bajas', value: '3', long: '$4,800.00', change: '2 menos que ayer' }
];
const two = all.slice(0, 2).map(({ label, value }) => ({ label, value }));

export const attempt: Attempt = {
	wide: true,
	tall: 160,
	picks: [{ name: 'Cuántas cifras', prop: 'items', options: [['Tres', { count: 3 }], ['Cuatro', { count: 4 }], ['Dos', { count: 2 }], ['Una', { count: 1 }]] }],
	toggles: [
		{ name: 'Valores largos', prop: 'items', props: { long: true } },
		{ name: 'Con cambio', prop: 'items', props: { changed: true } },
		{ name: 'Con nombre para el lector', prop: 'label', props: { label: 'Cifras de hoy' }, on: true }
	],
	make: ({ count, long, changed, ...props }) => ({ ...props, items: all.slice(0, count).map((one) => ({ label: one.label, value: long ? one.long : one.value, ...(changed && { change: one.change }) })) }),
	states: {
		control: '.t-figs',
		forms: [
			{ name: 'Solo cifras', props: { items: two } },
			{ name: 'Con cambio', props: { items: two.map((one, at) => ({ ...one, change: all[at].change })) } }
		],
		rows: [{ name: 'Reposo' }]
	}
};
