import type { Attempt } from '../../attempt';

export const attempt: Attempt = {
	parts: ['begins', 'detail'],
	wide: true,
	tall: 74,
	picks: [{ name: 'Al inicio', prop: 't-lock, t-icircle', options: [['El candado', { begins: 'lock' }], ['Otro ícono', { begins: 'icon' }]] }],
	toggles: [{ name: 'Con detalle', prop: 'small', props: { detail: true }, on: true }]
};
