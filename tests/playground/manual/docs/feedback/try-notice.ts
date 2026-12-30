import { written, type Attempt, type Chosen } from '../../attempt';

const act = written('() => {}', () => {});
const says: Record<string, [title: string, one: string, two: string]> = {
	info: ['Info', 'Algo que conviene saber.', 'Algo que conviene saber. Un texto de dos líneas muestra cómo el ícono se queda con el título.'],
	success: ['Listo', 'El cambio quedó guardado.', 'El cambio quedó guardado y ya lo ven las demás personas que entran a esta página.'],
	warning: ['Atención', 'Falta un dato para terminar.', 'Falta un dato para terminar. Escríbelo abajo y vuelve a intentarlo cuando lo tengas.'],
	danger: ['Error', 'No se pudo guardar.', 'No se pudo guardar. Revisa tu conexión y vuelve a intentarlo en un momento.']
};
const button = ({ pick }: Chosen) => pick['Al tocarlo'] !== 'Hace algo aquí' && 'Solo cuando hace algo aquí';

export const attempt: Attempt = {
	wide: true,
	tall: 96,
	picks: [
		{ name: 'Tono', prop: 'tone', options: [['Info', { tone: 'info' }], ['Listo', { tone: 'success' }], ['Atención', { tone: 'warning' }], ['Error', { tone: 'danger' }]] },
		{ name: 'Al tocarlo', prop: 'href, onactivate', options: [['Hace algo aquí', { onactivate: act }], ['Lleva a otra página', { href: '/ayuda' }], ['Nada', {}]] },
		{ name: 'Texto', prop: 'text', options: [['Una línea', { $text: 1 }], ['Dos líneas', { $text: 2 }]] },
		{ name: 'Ahora', prop: 'busy, disabled', options: [['Se puede tocar', {}], ['Esperando', { busy: true }], ['Apagado', { disabled: true }]], off: button }
	],
	toggles: [
		{ name: 'Con título', prop: 'title', props: { $title: true }, on: true },
		{ name: 'En otra pestaña', prop: 'target', props: { target: '_blank' }, off: ({ pick }: Chosen) => pick['Al tocarlo'] !== 'Lleva a otra página' && 'Solo cuando lleva a otra página' },
		{ name: 'Dice qué espera', prop: 'busyLabel', props: { busyLabel: 'Activando…' }, on: true, off: button }
	],
	make: ({ $title, $text, ...props }) => ({ ...($title ? { title: says[props.tone][0] } : {}), text: says[props.tone][$text], ...props }),
	states: {
		control: '.t-notice',
		forms: [
			{ name: 'Sin acción', props: { tone: 'info', title: 'Info', text: 'Algo que conviene saber.' }, without: ['Señalado', 'Presionado', 'Foco', 'Esperando', 'Apagado'] },
			{ name: 'Con acción', props: { tone: 'info', title: 'Activa las notificaciones', text: 'Toca para recibir avisos.', busyLabel: 'Activando…', onactivate: act } }
		],
		rows: [
			{ name: 'Reposo' },
			{ name: 'Señalado', held: 'is-hover' },
			{ name: 'Presionado', held: 'is-active' },
			{ name: 'Foco', held: 'is-focus' },
			{ name: 'Esperando', props: { busy: true, busyLabel: 'Activando…' } },
			{ name: 'Apagado', props: { disabled: true } }
		]
	}
};
