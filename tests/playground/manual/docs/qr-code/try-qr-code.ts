import type { Attempt } from '../../attempt';

const link = { value: 'https://ejemplo.com', label: 'Código QR que abre ejemplo.com' };

export const attempt: Attempt = {
	tall: 200,
	picks: [
		{ name: 'Lo que lleva', prop: 'value', options: [['Un enlace', link], ['Un texto con acentos', { value: 'Mañana en Comitán', label: 'Código QR con el aviso de mañana' }], ['Nada', { value: '', label: 'Código QR sin texto' }]] },
		{ name: 'Corrección', prop: 'correction', options: [['M, media', {}], ['L, baja', { correction: 'L' }], ['Q, alta', { correction: 'Q' }], ['H, la mayor', { correction: 'H' }]] },
		{ name: 'Tamaño', prop: 'size', options: [['Normal, 200', {}], ['Chico, 160', { size: 'small' }]] }
	],
	toggles: [],
	states: {
		control: '.t-qrtile',
		forms: [
			{ name: 'Normal', props: link },
			{ name: 'Chico', props: { ...link, size: 'small' } }
		],
		rows: [{ name: 'Reposo' }]
	}
};
