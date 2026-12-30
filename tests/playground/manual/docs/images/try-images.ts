import type { Attempt, Chosen } from '../../attempt';

// Drawn in place, so the example is the same with no network
const PHOTO = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22300%22%3E%3Crect width=%22100%25%22 height=%22100%25%22 fill=%22%238b9bd1%22/%3E%3C/svg%3E';
const BROKEN = '/foto-que-no-existe.jpg';
const there = ({ pick }: Chosen) => pick.Foto === 'Cargada' && 'Solo si falta la foto';

export const attempt: Attempt = {
	names: { PHOTO },
	tall: 320,
	picks: [
		{ name: 'Foto', prop: 'src', options: [['Cargada', { src: PHOTO }], ['No cargó', { src: BROKEN }], ['Sin foto', {}]] },
		{ name: 'Proporción', prop: 'ratio', options: [['4 a 3', {}], ['1 a 1', { ratio: '1x1' }], ['16 a 9', { ratio: '16x9' }], ['3 a 4', { ratio: '3x4' }]] }
	],
	toggles: [
		{ name: 'Nombre en su lugar', prop: 'name', props: { name: 'Elemento uno' }, off: there },
		{ name: 'Sin esperar a que se acerque', prop: 'eager', props: { eager: true } }
	],
	states: {
		control: '.t-img',
		forms: [
			{ name: '4 a 3', props: {} },
			{ name: '1 a 1', props: { ratio: '1x1' } }
		],
		rows: [{ name: 'Cargada', props: { src: PHOTO } }, { name: 'No cargó', props: { src: BROKEN } }, { name: 'Sin foto' }, { name: 'Sin foto, con nombre', props: { name: 'Elemento uno' } }]
	}
};
