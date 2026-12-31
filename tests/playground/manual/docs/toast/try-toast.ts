import type { Attempt } from '../../attempt';

export const attempt: Attempt = {
	drawn: 240,
	picks: [
		{ name: 'Tono', prop: 'toast', options: [['Listo', { tone: 'success' }], ['Info', { tone: 'info' }], ['Atención', { tone: 'warning' }], ['Error', { tone: 'danger' }]] },
		{ name: 'Texto', prop: 'toast', options: [['Una palabra', { message: 'Guardado' }], ['Con el destino', { message: 'Pasó a Sección dos' }], ['Lo más largo', { message: 'Se guardó sin la foto nueva' }]] }
	],
	toggles: []
};
