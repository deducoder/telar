import type { Attempt } from '../../attempt';

export const attempt: Attempt = {
	parts: ['tone', 'detail'],
	wide: true,
	tall: 170,
	picks: [{ name: 'Tono', prop: 't-statehead--…', options: [['En acento', { tone: 'accent' }], ['En gris', { tone: 'muted' }], ['Info', { tone: 'info' }], ['Atención', { tone: 'warning' }], ['Listo', { tone: 'success' }], ['Error', { tone: 'danger' }]] }],
	toggles: [{ name: 'Con la línea', prop: 'p', props: { detail: true }, on: true }]
};
