import type { Attempt } from '../../attempt';

/** The photo is a drawing, served from `tests/browser/public/`: there is no real person in this page. */
const PHOTO = { name: 'Ana Ruiz', src: '/ana.jpg' };
const LETTERS = { name: 'Luis Mora' };
const ICON = { name: '55 1234 5678' };
/** A name that a line never breaks in two. */
const whole = (name: string) => name.replaceAll(' ', '\u00a0');

export const attempt: Attempt = {
	tall: 120,
	picks: [
		{ name: 'Qué hay', prop: 'name, src', options: [['Foto', PHOTO], ['Iniciales', LETTERS], ['Una palabra', { name: 'Mariana' }], ['Ícono', ICON]] },
		{ name: 'Tamaño', prop: 'size', options: [['Normal, 48', {}], ['Chico, 32', { size: 'small' }], ['Grande, 120', { size: 'large' }]] },
		{ name: 'Forma', prop: 'shape', options: [['Redonda', {}], ['Cuadrada', { shape: 'square' }]] }
	],
	toggles: [{ name: 'El nombre ya está al lado', prop: 'decorative', props: { decorative: true }, says: ({ name, decorative }) => (decorative ? `Un lector de pantalla oye una sola vez: ${whole(name)}` : `Un lector de pantalla oye: ${whole(name)}, imagen`) }],
	states: {
		control: '.t-avatar',
		small: true,
		forms: [
			{ name: 'Chico', props: { size: 'small' } },
			{ name: 'Normal', props: {} },
			{ name: 'Grande', props: { size: 'large' } }
		],
		rows: [
			{ name: 'Foto', props: PHOTO },
			{ name: 'Iniciales', props: LETTERS },
			{ name: 'Ícono', props: ICON },
			{ name: 'Cuadrada', props: { name: 'Equipo Norte', shape: 'square' } }
		]
	}
};
