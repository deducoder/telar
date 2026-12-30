import { written, type Attempt } from '../../attempt';

export const attempt: Attempt = {
	parts: ['head', 'foot', 'saving', 'inner'],
	// Two thirds of it hold the sheet with everything in it
	drawn: 560,
	picks: [
		{ name: 'Cabecera', prop: 'title, closeLabel, header, label', options: [['La de Telar', { title: 'Editar elemento', closeLabel: 'Cerrar' }], ['La tuya', { head: true, label: 'Editar elemento' }]] },
		{ name: 'Altura', prop: 'size', options: [['Media', {}], ['Completa', { size: 'full' }]] }
	],
	toggles: [
		{ name: 'Pie', prop: 'footer', props: { foot: true }, on: true },
		{ name: 'Con una sección', prop: 'section, backLabel', props: { inner: true } },
		{ name: 'Guardando', prop: 'busy', props: { busy: true, saving: true } },
		{ name: 'Sigue abierta', prop: 'beforeclose', props: { beforeclose: written('() => false', () => false) }, off: ({ on }) => on.Guardando && 'Mientras guarda ya no se cierra' }
	],
	make: ({ foot = false, ...props }) => ({ foot, ...props })
};
