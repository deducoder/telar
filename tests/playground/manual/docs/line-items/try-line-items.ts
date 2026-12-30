import type { Attempt } from '../../attempt';

export const attempt: Attempt = {
	parts: ['detail', 'photo'],
	wide: true,
	tall: 120,
	picks: [],
	toggles: [
		{ name: 'Con detalle', prop: 'small', props: { detail: true }, on: true },
		{ name: 'Con foto', prop: 't-img', props: { photo: true }, on: true }
	],
	states: {
		control: '.t-swipe',
		forms: [{ name: 'Una línea', props: { photo: true, detail: true } }],
		rows: [{ name: 'Reposo' }]
	}
};
