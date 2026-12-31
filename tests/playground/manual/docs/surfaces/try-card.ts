import type { Attempt, Chosen } from '../../attempt';

const opens = ({ pick }: Chosen) => pick['La tarjeta'] === 'Se abre';
const TITLE = 'Permiso de obra';

export const attempt: Attempt = {
	parts: ['acts', 'stated', 'optioned'],
	tall: 290,
	picks: [
		// One or the other: a card has buttons or opens its detail
		{ name: 'La tarjeta', prop: 'actions, href', options: [['Pregunta', { acts: 'two' }], ['Un paso', { acts: 'one' }], ['Se abre', { href: '#permiso' }], ['Solo se lee', {}]] },
		// The title names the link, so a card that opens has one
		{ name: 'Título', prop: 'title', options: [['Corto', { title: TITLE }], ['Largo', { title: 'Permiso de obra para ampliar el local' }], ['Sin título', {}]], only: (chosen) => (opens(chosen) ? ['Corto', 'Largo'] : undefined) }
	],
	toggles: [
		{ name: 'Con detalle', prop: 'detail', props: { detail: 'Vence el 30 de diciembre' }, on: true },
		{ name: 'Con estado', prop: 'status', props: { stated: true } },
		{ name: 'Con opciones', prop: 'options', props: { optioned: true } },
		{ name: 'Con ayuda', prop: 'help', props: { help: 'Los recibes en tu correo.' }, off: ({ pick }) => ['Pregunta', 'Un paso'].includes(pick['La tarjeta']) && 'Aquí van los botones' },
		{ name: 'Con el detalle abierto', prop: 'current', props: { current: true }, says: () => 'Solo lo dice un lector de pantalla', off: (chosen) => !opens(chosen) && 'Solo en la que se abre' }
	],
	states: {
		control: '.t-card',
		forms: [
			{ name: 'Abre su detalle', props: { title: TITLE, detail: 'Vence hoy', href: '#permiso' } },
			{ name: 'Con opciones', props: { title: TITLE, detail: 'Vence hoy', href: '#permiso', optioned: true } }
		],
		rows: [{ name: 'Reposo' }, { name: 'Señalado', held: 'is-hover' }, { name: 'Presionado', held: 'is-active' }, { name: 'Foco', held: 'is-focus' }]
	}
};
