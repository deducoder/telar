import type { Attempt, Chosen } from '../../attempt';

const LOOKS = [
	{ name: 'Tonal', props: {} },
	{ name: 'Primaria', props: { variant: 'primary' } },
	{ name: 'Secundaria', props: { variant: 'secondary' } },
	{ name: 'Sin fondo', props: { variant: 'text' } },
	{ name: 'Flotante', props: { variant: 'float' } }
];
const primary = ({ pick }: Chosen) => pick.Forma === 'Primaria' && 'No en la primaria';

export const attempt: Attempt = {
	picks: [
		{ name: 'Forma', prop: 'variant', options: LOOKS.map(({ name, props }) => [name, props]) },
		{ name: 'Tamaño', prop: 'large', options: [['Normal', {}], ['Grande', { large: true }]], off: ({ on }) => on.Chico && 'Chico gana' }
	],
	toggles: [
		{ name: 'Chico', prop: 'small', props: { small: true } },
		{ name: 'Quita algo', prop: 'danger', props: { danger: true }, off: primary },
		{ name: 'Esperando', prop: 'busy', props: { busy: true } },
		{ name: 'Enlace', prop: 'href', props: { href: '#compartir' } },
		{ name: 'Desactivado', prop: 'disabled', props: { disabled: true } }
	],
	states: {
		control: '.t-iconbtn',
		small: true,
		words: true,
		forms: [...LOOKS, { name: 'Quita algo', props: { variant: 'text', danger: true } }],
		rows: [
			{ name: 'Reposo' },
			{ name: 'Señalado', held: 'is-hover' },
			{ name: 'Presionado', held: 'is-active' },
			{ name: 'Foco', held: 'is-focus' },
			{ name: 'Esperando', props: { busy: true } },
			{ name: 'Desactivado', props: { disabled: true } }
		]
	}
};
