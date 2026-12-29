import type { Attempt } from '../../attempt';

export const attempt: Attempt = {
	tall: 108,
	picks: [
		{ name: 'Al abrir', prop: 'value', options: [['Dos sueltos', { value: [1, 3] }], ['Entre semana', { value: [0, 1, 2, 3, 4] }], ['Todos', { value: [0, 1, 2, 3, 4, 5, 6] }], ['Ninguno', {}]] },
		{ name: 'Idioma', prop: 'label, days, words', options: [['Español', {}], ['Inglés', { english: true }]] }
	],
	toggles: []
};
