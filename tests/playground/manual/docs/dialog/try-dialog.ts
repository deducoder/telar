import { written, type Attempt } from '../../attempt';

export const attempt: Attempt = {
	parts: ['inside', 'head', 'foot'],
	drawn: 448,
	picks: [
		{ name: 'Para qué', prop: 'role, label', options: [['Preguntar', { role: 'alertdialog', label: '¿Eliminar este elemento?' }], ['Una tarea', { inside: 'task', label: 'Editar elemento' }]] },
		{ name: 'Ancho', prop: 'width', options: [['El de Telar', {}], ['Angosto', { width: 320 }], ['Ancho', { width: 640 }]] }
	],
	toggles: [
		{ name: 'Cabecera', prop: 'header', props: { head: true }, on: true },
		{ name: 'Pie', prop: 'footer', props: { foot: true }, on: true },
		{ name: 'Sigue abierto', prop: 'beforeclose', props: { beforeclose: written('() => false', () => false) } }
	],
	// The zones start drawn: without its control on, each one is given as not there
	make: ({ head = false, foot = false, ...props }) => ({ head, foot, ...props })
};
