import type { Attempt } from '../../attempt';

export const attempt: Attempt = {
	picks: [
		{
			name: 'Lo que dice',
			prop: 'label, name',
			options: [
				['Qué agrega', { label: 'Agregar elemento' }],
				['Solo la acción', { label: 'Agregar', name: 'Agregar elemento' }]
			]
		}
	],
	toggles: [
		{ name: 'Enlace', prop: 'href', props: { href: '#agregar' } },
		{ name: 'Desactivado', prop: 'disabled', props: { disabled: true } }
	]
};
