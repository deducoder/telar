import type { Attempt } from '../../attempt';

export const attempt: Attempt = {
	// A paragraph of two lines on a narrow phone
	tall: 48,
	shape: 'Dónde va',
	picks: [
		{ name: 'Dónde va', prop: 'inline', options: [['Suelto', {}], ['En un párrafo', { place: 'text', inline: true }]] },
		{ name: 'A dónde lleva', prop: 'href', options: [['Otra pantalla', { href: '#terminos' }], ['Otro sitio', { href: 'https://github.com/deducoder/telar' }]] }
	],
	toggles: [],
	states: {
		control: '.t-link',
		forms: [
			{ name: 'Suelto', props: { href: '#terminos' } },
			{ name: 'En un párrafo', props: { href: '#terminos', place: 'text', inline: true } }
		],
		rows: [
			{ name: 'Reposo' },
			{ name: 'Señalado', held: 'is-hover' },
			{ name: 'Presionado', held: 'is-active' },
			{ name: 'Foco', held: 'is-focus' }
		]
	}
};
