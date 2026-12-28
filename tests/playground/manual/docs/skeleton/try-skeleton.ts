import type { Attempt } from '../../attempt';

/** The size each shape starts with. */
const SIZES: Record<string, Record<string, number>> = { rectangle: { height: 96 }, pill: { width: 120, height: 40 }, circle: { width: 64 } };

export const attempt: Attempt = {
	shape: 'Forma',
	tall: 160,
	picks: [
		{ name: 'Forma', prop: 'shape', options: [['Rectángulo', {}], ['Línea', { shape: 'line' }], ['Píldora', { shape: 'pill' }], ['Círculo', { shape: 'circle' }]] },
		{ name: 'Esquinas', prop: 'radius', options: [['Tarjeta', {}], ['Foto', { radius: 'photo' }], ['Interior', { radius: 'inner' }], ['Bloque', { radius: 'block' }]], off: ({ pick }) => pick.Forma !== 'Rectángulo' && 'Solo en el rectángulo' },
		{ name: 'Ancho', prop: 'width', options: [['El de su forma', {}], ['60 %', { width: '60%' }], ['160', { width: 160 }], ['48', { width: 48 }]], only: ({ pick }) => (pick.Forma === 'Círculo' ? ['El de su forma', '160', '48'] : undefined) },
		{ name: 'Alto', prop: 'height', options: [['El de su forma', {}], ['48', { height: 48 }], ['160', { height: 160 }]], off: ({ pick }) => pick.Forma === 'Círculo' && pick.Ancho !== 'El de su forma' && 'Igual al ancho' }
	],
	toggles: [],
	// A column for each form, each one as wide as its column, so the four fit side by side on a phone
	states: {
		control: '.t-skel',
		columns: true,
		forms: [
			{ name: 'Rectángulo', props: { height: 48 } },
			{ name: 'Línea', props: { shape: 'line' } },
			{ name: 'Píldora', props: { shape: 'pill', height: 24 } },
			{ name: 'Círculo', props: { shape: 'circle', width: 48 } }
		],
		rows: [{ name: 'Cargando' }]
	},
	// Each form starts with a size that shows how it looks; a form without a height is not seen, and a circle takes one measure
	make: (props) => {
		const shape = props.shape ?? 'rectangle';
		if (shape === 'circle' && (props.width || props.height)) return props;
		return { ...SIZES[shape], ...props };
	}
};
