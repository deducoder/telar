import type { Attempt } from '../../attempt';

const SHORT = 'Lo ven todos al instante';
const LONG = 'Lo ven al instante todas las personas que tienen el enlace, y puedes volver a ocultarlo cuando quieras';

export const attempt: Attempt = {
	picks: [
		{
			name: 'Texto',
			prop: 'text',
			options: [
				['Corto', { text: SHORT }],
				['Largo', { text: LONG }],
				['Vacío', { text: '' }]
			]
		}
	],
	toggles: [{ name: 'Botón desactivado', prop: 'disabled', props: { disabled: true } }],
	states: {
		control: '.t-tip',
		forms: [
			{ name: 'Corto', props: { text: SHORT } },
			{ name: 'Largo', props: { text: LONG } }
		],
		rows: [{ name: 'Cerrado' }, { name: 'Abierto', held: 'is-on' }]
	}
};
