import type { Attempt } from '../../attempt';

export const attempt: Attempt = {
	parts: ['icon', 'detail', 'action'],
	wide: true,
	tall: 220,
	picks: [],
	toggles: [
		{ name: 'Con ícono', prop: 'svg', props: { icon: true }, on: true },
		{ name: 'Con la línea', prop: 'p', props: { detail: true }, on: true },
		{ name: 'Con el primer paso', prop: 't-btn', props: { action: true }, on: true }
	]
};
